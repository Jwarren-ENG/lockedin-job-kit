import React, {useState} from 'react';
import {Button} from './components/ui/button';
import {Input} from './components/ui/input';
import {Label} from './components/ui/label';

const routes = ['skill', 'mailbox', 'firecrawl', 'browser'] as const;
type Route = typeof routes[number];
export type HostPlan = Record<Route, string> & {host:string, provider:string};
export const emptyPlan:HostPlan = {host:'', provider:'', skill:'skipped', mailbox:'skipped', firecrawl:'skipped', browser:'skipped'};
const routeTitles = ['Load Job Search Kit', 'Connect your applicant mailbox', 'Connect Firecrawl', 'Check browser or computer access'];
const resultNames:Record<string,string> = {configured:'Already configured', help:'Ask my assistant for help', skipped:'Skip for now'};

export function HostSetup({plan, setPlan, onContinue, onLoad, returning}:{
  plan:HostPlan, setPlan:(plan:HostPlan)=>void, onContinue:()=>void,
  onLoad:(file:File)=>Promise<void>, returning:boolean
}) {
  const [error,setError] = useState('');
  const local = location.protocol === 'file:';
  const selectClass = 'w-full rounded-md border bg-card px-3 py-2 text-sm';
  function select(id:keyof HostPlan, label:string, options:Record<string,string>, placeholder?:string) {
    return <div className="space-y-1"><Label htmlFor={id}>{label}</Label>
      <select id={id} className={selectClass} value={plan[id]} onChange={e=>{
        const value=e.target.value;
        if (id==='host') setPlan({...emptyPlan,host:value,provider:plan.provider});
        else if (id==='provider') setPlan({...plan,provider:value,mailbox:'skipped'});
        else setPlan({...plan,[id]:value});
      }}>
        {placeholder && <option value="">{placeholder}</option>}
        {Object.entries(options).map(([value,text])=><option key={value} value={value}>{text}</option>)}
      </select></div>;
  }
  return <main className="mx-auto max-w-3xl space-y-6 px-5 py-8">
    <h1 className="text-3xl font-semibold">Set up your assistant</h1>
    <p>Use the app and chat where you will run your job search. Check each connection there before adding your profile. You can skip any unavailable tool.</p>
    {local && <details><summary className="cursor-pointer font-medium">Reuse a saved setup</summary>
      <div className="mt-3 space-y-2"><p className="text-sm">Choose your own private setup download. If you already imported it, ask your assistant to run <code>export-setup</code> in your private workspace for the current answers and permission choices.</p>
        <Label htmlFor="saved_setup">Private setup JSON file</Label>
        <Input id="saved_setup" type="file" accept=".json,application/json" onChange={async e=>{
          const file=e.target.files?.[0]; e.target.value='';
          if (!file) return;
          try { await onLoad(file); setError(''); }
          catch { setError('Choose a Job Search Kit setup download or a current private workspace export.'); }
        }}/>
        {error && <p role="alert">{error}</p>}
      </div></details>}
    {returning && <div className="space-y-2"><p role="status">Saved setup loaded. You can update the connections below or continue with your saved choices.</p>
      <Button variant="outline" onClick={onContinue}>Go to my saved profile</Button></div>}
    <ol className="list-decimal space-y-5 pl-6 marker:font-semibold">
      {routes.map((id,index)=><li key={id} className="space-y-2 pl-1">
        <h2 className="text-lg font-semibold">{routeTitles[index]}</h2>
        {id==='skill' && <>
          <a className="inline-block underline" href="https://github.com/Jwarren-ENG/lockedin-job-kit/raw/refs/heads/main/downloads/job-search-kit.zip">Download the standalone skill ZIP</a>
          {select('host','Where will you run the kit?',{Codex:'Codex',ChatGPT:'ChatGPT',Claude:'Claude',Other:'Another host or local chat'},'Choose your AI host')}
          <p>{plan.host==='ChatGPT' ? 'In the ChatGPT sidebar, choose Plugins → Skills → Add → Upload and select the ZIP. In a chat, ask to use job-search-kit.' :
              plan.host==='Claude' ? 'In Claude, choose Customize → Skills → + → Create skill → Upload and select the ZIP. In a chat, ask to use job-search-kit. With the full Claude Code plugin, run /job-search-kit:start.' :
              plan.host==='Codex' ? 'Load the skill or install the full kit in Codex, then ask a new chat to use job-search-kit.' :
              'Upload the ZIP through your host’s skill settings and ask the chat to use job-search-kit. If skills are unavailable, paste the kit’s chat starter.'}</p>
        </>}
        {id==='mailbox' && <>
          {select('provider','Applicant mailbox provider',{'iCloud Mail':'iCloud Mail',Outlook:'Outlook',Gmail:'Gmail'},'Choose a provider')}
          <p>In {['ChatGPT','Codex','Claude'].includes(plan.host) ? plan.host : 'your AI host'}, open its apps or connectors and connect {plan.provider || 'the mailbox you use for applications'}. Sign in with the provider. Confirm the account in this chat. If you approve a read check, ask it to search for one known application subject. If the provider is unavailable, use manual updates.</p>
        </>}
        {id==='firecrawl' && <>
          <p>Add Firecrawl in this host using its <a className="underline" href="https://docs.firecrawl.dev/mcp-server" target="_blank" rel="noreferrer">hosted MCP guide</a>. For a custom OAuth connection, enter <code className="break-all">https://mcp.firecrawl.dev/v2/mcp-oauth</code> in the host and sign in. Check it by asking the chat to read a public employer posting and return its title and link.</p>
          <details><summary className="cursor-pointer text-sm font-medium">Student credit option</summary>
            <p className="mt-2 text-sm">Already have Firecrawl? Check billing for a redeemed student grant. A regular credit balance does not confirm it. To claim the one-time 10,000 student credits, use your eligible academic email, enter <strong>STUDENTEDU</strong> in Firecrawl billing and complete verification there. Confirm the student grant in your account. <a className="underline" href="https://www.firecrawl.dev/student-program" target="_blank" rel="noreferrer">Student program</a></p></details>
        </>}
        {id==='browser' && <p>In the same chat, enable its built-in browser or computer permission if available. Ask it to open a public posting, navigate to the application and identify a required field without entering data. If it cannot, paste a posting. You choose form filling and submission permissions later.</p>}
        {select(id,routeTitles[index]+' status',resultNames)}
      </li>)}
    </ol>
    <div className="space-y-2 border-t pt-5"><h2 className="text-lg font-semibold">Your private profile</h2>
      {local ? <><p>Next, review saved answers or add a résumé and contact details. This offline file keeps them in the tab until you choose to download a private copy.</p>
        <Button onClick={onContinue}>{returning?'Review saved answers':'Continue to private profile'}</Button></> :
        <p>Open the kit’s downloaded <code>assets/setup.html</code> directly from your device, or answer in your private assistant chat. Ask the assistant to reuse your confirmed profile and ask only for missing details.</p>}
    </div>
  </main>;
}
