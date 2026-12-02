# Open #LOCKEDIN Job Kit in your app

## Use a chat

Use the following steps in the app where you plan to search. A private chat and a résumé or a few lines of work history are enough to start. If a connection is unavailable or you prefer to skip it, continue to the next step. For a shorter walkthrough, see the [Beginner guide](BEGINNER.md). For recurring or offline work, see the [Advanced guide](ADVANCED.md) or [Local guide](LOCAL.md).

### 1. Install and try the skill

Download the [native skill ZIP](https://github.com/Jwarren-ENG/lockedin-job-kit/raw/refs/heads/main/downloads/job-search-kit.zip) and leave it zipped. The Skills uploader takes one skill folder containing `job-search-kit/SKILL.md`. The full desktop plugin and the main source archive have their own setup below.

### ChatGPT

In the sidebar, open **Plugins → Skills → Add → Upload from your computer** and choose the native skill ZIP. Once it is available in Skills, start a private chat and ask “Use the installed job-search-kit skill to walk me through setup.” Check that the chat uses the skill listed as `job-search-kit`. Upload availability depends on your account and workspace. [Skills in ChatGPT](https://help.openai.com/en/articles/20001066-skills-in-chatgpt)

### Claude

Open **Customize → Skills → + → Create skill → Upload a skill** and choose the native skill ZIP. Enable `job-search-kit`, then select it in a private chat if the picker is available, or ask “Use the installed job-search-kit skill to walk me through setup.” Check that Claude uses that skill. If your sidebar says **Plugins**, open it and filter for skills. [Use skills in Claude](https://support.claude.com/en/articles/12512180-use-skills-in-claude) · [Claude’s updated Plugins page](https://support.claude.com/en/articles/17740565-manage-plugins-skills-and-connectors-from-one-plugins-page)

### Another chat app

If the ZIP or an upload option is unavailable, paste the [Lite starter](CHAT_STARTER.txt) into a private chat and send it. Record “starter loaded in this conversation.” To use it in a fresh chat, bring the starter and your saved summary.

### 2. Connect the mailbox you already use for applications

Choose your existing **Gmail**, **iCloud Mail** or **Outlook Email** account. In ChatGPT, open **Settings → Plugins**, select the mail app and choose **Connect** if prompted. In Claude, open **Customize → Connectors** or the connectors section of **Plugins**, and choose the service if offered. Check the selected address and permissions in the provider’s connection form. Enter credentials there. For iCloud Mail in ChatGPT, use your iCloud Mail address and an Apple app-specific password. [ChatGPT account connections](https://help.openai.com/en/articles/20001494-connecting-and-managing-app-accounts-in-chatgpt) · [Claude connectors](https://support.claude.com/en/articles/11176164-use-connectors-to-extend-claude-s-capabilities)

Try one read you explicitly authorize. For example, “In my selected account, read only the application receipt with this subject from this employer. Report the date and whether it confirms submission. Leave the message as it is and send nothing.” Verify the result against the receipt. You can always share a relevant excerpt yourself. Record manual mail updates if you skip access, the provider is unavailable, or the account cannot read the message.

### Optional Firecrawl setup

**3. Connect Firecrawl MCP.** In your host’s directory, choose its native Firecrawl connector first. Connect the Firecrawl account you want to use and enable it in the search chat. If your host supports custom remote MCP connections, its sign-in endpoint is `https://mcp.firecrawl.dev/v2/mcp-oauth`. Enter it in the connector settings. Keep authentication details in the sign-in flow. [ChatGPT and Codex](https://docs.firecrawl.dev/integrations/chatgpt-codex) · [Claude and Claude Code](https://docs.firecrawl.dev/quickstarts/claude-code) · [Claude Desktop and Cowork](https://docs.firecrawl.dev/quickstarts/claude-desktop) · [Firecrawl MCP](https://docs.firecrawl.dev/mcp-server)

**Student credits.** If eligible, sign up with your academic email, redeem **STUDENTEDU** under **Settings → Billing**, and complete the identity check on Firecrawl’s site. Look for confirmation that the **10,000 student credits** were awarded to that account. An ordinary balance alone leaves the student grant unverified. The offer is available once per eligible student for educational or personal projects. [Firecrawl student program](https://www.firecrawl.dev/student-program)

**Test the connection separately.** Give the chat one public employer posting and ask “Use Firecrawl to read this page. What are the role title and official link?” Check both against the page and confirm Firecrawl handled the read. If it fails, record the limitation and continue with the browser or pasted text.

### 4. Try the interactive browser in the same chat

Prefer the browser built into your chat when available. Open one public employer posting and allow access just to that tab, site or action, using the narrowest option the host offers. Ask “Read the role title and work location from this page. Leave the form untouched.” Check both against the visible posting. If you can only open it in your own browser, paste the posting text, URL and date and record that you supplied it. [ChatGPT desktop browser](https://help.openai.com/en/articles/20001277-using-the-built-in-browser-in-the-chatgpt-desktop-app) · [Claude browser and computer access](https://support.claude.com/en/articles/14128542-let-claude-use-your-computer-in-cowork)

### 5. Bring your résumé and choose what the kit may do

Attach your résumé with the chat’s **+** button or paste your work history. Review the extracted titles, dates and accomplishments first. The kit keeps your original résumé layout and section order for tailored copies unless you choose a new design. If your host cannot preserve the layout, it offers replacement text you can put into your original file. You can also choose a specific past chat or paste an excerpt for this setup. Keep personal details, chat links and the tracker private. [ChatGPT file help](https://help.openai.com/en/articles/8555545-uploading-files-and-audio-to-chatgpt) · [Claude file help](https://support.claude.com/en/articles/8241126-upload-files-to-claude)

After you confirm the résumé facts, the kit groups the remaining questions so you can answer just what is missing.

* **Contact details.** Confirm the name, email and phone to use on applications. If an employer needs an address, specify which address it may receive. The place you want to work is a separate question.
* **Job preferences and eligibility.** Review the work you want, where you can work, your pay range, start date and any work authorization or sponsorship requirements. Choose which answers may be reused and for which employers or countries.
* **Voluntary questions.** You can skip this whole section. If you want help with questions about race or ethnicity, gender, military service or veteran status, you can answer in your own words, choose “prefer not to disclose” where offered, or decide each time. Saving an exact answer privately and sharing it on a matching employer form are separate choices. These answers stay out of your résumé and tracker.

Decide what the kit may do. Choose research, drafting, disclosure, form filling, submission, mail monitoring and scheduling separately. For a first search, you can ask it to research one role and draft a résumé for your review.

**What you’ll see after setup.** The kit reports which tools worked in this chat, which were skipped or failed, and which steps are manual. When you authorize a search, it lists each source by name and link, why it was chosen, and whether it requires sign-in. For sources it checked, it shows the date, pages or filters covered, and the employer posting it reached. Suggested sources stay marked unverified. If access stopped partway through, the report identifies what it could read and what is still unchecked.

**What a first result looks like.** Suppose a posting asks for Excel and weekly reporting. Your résumé says you prepared a weekly inventory report in Excel. A good first draft keeps both details. If the posting also asks for SQL and your résumé is silent, the assistant should ask whether you have used it. Read the proposed wording before using it.

## Keep your search between chats

At the end of a session, ask for a tracker you can save. A spreadsheet or a table in a note is enough. Keep the employer, role, posting link, current stage and exact résumé filename on each row. If you apply yourself, tell the assistant when you submitted or share the relevant part of the confirmation. An interview invitation and a scheduled interview are different stages.

For repeat use in ChatGPT, create a private **Project** named *My Job Search*, add your résumé and saved tracker to its sources, and start your next chat there. In Claude, add those files to the **Files** section of a private project if your account offers Projects. Keep the files current. Invoke the installed skill in the new chat, or paste the starter again if you chose the manual route. [ChatGPT projects](https://help.openai.com/en/articles/10169521-projects-in-chatgpt) · [Claude projects](https://support.claude.com/en/articles/9519177-how-can-i-create-and-manage-projects)

## Set up the desktop kit

Choose this route if you want a private folder of application files, a spreadsheet that the assistant can update, or an optional Obsidian dashboard.

### Optional downloads

You need **one compatible assistant**, not every app below. Start on a computer; phone apps are useful for viewing synced notes and supported notifications.

| Tool | Official download or setup | Do I need it? |
|---|---|---|
| ChatGPT / Codex | [Download ChatGPT](https://chatgpt.com/download/) · [Codex](https://chatgpt.com/codex/) | Choose this or Claude. Use a desktop environment with local file access and the required tools. |
| Claude Desktop / Cowork | [Download Claude](https://claude.com/download) | Alternative assistant. Plugin and Cowork availability depends on your account. |
| Claude Code | [Official installation guide](https://code.claude.com/docs/en/quickstart) | Optional terminal-based alternative to the desktop apps. |
| Obsidian | [Download for computer, iPhone or Android](https://obsidian.md/download) | Optional: your job-search Home, notes, board and calendar. |
| Obsidian Sync | [Official Sync setup and plans](https://obsidian.md/sync) | Optional paid service for syncing the vault across devices. Not required for a local vault. |
| Python | [Download Python](https://www.python.org/downloads/) | The tracking helpers need Python 3.10+. Ask your assistant to check its existing runtime before installing anything. |

The setup form opens in your existing browser. Node.js and developer build tools are not needed to open it. Email connectors are connected inside your chosen assistant; the kit does not need your email password. Resume PDF creation uses the assistant's available LaTeX/PDF tools, which setup will check separately.

### Open the setup form

1. Download the [current main ZIP](https://github.com/Jwarren-ENG/lockedin-job-kit/archive/refs/heads/main.zip) and unzip it. If your computer asks where to extract it, choose a new folder called `job-search-kit`. You don't need to build the interface.
2. Open **assets/setup.html** in your browser. The first screen, **Set up your assistant**, covers the kit, mailbox, Firecrawl and browser. Check those connections in your chosen chat or skip them, then continue to the private profile. There, paste your résumé text or choose a text file. Check the extracted facts, then step through the missing details and permissions. You can paste from a PDF or Word file, or use the assistant to read the original attachment. All choices start off. Download your private setup file somewhere outside this repository.
3. Open the kit in your assistant using an option below. Attach your existing résumé, and your downloaded setup file through the assistant's normal file controls.
4. Paste this:

> Read skills/start/SKILL.md and interview me to set up #LOCKEDIN Job Kit. Use my attached setup and resume. Save my private workspace outside this code folder. Confirm my resume facts, test available tools, create my tracker, and help me choose sources for the role I want. Ask me about anything missing. Configure daily searches and email tracking only according to my permissions. Show me what is ready and what still needs connecting.

### Open the kit in your desktop assistant

**Codex desktop:** Open the unzipped folder as a project and paste the prompt above. This folder-based route works without registering a marketplace. The included Codex plugin manifest can also be installed through a compatible custom marketplace/share flow. Open a fresh task after installation. See [host details](references/hosts.md).

**Claude Code:** From the unzipped folder run `claude --plugin-dir .`, then `/job-search-kit:start`.

**Claude Desktop / Cowork:** Grant Cowork access to the extracted main folder and use the prompt above. If your account requires a plugin upload, build the package from this same checkout with `python3 scripts/package.py dist` and upload `dist/job-search-kit.plugin`. Select a separate private folder for your data.

Ask your desktop assistant to show which tools it can use in this session. If an option is unavailable, you can still use the chat steps above and save the tracker yourself.

## Open your Obsidian dashboard

If you want interview notes and a calendar in Obsidian, follow the [optional setup guide](OPTIONAL_OBSIDIAN.md). You can keep using the spreadsheet alone.

## Before your first application

The assistant will confirm your name, contact links, education, experience, work authorization, location, start date and role preferences. Unknown answers stay unknown. Optional demographic information is collected only if you choose to save it. Passwords belong in your password manager.

In **Job preferences**, choose **I’m an international student on a visa seeking US jobs** to search United States postings. Select the pathway relevant to you: CPT, OPT, STEM OPT, other or unsure. Answer separately about US work authorization today and when you need employer sponsorship. You can leave either open. Your assistant keeps unclear postings for review and checks role restrictions with you before reusing an answer.

Start with a draft application so you can inspect the resume and answers. Enable automatic submission only if you want it. Unfamiliar personal questions, account security steps and missing facts still need your input. Completed forms count as drafts until there is submission evidence.

## Daily use

Before setting a daily pace, open the [workload planner](docs/index.html). Set applications per active day and days per week. Try the turns, tokens and review minutes you observed on one real application. Use the same reset window if you compare with an account allowance.

### Estimate what one application costs

If you pay for model usage, add up the uncached input and billed output tokens across all calls for one application. Multiply each count by its rate, add the two amounts, then divide by one million. For example, 3,000 input and 600 output tokens on GPT-6.2 Sol cost $0.012 through the API. The same workload uses 0.3 purchased Codex credits at Standard speed. Your subscription dashboard gives your included limits and reset times.

These starting rates were checked on November 25, 2026. Each column gives the rate per million tokens. The OpenAI API examples use Standard pricing for individual requests with up to 272,000 input tokens.

| Model and billing method | Input | Output | Official rate card |
| --- | ---: | ---: | --- |
| GPT-6.2 Sol API | $2 | $10 | [OpenAI](https://developers.openai.com/api/docs/models/gpt-6.2-sol) |
| GPT-6.2 Astra API | $8 | $40 | [OpenAI](https://developers.openai.com/api/docs/models/gpt-6.2-astra) |
| GPT-6 Luna API | $0.10 | $0.50 | [OpenAI](https://developers.openai.com/api/docs/models/gpt-6-luna) |
| Claude Sonnet 5.5 API | $2 | $10 | [Anthropic](https://platform.claude.com/docs/en/about-claude/pricing) |
| Gemini 4 Neon API | $3 | $15 | [Google](https://ai.google.dev/gemini-api/docs/pricing#gemini-4-neon) |
| GPT-6.2 Sol purchased credits | 50 credits | 250 credits | [Codex](https://developers.openai.com/codex/pricing/) |
| GPT-6.2 Astra purchased credits | 200 credits | 1,000 credits | [Codex](https://developers.openai.com/codex/pricing/) |

You can edit every rate. For an unlisted model, choose **Other API model** and leave unconfirmed prices blank. Tool charges, caching and special service tiers need their own billing details.

For local runs, multiply measured average watts by active model minutes per application, divide by 60,000 to get kWh, then multiply by your electricity rate in USD per kWh. At the example 60 W and 2 to 6 minutes, one job uses 0.002 to 0.006 kWh. At the September 2026 US residential average of $0.1817 per kWh, that costs $0.0003634 to $0.0010902. Replace the examples with a wall meter reading, timed model use and the rate from your bill. [EIA Table 5.6.A](https://www.eia.gov/electricity/monthly/epm_table_grapher.php?t=epmt_5_6_a)

### Requests you can make

- “Find new jobs matching my profile.”
- “Prepare these applications for review.”
- “Check job emails and update my tracker.”
- “Create my Obsidian vault and calendar.”
- “Show me skills to practice for these roles.”
- “Pause my job search.”

Daily monitoring runs through your assistant's scheduler. Keep its required device/runtime available. Test notifications on each device; a saved schedule is not proof of a phone alert. The kit does not install a background service.
