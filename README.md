# #LOCKEDIN Job Kit

Use the kit to find openings, tailor your résumé with experience you can support, and track the version you used for each application. Start in the chat where you plan to do the work.

## Start with the current kit

1. **Load the skill.** Download the [native skill ZIP](https://github.com/Jwarren-ENG/lockedin-job-kit/raw/refs/heads/main/downloads/job-search-kit.zip). Upload this single skill folder, still zipped, through ChatGPT **Plugins → Skills → Add → Upload from your computer** or Claude **Customize → Skills → + → Create skill → Upload a skill**. In a private chat, invoke the installed `job-search-kit` by name and check that the host uses it. If you cannot upload it, paste your edition’s starter from the table below. That loads instructions for this conversation only. The full desktop plugin is a separate download. [ChatGPT skills](https://help.openai.com/en/articles/20001066-skills-in-chatgpt) · [Claude skills](https://support.claude.com/en/articles/12512180-use-skills-in-claude)
2. **Connect your applicant mailbox.** In the same host, select the existing Gmail, iCloud Mail or Outlook Email account you use for applications, if offered. Authorize a read of one known job message and check the result. Leave sending off. If you skip mail, update the tracker yourself. [Mailbox setup](START_HERE.md#2-connect-the-mailbox-you-already-use-for-applications)
3. **Connect Firecrawl MCP.** Choose the host’s native Firecrawl connector first. Verify it can read one public employer posting and return its title and official link. Eligible students can redeem **STUDENTEDU** on Firecrawl’s site and check for the specific **10,000 student credit grant**. An ordinary balance leaves the grant unverified. [Firecrawl setup](START_HERE.md#optional-firecrawl-setup) · [Student program](https://www.firecrawl.dev/student-program)
4. **Check the browser.** Prefer the interactive browser in this chat. Allow one employer tab or site for a read only test. Ask it to read the title and location without touching the form. If unavailable, paste the posting text and link.
5. **Review your résumé first.** Confirm the facts it extracts, then answer missing questions. Choose which answers it can reuse and where. Authorize research, drafts, disclosures, submissions and scheduled checks separately. The setup summary shows which tools worked. Search results include the sources, pages and filters checked and any gaps.

| Edition | Best for | Start here |
| --- | --- | --- |
| **Lite** | Regular ChatGPT or Claude use on a roughly $20 monthly budget. Compare up to three leads at a time, draft one application, and save a short summary between chats. | [Beginner guide](BEGINNER.md) · [Copy Lite starter](CHAT_STARTER.txt) |
| **Advanced** | Higher usage budgets around $200 per month, or anyone with the necessary tools. Keep private files, revisit more sources, and schedule searches or applications with the permissions you choose. | [Advanced setup](ADVANCED.md) · [Copy Advanced starter](editions/ADVANCED_STARTER.txt) |
| **Local** | A model running on your computer. Paste one posting at a time, draft offline and save a small text tracker. | [Local setup](LOCAL.md) · [Copy Local starter](editions/LOCAL_STARTER.txt) |

The dollar amounts are planning budgets. You can use any edition with tools you already have. Check file, browsing and scheduling access in your own app before relying on them.

Open the [workload planner in this checkout](docs/index.html) to estimate turns, review time, API charges, Codex purchased credits and local electricity at your daily pace. For included subscription usage, enter the allowance and reset window shown in your account. [Open the current browser preview](https://htmlpreview.github.io/?https://github.com/Jwarren-ENG/lockedin-job-kit/blob/main/docs/index.html). To use this version offline, download the HTML file from this checkout.

For the offline form and desktop tools, unzip the full source. [Browse current source](https://github.com/Jwarren-ENG/lockedin-job-kit/tree/main) · [Download current main ZIP](https://github.com/Jwarren-ENG/lockedin-job-kit/archive/refs/heads/main.zip)

**Browser setup for any edition.** Open `assets/setup.html` in the extracted folder. The first screen, **Set up your assistant**, walks through the skill, mailbox, Firecrawl and browser. Check or skip each connection in your chosen host, then continue to the private profile to review your résumé. In **Job preferences**, students on visas seeking US jobs can choose their work pathway, record whether they can work today, and separately record when they need employer sponsorship. Any question can stay open. Give the reviewed private download to the chat where you loaded the kit. [Browser setup instructions](START_HERE.md#open-the-setup-form)

If you have never had a paid job, start with coursework, volunteering or a project you enjoyed. After you confirm the résumé summary, you can also choose whether to share a specific past conversation.

**Returning?** Bring your saved search summary and tracker. Ask “Find the best new opening for me and show me which experience supports the résumé edit.” When you receive an interview invitation, the tracker can point you back to the résumé you sent.

## Choose your setup

* [Open the kit in your app](START_HERE.md) for instructions covering ChatGPT, Claude and desktop assistants.
* [Set up a schedule](ADVANCED.md#schedule-your-search) for a verified recurring search or a simple reminder.
* [Add Obsidian if you want an interview dashboard](OPTIONAL_OBSIDIAN.md). A spreadsheet works on its own.
* [Share a clean copy](PRIVACY.md). Share the current main ZIP linked above. Keep completed forms, application history and résumé files in your own private folder.

Already running the kit locally? Project Pluto 0.2.5 adds a Mac and Windows dashboard for your existing private tracker and optional Obsidian vault. In **Today → Job Kit workflow → Show workflow**, choose **Connect kit** and select the folder containing `exports/applications.json`. Your roles appear in Applications and your recorded interviews appear in Today. [Desktop setup with pictures](https://github.com/Jwarren-ENG/project-pluto/blob/main/docs/job-kit.md)

## For maintainers

The existing plugin identifier and command remain `job-search-kit` and `/job-search-kit:start`. The [host guide](references/hosts.md) covers integrations, and the [test guide](TESTING.md) covers builds, checks and packaging. [License](LICENSE) · [Component attribution](ui/SHADCN-LICENSE.md)
