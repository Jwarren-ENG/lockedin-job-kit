# #LOCKEDIN Job Kit

Start by uploading your résumé. Confirm the facts the kit reads from it, then answer only what’s missing. The kit interviews you, finds places to look for those roles, and uses your own examples to tailor an application. A job link is optional.

## Start with the current kit

On GitHub, open the starter for your edition below and copy its text into a private chat. To use the guided browser form or the desktop tools, download and unzip the source from `main`. One ZIP includes all three starters and the offline setup form. [Browse current source](https://github.com/Jwarren-ENG/lockedin-job-kit/tree/main) · [Download current main ZIP](https://github.com/Jwarren-ENG/lockedin-job-kit/archive/refs/heads/main.zip)

| Edition | Best for | Start here |
| --- | --- | --- |
| **Lite** | Regular ChatGPT or Claude use on a roughly $20 monthly budget. Compare up to three leads at a time, draft one application, and save a short summary between chats. | [Beginner guide](BEGINNER.md) · [Copy Lite starter](CHAT_STARTER.txt) |
| **Advanced** | Higher usage budgets around $200 per month, or anyone with the necessary tools. Keep private files, revisit more sources, and schedule searches or applications with the permissions you choose. | [Advanced setup](ADVANCED.md) · [Copy Advanced starter](editions/ADVANCED_STARTER.txt) |
| **Local** | A model running on your computer. Paste one posting at a time, draft offline and save a small text tracker. | [Local setup](LOCAL.md) · [Copy Local starter](editions/LOCAL_STARTER.txt) |

The dollar amounts are planning budgets. You can use any edition with tools you already have. Check file, browsing and scheduling access in your own app before relying on them.

Open the [workload planner in this checkout](docs/index.html) to estimate turns, review time, API charges, Codex purchased credits and local electricity at your daily pace. For included subscription usage, enter the allowance and reset window shown in your account. [Open the current browser preview](https://htmlpreview.github.io/?https://github.com/Jwarren-ENG/lockedin-job-kit/blob/main/docs/index.html). To use this version offline, download the HTML file from this checkout.

For help connecting Firecrawl to read public postings, including the student credit offer, see [optional Firecrawl setup](START_HERE.md#optional-firecrawl-setup).

**Browser setup for any edition.** Open `assets/setup.html` in the extracted folder. Review your résumé facts and continue to **Job preferences**. To compare sponsorship terms, select **Check employer postings for work authorization and sponsorship**, enter the country where you plan to work, and choose when you need sponsorship. You can leave either answer open. Download the reviewed setup to a private folder and give it to your chosen assistant with the edition starter. [Browser setup instructions](START_HERE.md#open-the-setup-form)

**First time in chat?** Open the [Lite starter text](CHAT_STARTER.txt), copy it into a private ChatGPT or Claude conversation and press Send. It should ask only for your résumé or work history first. After you check its summary, you can choose whether to use a specific past chat, then answer questions about roles, relocation, salary and other missing details. If you have never had a paid job, start with coursework, volunteering or a project you enjoyed.

**Returning?** Bring your saved search summary and tracker. Ask “Find the best new opening for me and show me which experience supports the résumé edit.” When you receive an interview invitation, the tracker can point you back to the résumé you sent.

## Choose your setup

* [Open the kit in your app](START_HERE.md) for instructions covering ChatGPT, Claude and desktop assistants.
* [Set up a schedule](ADVANCED.md#schedule-your-search) for a verified recurring search or a simple reminder.
* [Add Obsidian if you want an interview dashboard](OPTIONAL_OBSIDIAN.md). A spreadsheet works on its own.
* [Share a clean copy](PRIVACY.md). Share the current main ZIP linked above. Keep completed forms, application history and résumé files in your own private folder.

Already running the kit locally? Project Pluto 0.2.5 adds a Mac and Windows dashboard for your existing private tracker and optional Obsidian vault. In **Today → Job Kit workflow → Show workflow**, choose **Connect kit** and select the folder containing `exports/applications.json`. Your roles appear in Applications and your recorded interviews appear in Today. [Desktop setup with pictures](https://github.com/Jwarren-ENG/project-pluto/blob/main/docs/job-kit.md)

## For maintainers

The existing plugin identifier and command remain `job-search-kit` and `/job-search-kit:start`. The [host guide](references/hosts.md) covers integrations, and the [test guide](TESTING.md) covers builds, checks and packaging. [License](LICENSE) · [Component attribution](ui/SHADCN-LICENSE.md)
