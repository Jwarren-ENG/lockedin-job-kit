import React, {useEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Button} from './components/ui/button';
import {Input} from './components/ui/input';
import {Label} from './components/ui/label';
import {Textarea} from './components/ui/textarea';
import {Checkbox} from './components/ui/checkbox';
import {spec,choices} from './fields';
import {HostSetup, emptyPlan, type HostPlan} from './HostSetup';
import {ResumeIntake, readResume, type ResumeFacts} from './ResumeIntake';

const steps = ['Past chats','Contact details','Job preferences','Availability','Experience','Permissions','Optional disclosures','Review and save'];
const sections: Record<string, number> = {identity:1, search:2, eligibility:3};
const list = (s:string)=>s.split(',').map(item=>item.trim()).filter(Boolean);
const paragraphs = (s:string)=>s.trim() ? [s.trim()] : [];
const headingStyle = 'text-2xl font-semibold';
const historyKey = 'read_chat_history';
const sponsorshipOptions: Record<string, string> = {
  unknown: 'I’m unsure or want to leave this open',
  none: 'I need no employer sponsorship now or in the future',
  now: 'I need employer sponsorship to start work',
  future: 'I need sponsorship later, but not to start'
};

const studentPaths: Record<string,string> = {
  unknown:'Unsure or prefer to skip', cpt:'CPT', opt:'OPT', stem_opt:'STEM OPT', other:'Other'
};
const currentAuthorization: Record<string,string> = {
  unknown:'Unsure or prefer to skip', yes:'Yes', no:'No', conditional:'It depends on the role or employer'
};

const detailLabels: Record<string,string> = {
  eligibility_work_authorization:'Work authorization details, including dates or restrictions',
  eligibility_sponsorship:'Additional sponsorship details, if any'
};

// The offline file can open either a reviewed download or a current workspace export.
type SetupBundle = {
  profile:Record<string,any>;
  permissions:{grants:Record<string,boolean>,revision?:string,max_submissions_per_day:number};
  demographics:Record<string,string>;
};
const disclosureKey=(field:string)=>'disclose_'+field;
const displayed=(value:unknown)=>Array.isArray(value)?value.join(', '):String(value ?? '');

function App() {
  const [plan,setPlan]=useState<HostPlan>(emptyPlan);
  const [saved,setSaved]=useState<SetupBundle|null>(null);
  const [stage,setStage]=useState<'host'|'resume'|'profile'>('host');
  const [facts,setFacts]=useState<ResumeFacts|null>(null);
  function clear() {
    setPlan(emptyPlan); setSaved(null); setFacts(null); setStage('host'); window.scrollTo(0,0);
  }
  async function load(file:File) {
    const data=JSON.parse(await file.text());
    const profile=data?.profile, permissions=data?.permissions;
    const record=(v:unknown)=>v!==null && typeof v==='object' && !Array.isArray(v);
    if (profile?.version!==1 || !record(profile.identity) || !record(profile.search) ||
        (profile.search.targetWorkCountry!=null && typeof profile.search.targetWorkCountry!=='string') ||
        !record(permissions?.grants) || permissions.grants.save_profile!==true ||
        Object.values(permissions.grants).some(v=>typeof v!=='boolean') ||
        !record(data.demographics) || Object.values(data.demographics).some(v=>typeof v!=='string') ||
        (!permissions.grants.save_demographics && Object.keys(data.demographics).length>0))
      throw new Error('Invalid setup bundle');
    const routes={...emptyPlan,firecrawl:profile.search.firecrawlSetup ? 'help' : 'skipped'};
    for(const key of Object.keys(routes) as (keyof HostPlan)[]){
      if(typeof profile.host_setup?.[key]==='string' && profile.host_setup[key]) routes[key]=profile.host_setup[key];
    }
    setSaved(data); setPlan(routes); setFacts(null);
  }
  function proceed() {
    if (saved && !facts) setFacts(readResume(''));
    setStage(saved || facts ? 'profile' : 'resume'); window.scrollTo(0,0);
  }
  return <><header className="border-b bg-card px-5 py-4 text-sm font-semibold">#LOCKEDIN Job Kit</header>
    {stage==='host' && <HostSetup plan={plan} setPlan={setPlan} returning={!!saved} onContinue={proceed} onLoad={load}/>}
    {stage==='resume' && <ResumeIntake onConfirm={data=>{setFacts(data);setStage('profile');}}/>}
    {facts && <div hidden={stage!=='profile'}><ProfileForm saved={saved} facts={facts} plan={plan}
      onClear={clear} onHost={()=>{setStage('host');window.scrollTo(0,0);}}/></div>}
  </>;
}

