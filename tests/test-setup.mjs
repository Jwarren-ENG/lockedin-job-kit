import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

async function verifyDownloadedSearch(setupFile) {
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
 } finally {await fs.rm(temp, {recursive:true, force:true});}
}

const browser=await chromium.launch({headless:true,...(process.env.BROWSER_CHANNEL?{channel:process.env.BROWSER_CHANNEL}:{})});
try {
 const page=await browser.newPage({reducedMotion:'reduce'}); let network=0;
 page.on('request',r=>{if(/^https?:/.test(r.url()))network++;});
 const errors=[]; page.on('pageerror',e=>errors.push(e.message));
 await page.goto(process.env.SETUP_HTML ? pathToFileURL(process.env.SETUP_HTML).href : new URL('../assets/setup.html',import.meta.url).href);
 const next=()=>page.getByRole('button',{name:'Continue',exact:true}).click();
 const back=()=>page.getByRole('button',{name:'Back',exact:true}).click();
 await page.setViewportSize({width:390,height:844});
 assert.equal(await page.getByRole('textbox',{name:'Full name'}).count(),0);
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
 await next(); await page.locator('#search_roles').fill('Purchasing coordinator');
 const firecrawl=page.getByRole('checkbox',{name:'Help me connect Firecrawl'});
 assert.equal(await firecrawl.isChecked(),false);
 await firecrawl.focus(); await page.keyboard.press('Space');
 assert.equal(await page.getByRole('link',{name:'Student program'}).getAttribute('href'),'https://www.firecrawl.dev/student-program');
 assert.equal(await page.getByRole('link',{name:'connector guide'}).getAttribute('href'),'https://docs.firecrawl.dev/mcp-server');
 assert.ok(await page.getByText('STUDENTEDU',{exact:true}).isVisible());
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
 assert.equal(await page.locator('#permissions [role=checkbox]').count(),14);
 await next(); await next(); await page.locator('#confirmed').check();
 const save=async()=>{await page.locator('#confirmed').check();await page.getByRole('button',{name:'Download my setup'}).click();};
 await save(); assert.match(await page.locator('#result').textContent(),/Select local profile/);
 await page.locator('#permission_save_profile').check();
 await next(); await page.locator('#demographics_gender').fill('Prefer not to disclose'); await next();
 await save(); assert.match(await page.locator('#result').textContent(),/Clear demographic/);
 await back(); await page.locator('#permission_save_demographics').check(); await next(); await next();
 assert.match(await page.locator('[data-step="7"]').innerText(),/Target country: United States/);
 const summary=await page.locator('[data-step="7"]').innerText();
 assert.match(summary,/Work pathway: STEM OPT/);
 assert.match(summary,/Authorized today: It depends on the role or employer/);
 assert.match(summary,/I need sponsorship later/);
 const finished=page.waitForEvent('download');await save();
 const setupFile=await (await finished).path();
 await verifyDownloadedSearch(setupFile);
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
 assert.equal(data.profile.scope_notes.history,'Example Project, only the inventory retrospective');
 assert.equal(data.permissions.grants.read_chat_history,true);
 assert.equal(data.profile.resume_review.confirmed,true);
 for(const grant of ['auto_submit','use_computer','share_address','obsidian_export'])assert.equal(data.permissions.grants[grant],false);
 assert.equal(data.demographics.gender,'Prefer not to disclose');
 for(let i=0;i<7;i++)await back();
 await page.getByRole('radio',{name:/paste a relevant excerpt/}).check();
 await next(); await next(); await mode.uncheck(); await firecrawl.uncheck();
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
 assert.equal(await page.locator('#resume_source').inputValue(),'');
 assert.equal(network,0);assert.deepEqual(errors,[]);
 console.log('PASS: downloaded preferences through discovery and autofill, résumé first, corrections and prefilling, scoped chat opt-in and opt-out, navigation, saved choices, offline export, mobile width and reset');
} finally {await browser.close();}
