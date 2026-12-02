# Host setup and honest capability reporting

## Set up and test one chat

Use the same host, workspace and account for setup and for your first search. Here is what to check before calling a tool ready.

1. **Invoke the native skill.** Download the [single-folder skill ZIP](https://github.com/Jwarren-ENG/lockedin-job-kit/raw/refs/heads/main/downloads/job-search-kit.zip). Keep it zipped. In ChatGPT use **Plugins → Skills → Add → Upload from your computer**. In Claude use **Customize → Skills → + → Create skill → Upload a skill** and enable the skill. On Claude’s updated interface, open **Plugins** and filter for skills. In a fresh private chat, select the installed `job-search-kit` if the host offers a picker, or request it by name. Check for its use in that chat. The full desktop plugin has several skills and its own install flow below. If the upload or skill is unavailable, paste the edition starter and record that it is loaded for this conversation only. [ChatGPT skills](https://help.openai.com/en/articles/20001066-skills-in-chatgpt) · [Claude skills](https://support.claude.com/en/articles/12512180-use-skills-in-claude) · [Claude Plugins interface](https://support.claude.com/en/articles/17740565-manage-plugins-skills-and-connectors-from-one-plugins-page)
2. **Verify a job mail read.** Open **Settings → Plugins** in ChatGPT, or the connectors directory in Claude. Choose the existing Gmail, iCloud Mail or Outlook Email account used for applications if the host offers that service. Review the provider permissions and limit actions to reads in the host where possible. Confirm the account and request permission to read one specific job message. Return only the requested detail, such as the date on a known receipt. Sending stays outside this scope. If the connection requires broader access than the person accepts, use manual updates. [ChatGPT account connections](https://help.openai.com/en/articles/20001494-connecting-and-managing-app-accounts-in-chatgpt) · [Claude connectors](https://support.claude.com/en/articles/11176164-use-connectors-to-extend-claude-s-capabilities)
3. **Verify Firecrawl MCP.** Prefer the native Firecrawl connector for the host. For a custom remote connector with OAuth, enter `https://mcp.firecrawl.dev/v2/mcp-oauth` in the host and sign in through Firecrawl. Have that connector return the title and official URL from one public employer posting. For eligible students, redeem **STUDENTEDU** in Firecrawl **Settings → Billing**, complete verification there and check for confirmation of the **10,000 student credit grant**. Record the grant separately from the connector result. An ordinary credit balance is insufficient to verify redemption. [Firecrawl MCP setup](https://docs.firecrawl.dev/mcp-server) · [Firecrawl student program](https://www.firecrawl.dev/student-program)
4. **Verify the interactive browser.** Prefer the browser in the chat. Grant access to the selected employer tab, site or single action and perform one read only test. Ask for the role title and location. Keep the application form untouched. If the chat cannot read the page, paste its text and label the result as user supplied. [ChatGPT desktop browser](https://help.openai.com/en/articles/20001277-using-the-built-in-browser-in-the-chatgpt-desktop-app) · [Claude browser and computer access](https://support.claude.com/en/articles/14128542-let-claude-use-your-computer-in-cowork)
5. **Review the private profile.** Read the supplied résumé or work history first. Confirm the extracted facts, ask for missing answers and agree where each may be reused. Record explicit scopes for research, drafting, disclosures, submission, ongoing mail reads and scheduling. Keep private records and any selected chat links in the person’s private workspace.

## Codex desktop

Install from the personal marketplace/share flow or a user-configured marketplace. Start a new task after installation and ask to use job-search-kit. Use available browser tools, connected email provider and spreadsheet/PDF skills. For requested recurrence, discover the native automation tool and choose a schedule type that can run at the requested times. Inspect existing automation first and extend the matching job-search monitor rather than duplicating it. If one task permits one heartbeat, combine authorized job search and email tracking. Respect quiet/no-change output requirements. Verify the returned schedule ID/status before reporting active. [Codex plugins](https://developers.openai.com/codex/plugins)

## Claude Code

The package contains `.claude-plugin/plugin.json` and namespaced skills. For local testing, `claude --plugin-dir /absolute/path/to/job-search-kit` then `/job-search-kit:start`. Browser/mail require the user's installed tools. Do not assume computer use or scheduling exists in a CLI session. If a native scheduler is unavailable, leave manual mode and explain it; do not create a system daemon or assume the app remains running. [Claude Code plugins](https://code.claude.com/docs/en/plugins)

## Claude Desktop / Cowork

For the full desktop plugin, use the host’s custom plugin flow with `job-search-kit.plugin` if supported by the account. Ask to run Job Search Kit setup or select its start skill. Select a private writable folder through Cowork's access controls. The plugin's installed cache is not the user's data folder. Verify supported browser, email and spreadsheet tools before use. If the host has native scheduled tasks, configure one only with consent and a confirmed schedule. The scheduler's runtime/access requirements apply; label unavailable features clearly. [Plugins in Claude](https://support.claude.com/en/articles/13837440-use-plugins-in-claude)

## Other Claude interfaces

A normal chat without plugin support, local file access, browser controls or a scheduler cannot run the entire workflow. It can help with profile review and resume text; do not label that as an installed or automated plugin. Never claim the same tool names or runtime paths work across all hosts.

## Chat-only and local use

Paste the appropriate starter in an ordinary chat. The default tracker can be a saved text table. Local users can paste employer job text from a browser and use an offline model without account connections. See the [Local guide](../LOCAL.md). Connect additional tools only for the scope the user selected.

## History during setup

Ask before reading any past chats. Only use the conversations selected by the user, with a host that supports that scope. A pasted excerpt lets the person share selected lines without granting a connector access. Treat statements as proposed facts for confirmation. Revoke this setup-only permission after reviewing the suggestions.

## Daily prompt template

Run one Job Search Kit cycle for the user's private workspace using its current profile and permissions. Check configured sources for new matching openings, verify official postings, deduplicate, tailor resumes and submit only when authorized and all required facts are confirmed. Process job-related email only if permitted in the selected account. Update application records, spreadsheet, skill gaps and coverage checkpoints. Do not bypass host controls or retry uncertain submissions. Notify meaningful new matches, verified submissions, employer responses, deadlines and user-action blockers; stay quiet when unchanged. Re-read pause/revocation state before external actions.

## Capability record

For each tool, record the host, tool or provider, selected account or workspace, check time, availability and what the test established. Include browser, Firecrawl, mail, LaTeX, PDF review, spreadsheet and scheduler when relevant. Mark skipped or untested tools as such and give the reason for a failed check. Keep account identifiers private and credentials out of the record. The first chat’s success applies to that chat. Check a scheduled run separately.

For each search source, record the URL, filters, pages or excerpt actually reviewed, attempt time, last successful check and any gap. Identify the employer posting reached or the point where verification stopped. A starter loaded in chat, a mailbox listed in settings, or a catalog of suggested sources alone cannot establish live coverage. [First search walkthrough](../BEGINNER.md)