function ProfileForm({saved,facts,plan,onClear,onHost}:{saved:SetupBundle|null,facts:ResumeFacts,plan:HostPlan,onClear:()=>void,onHost:()=>void}) {
  const previous=saved?.profile;
  const originalGrants=saved?.permissions.grants ?? {};
  const [step,setStep] = useState(saved ? 7 : 0);
  const [history,setHistory] = useState(originalGrants.read_chat_history ? 'selected' : previous?.history_choice==='excerpt'?'excerpt':'skip');
  const [grants,setGrants] = useState<Record<string,boolean>>(()=>{
    const current={...originalGrants};
    for(const [field] of spec.demographics){
      if (current.answer_demographics && saved?.demographics[field]) current[disclosureKey(field)]=true;
    }
    current.answer_demographics=false;
    return current;
  });
  const oldSearch=previous?.search;
  const oldCountry=oldSearch?.targetWorkCountry || '';
  const legacyCountry=oldSearch?.internationalStudentMode && !['united states','us','usa'].includes(oldCountry.toLowerCase());
  const [keepLegacyCountry,setKeepLegacyCountry]=useState(!!legacyCountry);
  const [internationalMode,setInternationalMode] = useState(oldSearch?.internationalStudentMode===true && !legacyCountry);
  const [need,setNeed] = useState(oldSearch?.sponsorshipNeed || 'unknown');
  const [mailScope,setMailScope]=useState<string>(previous?.scope_notes?.mail ?? '');
  const [demographics,setDemographics]=useState<Record<string,string>>(saved?.demographics ?? {});
  const [confirmed,setConfirmed] = useState(false);
  const [message,setMessage] = useState('');
  const [form,setForm] = useState<HTMLFormElement|null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(()=>{ title.current?.focus(); },[step]);

  function validStep(index:number) {
    const inputs=form?.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(`[data-step="${index}"] input, [data-step="${index}"] textarea`);
    for (const field of Array.from(inputs || [])) {
      if (!field.validity.valid) {
        const details=field.closest('details');
        if (details) details.open=true;
        field.reportValidity(); return false;
      }
    }
    return true;
  }
  function go(next:number) {
    if (next>step && !validStep(step)) return;
    setConfirmed(false);
    setMessage(''); setStep(next); window.scrollTo(0,0);
  }
  function save() {
    if (!form) return;
    const value=(key:string)=>(form.elements.namedItem(key) as HTMLInputElement | null)?.value.trim() || '';
    const values=(section:string)=>Object.fromEntries(spec[section].map(([key])=>[key,value(section+'_'+key)]));
    if (!grants.save_profile) { setStep(5); setMessage('Select local profile storage to download a reusable setup. You can also keep working in your chat.'); return; }
    for (let index=0;index<7;index++) {
      if (!validStep(index)) { setStep(index);setConfirmed(false);setMessage('Review the required details in this section.');return; }
    }
    const savedDemographics=grants.save_demographics ? Object.fromEntries(Object.entries(demographics).filter(([,v])=>v.trim())) : {};
    if (!confirmed) { setMessage('Review your choices and confirm before downloading.');return; }
    const search={...oldSearch,...values('search')};
    for(const key of ['roles','locations','work_modes','employment_types','seniority','excluded_companies']) {
      const prior=oldSearch?.[key];
      search[key]=Array.isArray(prior) && search[key]===displayed(prior) ? prior : list(search[key]);
    }
    for(const key of ['minimum_base','preferred_base']) search[key]=search[key]===''?null:Number(search[key]);
    search.sources=oldSearch?.sources ?? [];
    search.firecrawlSetup=plan.firecrawl ? plan.firecrawl==='help' : oldSearch?.firecrawlSetup===true;
    search.internationalStudentMode=internationalMode || keepLegacyCountry;
    search.targetWorkCountry=keepLegacyCountry ? oldCountry : internationalMode ? 'United States' : '';
    search.studentWorkPath=internationalMode ? value('studentWorkPath') : 'unknown';
    search.workAuthorizationToday=internationalMode ? value('workAuthorizationToday') : 'unknown';
    search.sponsorshipNeed=keepLegacyCountry ? oldSearch.sponsorshipNeed : internationalMode ? need : 'unknown';
    const eligibility={...previous?.eligibility,...values('eligibility')};
    eligibility.languages=previous?.eligibility?.languages && eligibility.languages===displayed(previous.eligibility.languages) ? previous.eligibility.languages : list(eligibility.languages);
    const resumeProfile=previous ?? {version:1,confirmed_at:null,
      education:paragraphs(facts.education),experience:paragraphs(facts.experience),projects:paragraphs(facts.projects),
      skills:paragraphs(facts.skills),certifications:paragraphs(facts.certifications),confirmed_answers:{},
      resume_review:{confirmed:Object.values(facts).some(Boolean),other:facts.other},
      resume:{authoritative_source:'resumes/base.tex',page_limit:1,confirmed:false}};
    const profile={...resumeProfile,identity:{...previous?.identity,...values('identity')},eligibility,search,
      host_setup:{...plan}, experience_notes:value('experience_notes'),
      scope_notes:{...previous?.scope_notes,mail:mailScope.trim(),computer:value('computer_scope'),address:value('address_scope'),history:history==='selected'?value('history_scope'):''},
      history_choice:history};
    const allGrants=Object.fromEntries(choices.map(([key])=>[key,key===historyKey?history==='selected':!!grants[key]]));
    for(const [field] of spec.demographics) allGrants[disclosureKey(field)]=!!savedDemographics[field] && !!grants[disclosureKey(field)];
    const data={profile,permissions:{revision:saved?.permissions.revision,grants:allGrants,max_submissions_per_day:Number(value('daily_limit'))},demographics:savedDemographics,reviewed_by_user:true};
    const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
    const link=document.createElement('a');link.href=url;link.download='job-search-setup.private.json';link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    setMessage('Setup downloaded. Give this private file to your assistant so it can use the facts and permissions you reviewed.');
  }
  const base:Record<string,string>={...facts,currency:'USD',pay_period:'year',daily_time:'08:00'};
  function initialValue(section:string,key:string) {
    return displayed(previous?.[section]?.[key] ?? base[key]);
  }
  function renderField(section:string, field:(string|boolean)[]) {
    const key=String(field[0]), label=String(field[1]), required=!!field[2], type=String(field[3]||'text');
    const id=section+'_'+key;
    return <div key={key} className="space-y-1"><Label htmlFor={id}>{(internationalMode && detailLabels[id]) || label}{required?' *':''}</Label>
      <Input id={id} name={id} required={!!required} type={type||'text'} min={type==='number'?0:undefined} defaultValue={initialValue(section,key)}/></div>;
  }
  function summaryValue(id:string) {
    return (form?.elements.namedItem(id) as HTMLInputElement|null)?.value.trim() || 'Left open';
  }
  return (
    <main className="mx-auto max-w-3xl space-y-5 px-5 py-8">
      <p className="text-sm text-muted-foreground">Setup · Step {step+1} of {steps.length}</p>
      <h1 className={headingStyle} tabIndex={-1} ref={title}>{steps[step]}</h1>
      <form ref={setForm} autoComplete="off" noValidate onSubmit={event=>{event.preventDefault();if(step<steps.length-1)go(step+1);else save();}} className="space-y-6">
        <section data-step="0" hidden={step!==0}>
          <p>Would you like your assistant to use an earlier conversation to learn about a project, achievement or job preference?</p>
          <fieldset className="mt-4 space-y-3"><legend className="sr-only">Choose how to use past chats</legend>
          {([['skip','Continue with my résumé only'],['excerpt','I’ll paste a relevant excerpt in my private chat'],['selected','Allow my assistant to read specific chats for this setup']] as const).map(([id,label])=>
            <label className="flex items-start gap-2" key={id}><input type="radio" name="history_mode" value={id} checked={history===id} onChange={()=>setHistory(id)}/>{label}</label>)}
          </fieldset>
          {history==='selected' && <div className="mt-5 space-y-2"><Label htmlFor="history_scope">Which app and conversations may it read?</Label><Textarea id="history_scope" name="history_scope" defaultValue={previous?.scope_notes?.history} required placeholder="For example, only the project retrospective conversation I select in Claude."/><p className="text-sm">Your assistant will check what it can access and show proposed facts for your approval. This page does not open chats.</p></div>}
          {history==='excerpt' && <p className="mt-4 text-sm">Keep only the relevant lines. Your assistant can ask what to add after you paste the excerpt. This choice grants no history access.</p>}
        </section>
        {Object.entries(sections).map(([section,index])=>
          <section data-step={index} hidden={step!==index} key={section}>
            <p className="mb-4">{({identity:'Your confirmed details are filled in. Add missing information you want to reuse. A city on a résumé may differ from a permanent address.',search:'Which roles should the assistant look for? Separate firm limits from preferences. Leave an undecided answer blank.',eligibility:'Fill what applies to your search. You can leave a question open and return later.'})[section]}</p>
            {section==='search' && <div className="mb-6 flex flex-col gap-3">
              <div className="flex items-center gap-2"><Checkbox id="internationalStudentMode" checked={internationalMode} onCheckedChange={v=>{setKeepLegacyCountry(false);setInternationalMode(v===true);setNeed('unknown');}}/>
                <Label htmlFor="internationalStudentMode">I’m an international student on a visa seeking US jobs</Label></div>
              {keepLegacyCountry && <p>Your saved search targets {oldCountry}. Select US student mode to change countries.</p>}
              {internationalMode && <>
                <p className="text-sm">Search United States postings. Your plans help choose listings. Your assistant will confirm any work restrictions for a specific role before filling a form.</p>
                {([
                  ['studentWorkPath','Which work pathway is relevant to your search?',studentPaths],
                  ['workAuthorizationToday','Are you authorized to work in the United States today?',currentAuthorization]
                ] as const).map(([id,label,options])=><div key={id} className="flex flex-col gap-1">
                  <Label htmlFor={id}>{label}</Label>
                  <select id={id} name={id} defaultValue={oldSearch?.[id] ?? "unknown"} className="rounded-md border bg-background px-3 py-2">
                    {Object.entries(options).map(([key,text])=><option key={key} value={key}>{text}</option>)}
                  </select>
                </div>)}
                <fieldset className="flex flex-col gap-2"><legend className="mb-2 font-medium">When do you need employer sponsorship for US work?</legend>
                  {Object.entries(sponsorshipOptions).map(([key,label])=><label key={key} className="flex items-baseline gap-2">
                    <input type="radio" name="sponsorshipNeed" value={key} checked={key===need} onChange={()=>setNeed(key)}/>{label}</label>)}
                </fieldset>
              </>}
            </div>}
            <div className="grid gap-4 sm:grid-cols-2">{spec[section].filter(([key])=>!facts[key]).map(field=>renderField(section,field))}</div>
            {spec[section].some(([key])=>facts[key]) && <details className="mt-5"><summary className="cursor-pointer font-medium">Review details already filled from my résumé</summary>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">{spec[section].filter(([key])=>facts[key]).map(field=>renderField(section,field))}</div></details>}
          </section>)}
        <section data-step="4" hidden={step!==4}><Label htmlFor="experience_notes">What would a résumé reader miss?</Label><p className="my-2">Think of something from work, school, a club or your life outside work. Who needed help? What did you personally change? What evidence could you share?</p><Textarea id="experience_notes" name="experience_notes" defaultValue={previous?.experience_notes}/></section>
        <section data-step="5" hidden={step!==5}><p>Select the tasks you want help with. Your assistant will check the relevant app settings separately.</p>
          <div id="permissions" className="divide-y">{choices.filter(([key])=>key!==historyKey && key!=='answer_demographics').map(([key,label,help])=>
            <div className="flex gap-3 py-3" key={key}><Checkbox id={'permission_'+key} checked={!!grants[key]} onCheckedChange={v=>setGrants(prev=>({...prev,[key]:v===true}))} aria-describedby={'help_'+key}/><div><Label htmlFor={'permission_'+key}>{label}</Label><p id={'help_'+key} className="text-sm text-muted-foreground">{help}</p></div></div>)}</div>
          {grants.read_email && <div className="my-4 space-y-2">
            <Label htmlFor="mail_scope">Which mailbox and email purposes may your assistant use?</Label>
            <Textarea id="mail_scope" name="mail_scope" value={mailScope} onChange={e=>setMailScope(e.target.value)}
              required={!originalGrants.read_email} aria-describedby="mail_scope_help"/>
            <p id="mail_scope_help" className="text-sm text-muted-foreground">Name the account and allowed uses, such as receipts, interview updates or a login code for the employer you are signing in to. Leave actual codes in the mailbox.</p>
          </div>}
          {grants.use_computer && <div className="my-4 space-y-2"><Label htmlFor="computer_scope">Which employer sites and tasks?</Label><Textarea id="computer_scope" name="computer_scope" defaultValue={previous?.scope_notes?.computer} required placeholder="For example, prepare forms for employers matching my search until the review screen."/></div>}
          {grants.share_address && <div className="my-4 space-y-2"><Label htmlFor="address_scope">Which address, for which employers and when?</Label><Textarea id="address_scope" name="address_scope" defaultValue={previous?.scope_notes?.address} required/></div>}
          <Label htmlFor="daily_limit">Maximum application attempts per day in your selected time zone</Label><Input name="daily_limit" id="daily_limit" type="number" min="1" max="50" defaultValue={saved?.permissions.max_submissions_per_day ?? 3} required/>
        </section>
        <section data-step="6" hidden={step!==6} className="space-y-4">
          <p>Race or ethnicity, gender, veteran status and the other questions below are optional. Leave any answer blank to skip it. A saved answer stays private unless you also select it for matching employer questions. Submitting an application has its own permission.</p>
          {grants.save_demographics ? spec.demographics.map(([key,label])=><div key={key} className="space-y-2 border-t pt-3">
            <Label htmlFor={'demographics_'+key}>{label}</Label>
            <Input id={'demographics_'+key} value={demographics[key] || ''} onChange={e=>{
              setDemographics({...demographics,[key]:e.target.value});
              setGrants({...grants,[disclosureKey(key)]:false});
            }}/>
            <div className="flex items-center gap-2"><Checkbox id={'share_'+key} checked={!!demographics[key]?.trim() && !!grants[disclosureKey(key)]}
              disabled={!demographics[key]?.trim()} onCheckedChange={v=>setGrants({...grants,[disclosureKey(key)]:v===true})}/>
              <Label htmlFor={'share_'+key}>Allow sharing my {label.toLowerCase()} answer</Label></div>
          </div>) : <p>Optional answer storage is off. Your download will omit these answers. <Button type="button" variant="link" onClick={()=>go(5)}>Change permissions</Button></p>}
        </section>
        <section data-step="7" hidden={step!==7} className="space-y-4">
          <p>Check your search summary before saving it to your private folder.</p>
          {step===7 && <dl className="divide-y">{[
            ['Application email','identity_application_email',1],['Target roles','search_roles',2],['Locations','search_locations',2],
            ['Minimum base pay','search_minimum_base',2],['Preferred base pay','search_preferred_base',2],
            ['Relocation','eligibility_relocation',3],['Earliest start','eligibility_earliest_start',3],
            ['Latest end','eligibility_latest_end',3],['Date flexibility','eligibility_date_flexibility',3]
          ].map(([label,id,target])=><div key={id} className="flex items-center justify-between gap-3 py-2"><div><dt className="text-sm text-muted-foreground">{label}</dt><dd>{summaryValue(String(id))}
             {String(id).endsWith('_base') && summaryValue(String(id))!=='Left open' && ' '+summaryValue('search_currency')+' / '+summaryValue('search_pay_period')}</dd></div>
             <Button type="button" variant="ghost" aria-label={'Edit '+label} onClick={()=>go(Number(target))}>Edit</Button></div>)}</dl>}
          {step===7 && internationalMode && <div>
            <p><strong>US international student job search</strong></p>
            <p>Target country: United States</p>
            <p>Work pathway: {studentPaths[summaryValue('studentWorkPath')]}</p>
            <p>Authorized today: {currentAuthorization[summaryValue('workAuthorizationToday')]}</p>
            <p>{sponsorshipOptions[need]}</p>
            <Button type="button" variant="ghost" onClick={()=>go(2)}>Edit work authorization search</Button>
          </div>}
          <p>Firecrawl setup: {plan.firecrawl==='help'?'Help requested in my chat':plan.firecrawl==='configured'?'Already configured':'Skipped'}</p>
          <Button type="button" variant="outline" onClick={()=>{setConfirmed(false);onHost();}}>Review host connections</Button>
          {grants.read_email && <p>Approved mailbox and uses: {mailScope.trim() || 'Confirm in your private chat before reading mail.'}</p>}
          <p>Optional answers approved for employer forms: {spec.demographics.filter(([key])=>grants.save_demographics && demographics[key]?.trim() && grants[disclosureKey(key)]).map(([,label])=>label).join(', ') || 'None'}.</p>
          {saved && <details><summary className="cursor-pointer font-medium">Edit a saved section</summary>
            <div className="mt-2 flex flex-wrap gap-2">{steps.slice(0,7).map((label,index)=><Button type="button" variant="outline" key={label} onClick={()=>go(index)}>{label}</Button>)}</div></details>}
          <ul className="list-disc pl-6"><li>Past chats: {history==='skip'?'skipped':history==='excerpt'?'only excerpts you choose to paste':'only the named conversations for this setup'}</li>{choices.filter(([key])=>key!==historyKey && grants[key]).map(([key,label])=><li key={key}>{label}</li>)}</ul>
          <div className="flex gap-2"><Checkbox id="confirmed" checked={confirmed} onCheckedChange={v=>setConfirmed(v===true)}/><Label htmlFor="confirmed">I reviewed these answers and permissions.</Label></div>
        </section>
        <div className="flex flex-wrap gap-2">
          {step>0 && <Button variant="outline" type="button" onClick={()=>go(step-1)}>Back</Button>}
          {saved && step<7 && <Button type="button" variant="outline" onClick={()=>go(7)}>Return to review</Button>}
          <Button type="submit">{step===7?'Download my setup':'Continue'}</Button>
          {step===7 && <Button type="button" variant="outline" onClick={onClear}>Clear form</Button>}
        </div>
        <p id="result" role="status" className="text-sm">{message}</p>
      </form>
    </main>
  );
}
createRoot(document.getElementById('root')!).render(<App/>);
