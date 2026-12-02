import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

async function verifyDownloadedSearch(setupFile, page, setupUrl) {
 const temp = await fs.mkdtemp(path.join(tmpdir(), 'jobkit-search-'));
 try {
  const workspace = path.join(temp, 'private');
  const kit = fileURLToPath(new URL('../scripts/jobkit.py', import.meta.url));
  const run = (...args) => JSON.parse(execFileSync('python3', [kit, '--workspace', workspace, ...args], {encoding:'utf8'}));
  run('init');
  run('import-profile', setupFile, '--evidence', 'Fictional candidate reviewed the offline form');
  const job = {company:'Sample Employer', role:'Analyst', url:'https://example.test/job/analyst'};
  const filename = path.join(temp, 'job.json');
  const evidence = {officialPostingVerified:true, postingUrl:job.url, country:'United States', now:'unavailable'};
  for (const [quote, future, fit] of [
   ['We cannot sponsor for this role now or in the future.', 'unavailable', 'conflict'],
   ['We cannot sponsor at hire.', 'unknown', 'review'],
   ['We cannot sponsor at hire. Future sponsorship is available.', 'available', 'compatible']
  ]) {
   await fs.writeFile(filename, JSON.stringify({...job, workAuthorizationEvidence:{...evidence, quote, future}}));
   assert.equal(run('add-job', filename).workAuthorizationFit, fit);
  }

  const question = 'Do you need employer sponsorship now or in the future?';
  const manifest = {context:{country:'United States'}, fields:[{id:'sponsor', label:question,
   kind:'select', options:['Yes','No'], value_state:'empty', required:true},
   {id:'authorization', label:'Are you currently authorized to work in the US for this employer?',
    kind:'select', options:['Yes','No'], value_state:'empty', required:true}]};
  const config = {sources:{profile:'private/profile.json'}, rules:[{id:'combined', confirmed:true,
   aliases:[question], scope:{country:'United States'}, sponsorshipPeriod:'nowOrFuture',
   source:{name:'profile',pointer:'/search/sponsorshipNeed'}, value_map:{none:'No',now:'Yes',future:'Yes'}}]};
  const configFile = path.join(temp, 'rules.json'), input = path.join(temp, 'form.json'), output = path.join(temp, 'plan.json');
  await fs.writeFile(configFile, JSON.stringify(config));
  await fs.writeFile(input, JSON.stringify(manifest));
  const planner = fileURLToPath(new URL('../skills/job-application-autofill/scripts/autofill.py', import.meta.url));
  execFileSync('python3', [planner, 'plan', '--config', configFile, '--input', input, '--output', output]);
  const plan = JSON.parse(await fs.readFile(output, 'utf8'));
  assert.equal(plan.fields[0].action, 'select');
  assert.equal(plan.fields[0].value, 'Yes');
  assert.equal(plan.fields[1].action, 'unresolved');

  // Reopen the actual workspace export, edit one field, then import the new review.
  const saved=run('export-setup').file;
  const before=JSON.parse(await fs.readFile(saved,'utf8'));
  await page.goto(setupUrl);
  await page.getByText('Reuse a saved setup',{exact:true}).click();
  const upload=page.getByLabel('Private setup JSON file');
  await upload.setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{}')});
  await page.getByRole('alert').waitFor();
  await upload.setInputFiles(saved);
  await page.getByRole('button',{name:'Review saved answers'}).click();
  assert.ok(await page.getByRole('heading',{name:'Review and save'}).isVisible());
  assert.match(await page.locator('[data-step="7"]').innerText(),/applicant@example.com/);
  await page.getByRole('button',{name:'Edit Application email'}).click();
  assert.equal(await page.getByLabel('Current address',{exact:true}).inputValue(),'10 Example Lane');
  await page.getByLabel('Phone',{exact:true}).fill('202-555-0104');
  await page.getByRole('button',{name:'Return to review'}).click();
  await page.getByText('Edit a saved section',{exact:true}).click();
  await page.getByRole('button',{name:'Optional disclosures',exact:true}).click();
  assert.equal(await page.locator('#share_gender').isChecked(),true);
  await page.locator('#share_gender').uncheck();
  await page.getByRole('button',{name:'Return to review'}).click();
  await page.getByRole('checkbox',{name:'I reviewed these answers and permissions.'}).check();
  const finished=page.waitForEvent('download');
  await page.getByRole('button',{name:'Download my setup'}).click();
  run('import-profile',await (await finished).path(),'--evidence','Fictional returning candidate reviewed one edit and revoked one disclosure');
  const after=JSON.parse(await fs.readFile(run('export-setup').file,'utf8'));
  assert.deepEqual(after.profile,{...before.profile,confirmed_at:after.profile.confirmed_at,identity:{...before.profile.identity,phone:'202-555-0104'}});
  assert.deepEqual(after.permissions.grants,{...before.permissions.grants,disclose_gender:false});
  assert.deepEqual(after.demographics,before.demographics);
  await page.close();
 } finally {await fs.rm(temp, {recursive:true, force:true});}
}

const browser=await chromium.launch({headless:true,...(process.env.BROWSER_CHANNEL?{channel:process.env.BROWSER_CHANNEL}:{})});
try {
 const page=await browser.newPage({reducedMotion:'reduce'}); let network=0;
 page.on('request',r=>{if(/^https?:/.test(r.url()))network++;});
 const errors=[]; page.on('pageerror',e=>errors.push(e.message));
 const setupUrl=process.env.SETUP_HTML ? pathToFileURL(process.env.SETUP_HTML).href : new URL('../assets/setup.html',import.meta.url).href;
 await page.goto(setupUrl);
 const next=()=>page.getByRole('button',{name:'Continue',exact:true}).click();
 const back=()=>page.getByRole('button',{name:'Back',exact:true}).click();
 await page.setViewportSize({width:390,height:844});
 assert.equal(await page.getByRole('textbox',{name:'Full name'}).count(),0);
 assert.deepEqual(await page.getByRole('heading',{level:2}).allTextContents(),[
  'Load Job Search Kit','Connect your applicant mailbox','Connect Firecrawl','Check browser or computer access','Your private profile'
 ]);
 assert.equal(await page.locator('#resume_source').count(),0);
 await page.locator('#host').selectOption('ChatGPT');
 assert.match(await page.locator('main').innerText(),/Plugins → Skills → Add → Upload/);
 await page.locator('#skill').selectOption('configured');
 await page.locator('#host').selectOption('Claude');
 assert.equal(await page.locator('#skill').inputValue(),'skipped');
 assert.match(await page.locator('main').innerText(),/Customize → Skills → \+ → Create skill → Upload/);
 assert.match(await page.locator('main').innerText(),/full Claude Code plugin, run \/job-search-kit:start/);
 assert.equal(await page.getByRole('link',{name:'Download the standalone skill ZIP'}).getAttribute('href'),
  'https://github.com/Jwarren-ENG/lockedin-job-kit/raw/refs/heads/main/downloads/job-search-kit.zip');
 await page.locator('#skill').selectOption('configured');
 assert.deepEqual(await page.locator('#provider option').allTextContents(),['Choose a provider','iCloud Mail','Outlook','Gmail']);
 await page.locator('#provider').selectOption('Outlook');
 await page.locator('#mailbox').selectOption('configured');
 await page.locator('#firecrawl').selectOption('help');
 await page.getByText('Student credit option',{exact:true}).focus();await page.keyboard.press('Enter');
 assert.ok(await page.getByText('STUDENTEDU',{exact:true}).isVisible());
 assert.match(await page.getByText(/A regular credit balance/).innerText(),/redeemed student grant/);
 assert.equal(await page.getByRole('link',{name:'Student program'}).getAttribute('href'),'https://www.firecrawl.dev/student-program');
 assert.equal(await page.getByRole('link',{name:'hosted MCP guide'}).getAttribute('href'),'https://docs.firecrawl.dev/mcp-server');
 await page.locator('#browser').selectOption('skipped');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
 if(process.env.HOST_SCREENSHOT) await page.screenshot({path:process.env.HOST_SCREENSHOT,fullPage:true});
 await page.getByRole('button',{name:'Continue to private profile'}).click();
 await page.getByRole('button',{name:'Review résumé facts'}).click();
 assert.ok((await page.getByRole('alert').textContent()).includes('work history'));
 await page.locator('#resume_file').setInputFiles({name:'example.txt',mimeType:'text/plain',buffer:Buffer.from('Alex Sample\napplicant@example.com\nEducation\nBA, Example University\nExperience\nPurchasing assistant, Example Employer\nSkills: Inventory tracking\nProjects\nVolunteer reorder sheet')});
 await page.getByRole('button',{name:'Review résumé facts'}).click();
 assert.equal(await page.locator('#review_name').inputValue(),'Alex Sample');
 assert.equal(await page.locator('#review_education').inputValue(),'BA, Example University');
 await page.locator('#review_name').fill('Alex Example');
 await page.getByRole('button',{name:'Confirm these facts and continue'}).click();
 assert.equal(await page.getByRole('radio',{name:'Continue with my résumé only'}).isChecked(),true);
 if(process.env.SETUP_SCREENSHOT) await page.screenshot({path:process.env.SETUP_SCREENSHOT,fullPage:true});
 await page.getByRole('radio',{name:/read specific chats/}).check();
 await next();
 assert.equal(await page.getByRole('heading',{name:'Past chats'}).count(),1);
 await page.locator('#history_scope').fill('Example Project, only the inventory retrospective');
 await next();
 assert.equal(await page.locator('#identity_name').inputValue(),'Alex Example');
 assert.equal(await page.locator('#identity_application_email').inputValue(),'applicant@example.com');
 await page.locator('#identity_current_address').fill('10 Example Lane');
 await next(); await page.locator('#search_roles').fill('Purchasing coordinator');
 const mode=page.getByRole('checkbox',{name:/international student on a visa seeking US jobs/});
 assert.equal(await mode.isChecked(),false);
 const pathway=page.getByLabel('Which work pathway is relevant to your search?');
 const today=page.getByLabel('Are you authorized to work in the United States today?');
 assert.equal(await pathway.count(),0);
 await mode.focus(); await page.keyboard.press('Space');
 assert.equal(await pathway.inputValue(),'unknown');
 assert.equal(await today.inputValue(),'unknown');
 assert.deepEqual(await pathway.locator('option').allTextContents(),['Unsure or prefer to skip','CPT','OPT','STEM OPT','Other']);
 await pathway.selectOption('stem_opt');
 assert.equal(await today.inputValue(),'unknown');
 await today.selectOption('conditional');
 assert.equal(await page.getByRole('radio',{name:/I’m unsure/}).isChecked(),true);
 await page.getByRole('radio',{name:/I need sponsorship later/}).check();
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
 if(process.env.WORK_AUTH_SCREENSHOT) await page.locator('[data-step="2"]').screenshot({path:process.env.WORK_AUTH_SCREENSHOT});
 await page.locator('#search_preferred_base').fill('85000'); await next();
 await page.locator('#eligibility_relocation').fill('Denver area'); await back();
 assert.equal(await page.locator('#search_roles').inputValue(),'Purchasing coordinator');
 assert.equal(await today.inputValue(),'conditional');
 await next(); await next(); await page.locator('#experience_notes').fill('Four volunteers used the sheet.'); await next();
 assert.equal(await page.locator('#permissions [role=checkbox][data-state=checked]').count(),0);
 assert.equal(await page.locator('#permissions [role=checkbox]').count(),13);
 await next(); await next(); await page.locator('#confirmed').check();
 const save=async()=>{await page.locator('#confirmed').check();await page.getByRole('button',{name:'Download my setup'}).click();};
 await save(); assert.match(await page.locator('#result').textContent(),/Select local profile/);
 await page.locator('#permission_save_profile').check();
 assert.equal(await page.locator('#mail_scope').count(),0);
 await page.locator('#permission_read_email').check();
 await page.getByLabel('Which mailbox and email purposes').fill('Fictional applicant Outlook inbox, receipts and interviews only');
 await next(); assert.equal(await page.locator('#demographics_gender').count(),0);
 await back(); await page.locator('#permission_save_demographics').check(); await next();
 await page.locator('#demographics_race_ethnicity').fill('Prefer not to disclose');
 await page.locator('#demographics_gender').fill('Prefer not to disclose');
 await page.locator('#demographics_veteran_status').fill('Prefer not to disclose');
 await page.locator('#share_gender').check();
 await next();
 assert.match(await page.locator('[data-step="7"]').innerText(),/Target country: United States/);
 const summary=await page.locator('[data-step="7"]').innerText();
 assert.match(summary,/Work pathway: STEM OPT/);
 assert.match(summary,/Authorized today: It depends on the role or employer/);
 assert.match(summary,/I need sponsorship later/);
 const finished=page.waitForEvent('download');await save();
 const setupFile=await (await finished).path();
 await verifyDownloadedSearch(setupFile,await browser.newPage(),setupUrl);
 const data=JSON.parse(await fs.readFile(setupFile,'utf8'));
 assert.equal(data.profile.identity.name,'Alex Example');
 assert.equal(data.profile.search.preferred_base,85000);
 assert.deepEqual(data.profile.search.sources,[]);
 assert.equal(data.profile.search.firecrawlSetup,true);
 assert.equal(data.profile.search.internationalStudentMode,true);
 assert.equal(data.profile.search.targetWorkCountry,'United States');
 assert.equal(data.profile.search.studentWorkPath,'stem_opt');
 assert.equal(data.profile.search.workAuthorizationToday,'conditional');
 assert.equal(data.profile.search.sponsorshipNeed,'future');
 assert.deepEqual(data.profile.experience,['Purchasing assistant, Example Employer']);
 assert.equal(data.profile.eligibility.relocation,'Denver area');
 assert.equal(data.permissions.grants.read_email,true);
 assert.equal(data.profile.scope_notes.mail,'Fictional applicant Outlook inbox, receipts and interviews only');
 assert.equal(data.profile.scope_notes.history,'Example Project, only the inventory retrospective');
 assert.equal(data.permissions.grants.read_chat_history,true);
 assert.equal(data.profile.resume_review.confirmed,true);
 for(const grant of ['auto_submit','use_computer','share_address','obsidian_export'])assert.equal(data.permissions.grants[grant],false);
 assert.equal(data.demographics.gender,'Prefer not to disclose');
 assert.equal(data.permissions.grants.disclose_gender,true);
 for (const grant of ['disclose_race_ethnicity','disclose_veteran_status','answer_demographics']) assert.equal(data.permissions.grants[grant],false);
 assert.deepEqual(data.profile.host_setup,{host:'Claude',provider:'Outlook',skill:'configured',mailbox:'configured',firecrawl:'help',browser:'skipped'});
 await page.getByRole('button',{name:'Review host connections'}).click();
 await page.locator('#firecrawl').selectOption('skipped');
 await page.getByRole('button',{name:'Continue to private profile'}).click();
 for(let i=0;i<7;i++)await back();
 await page.getByRole('radio',{name:/paste a relevant excerpt/}).check();
 await next(); await next(); await mode.uncheck();
 for(let i=2;i<7;i++)await next();
 const second=page.waitForEvent('download');await save();
 const optedOut=JSON.parse(await fs.readFile(await (await second).path(),'utf8'));
 assert.equal(optedOut.profile.search.internationalStudentMode,false);
 assert.equal(optedOut.profile.search.targetWorkCountry,'');
 assert.equal(optedOut.profile.search.studentWorkPath,'unknown');
 assert.equal(optedOut.profile.search.workAuthorizationToday,'unknown');
 assert.equal(optedOut.profile.search.sponsorshipNeed,'unknown');
 assert.equal(optedOut.permissions.grants.read_chat_history,false);assert.equal(optedOut.profile.scope_notes.history,'');
 assert.equal(optedOut.profile.search.firecrawlSetup,false);
 assert.equal(optedOut.profile.history_choice,'excerpt');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
 await page.getByRole('button',{name:'Clear form'}).click();
 assert.equal(await page.locator('#provider').inputValue(),'');
 await page.getByRole('button',{name:'Continue to private profile'}).click();
 assert.equal(await page.locator('#resume_source').inputValue(),'');
 await page.getByRole('button',{name:'Enter details without a résumé'}).click();
 await next();
 assert.equal(await page.getByLabel('Full name for applications',{exact:false}).inputValue(),'');
 await next();
 assert.ok(await page.getByRole('heading',{name:'Contact details'}).isVisible());
 await page.getByLabel('Full name for applications',{exact:false}).fill('Sample Candidate');
 await page.getByLabel('Application email',{exact:false}).fill('sample@example.test');
 await next(); await next();
 await page.getByLabel('Where are you currently authorized').fill('Exampleland');
 await page.getByLabel('Will you need employer sponsorship').fill('Future sponsorship needed in Exampleland');
 await page.getByLabel('Latest end date, if any').fill('August 28');
 await page.getByLabel('Which dates are hard limits').fill('End date fixed, start date flexible');
 await next(); await next(); await page.locator('#permission_save_profile').check();
 await next(); await next();
 const manual=page.waitForEvent('download'); await save();
 const skipped=JSON.parse(await fs.readFile(await (await manual).path(),'utf8'));
 assert.equal(skipped.profile.resume_review.confirmed,false);
 assert.equal(skipped.profile.eligibility.work_authorization,'Exampleland');
 assert.equal(skipped.profile.eligibility.sponsorship,'Future sponsorship needed in Exampleland');
 assert.equal(skipped.profile.eligibility.latest_end,'August 28');
 assert.equal(skipped.profile.eligibility.date_flexibility,'End date fixed, start date flexible');
 for (const route of ['skill','mailbox','firecrawl','browser']) assert.equal(skipped.profile.host_setup[route],'skipped');
 assert.deepEqual(Object.keys(skipped.permissions.grants).filter(k=>skipped.permissions.grants[k]),['save_profile']);
 assert.deepEqual(skipped.demographics,{});

 // Restore an older download with no connection checklist and no per-field grants.
 const legacy=structuredClone(data);
 delete legacy.profile.host_setup;
 delete legacy.profile.scope_notes.mail;
 for(const key of Object.keys(legacy.permissions.grants)) if(key.startsWith('disclose_')) delete legacy.permissions.grants[key];
 legacy.permissions.grants.answer_demographics=true;
 legacy.profile.search.targetWorkCountry='Canada';
 delete legacy.profile.search.studentWorkPath;
 delete legacy.profile.search.workAuthorizationToday;
 legacy.profile.search.sources=['Fictional regional board'];
 legacy.profile.confirmed_answers={example:{answer:'Private fixture',scope:'test'}};
 await page.reload();
 await page.getByText('Reuse a saved setup',{exact:true}).click();
 await page.getByLabel('Private setup JSON file').setInputFiles({name:'legacy.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(legacy))});
 await page.getByRole('button',{name:'Go to my saved profile'}).click();
 const resumed=page.waitForEvent('download'); await save();
 const upgraded=JSON.parse(await fs.readFile(await (await resumed).path(),'utf8'));
 assert.equal(upgraded.profile.search.firecrawlSetup,true);
 assert.equal(upgraded.profile.scope_notes.mail,'');
 assert.equal(upgraded.permissions.grants.read_email,true);
 assert.equal(upgraded.profile.search.targetWorkCountry,'Canada');
 assert.deepEqual(upgraded.profile.search.sources,legacy.profile.search.sources);
 assert.deepEqual(upgraded.profile.confirmed_answers,legacy.profile.confirmed_answers);
 assert.equal(upgraded.permissions.grants.answer_demographics,false);
 for(const key of Object.keys(legacy.demographics)) assert.equal(upgraded.permissions.grants['disclose_'+key],true);
 // Simulate serving the same artifact publicly; no remote request is fulfilled by a network.
 const publicPage=await browser.newPage();
 await publicPage.route('https://setup.example.test/',route=>route.fulfill({contentType:'text/html',path:fileURLToPath(setupUrl)}));
 await publicPage.goto('https://setup.example.test/');
 assert.equal(await publicPage.locator('input,textarea').count(),0);
 assert.match(await publicPage.locator('main').innerText(),/directly from your device/);
 assert.equal(await publicPage.getByRole('button',{name:'Continue to private profile'}).count(),0);
 await publicPage.close();
 assert.equal(network,0);assert.deepEqual(errors,[]);
 console.log('PASS: host order, blocked routes, first and returning private setup, public preview, individual disclosures, offline export and import, discovery and autofill');
} finally {await browser.close();}
