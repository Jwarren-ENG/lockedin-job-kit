# Discovery and fit

Start with the person's targets and constraints. The active list lives in the private workspace's sources.json. Fresh workspaces start empty. On first search, read any sources already chosen or supplied, find a small set of direct employers and specialist or regional sources for this search, and inspect a sample posting before adding a source. Save each source's name, URL, role or cohort coverage, geography, reason and date actually checked. Keep existing reviewed sources across upgrades. Revisit poor sources when the search changes.

During connection setup, offer [Firecrawl setup and student credits](../START_HERE.md#optional-firecrawl-setup) as an optional way to read public postings. Honor the candidate’s saved choice. Keep using the available sources if they skip setup or the connector check fails.

Before the first search, show a short source list with one row per source: name and link, why it fits, and whether checked, awaiting sign-in, inaccessible, or only suggested. After the run, distinguish sites actually searched from sites planned for later. When searching for internships, check the current internship repository in the [SimplifyJobs organization](https://github.com/SimplifyJobs), the applicant’s school [Handshake](https://joinhandshake.com/) board and [LinkedIn Jobs](https://www.linkedin.com/jobs/) where relevant. Ask for school board access only if the applicant wants to include it. Go to the employer or its linked ATS to verify the role and work dates.

The bundled assets/sources.json is an example catalog. For associate product roles, try [APM List](https://apmlist.com/) and the relevant product cohort. For new graduate software, quantitative finance or product, inspect the appropriate current category of [SimplifyJobs](https://github.com/SimplifyJobs/New-Grad-Positions). For finance, healthcare, trades and other paths, find employers hiring in the person's area and a relevant professional association or specialty board. Use local terminology, licenses and country-specific sources. Follow a lead to a live role on the employer site. A list name, last update or employer headquarters does not establish eligibility, posting date or work location.

For each job preserve employer, title, official URL, requisition, exact location/work mode, seniority, eligibility/timing, published compensation basis, deadline/time zone if known, employer posting date if stated, first-seen time, fit reasons, gaps and next action. Save a source excerpt or reference for material claims. A headquarters location is not the job location. A job title does not establish new-grad eligibility. Internships can require enrollment after the term; compare actual graduation and start dates. Work authorization and clearance eligibility are separate.

Use salary_min/max as numbers or null, currency and pay_period separately. Do not mix base with equity/bonus or assume annual versus hourly. A high-pay preference is not a salary guarantee. Unknown mandatory criteria keep the role in review, not automatic submission.

Job JSON for add-job:
```json
{"company":"Example Employer","role":"Operations Analyst","url":"https://example.com/careers/operations-analyst","requisition":"EX-101","location":"User-selected location","salary_min":null,"salary_max":null,"currency":"USD","pay_period":"year","posted_at":null,"next_action":"Verify eligibility","notes":"Fictional example only","skills_to_learn":["SQL joins"]}
```

Reserve exact requisitions even if the URL changes. Company aliases and external ATS redirects require manual reconciliation. Do not submit simultaneous applications to the same role under alternate titles. Application databases are private and must never be included in the shareable plugin.

## Optional work authorization search

For newly enabled internationalStudentMode, search US employers and US locations, including the actual eligible states for remote roles. Use the student’s chosen pathway (CPT, OPT, STEM OPT or other) and preferred role and dates to find relevant postings. Also check ordinary employer postings and the university careers board. Silence on a pathway or sponsorship leaves a lead open for review. Search older confirmed profiles in their saved targetWorkCountry. Compare the role’s stated conditions with the applicant’s confirmed restrictions. A pathway alone cannot establish authorization today or a need for sponsorship later.

For each discovery, open the employer’s current role page or its linked ATS posting. Record the relevant wording, its official URL and the country it applies to. Use the same country name as the candidate after verifying the jurisdiction. Classify each time period separately. Mark a period available or unavailable only when the wording explicitly covers it for this role and the candidate meets any stated conditions. Otherwise use unknown. “Must be authorized to start” by itself says nothing about future support. A screening question, relocation benefit or “may sponsor” is inconclusive. If access or verification fails, send null or omit the evidence in this discovery.

For example, a fictional job at https://example.test/jobs/operations might include this member in the JSON passed to `add-job`:

```json
{
  "workAuthorizationEvidence": {
    "officialPostingVerified": true,
    "postingUrl": "https://example.test/jobs/operations",
    "country": "United States",
    "quote": "For this US role we cannot sponsor at hire. We offer sponsorship after hire for employees who need it later.",
    "now": "unavailable",
    "future": "available"
  }
}
```

Use the returned workAuthorizationFit and workAuthorizationReason before shortlisting. Keep a review item visible with its open question, and exclude a conflict from application selection with its quote. A compatible result covers sponsorship timing only. Independently check the candidate’s confirmed work rights, hours, expiry dates and any other employer conditions before calling a role eligible. Surface missing or conflicting facts for review. Keep the existing application stage and submission history. A corrected profile or a refreshed posting can change a fit decision.

## Freshness and rotation

Use https://github.com/jobright-ai/2026-Product-Management-New-Grad as an optional PM lead source. Its repository name and aggregator date do not prove cohort eligibility or employer posting date. Exclude retail product demonstration from PM results.

A JavaScript shell, empty text extraction, or dynamic empty-state template is an access limitation, not a closed role. Inspect the live page with supported browser tools before declaring it unavailable. A redirect to a generic board is not the original job description. Preserve prior status if current verification fails.

Record actual coverage (filters, pages or excerpt boundaries), attempted_at, last_successful_check, and next employer rotation. Persist watch and excluded decisions by employer/requisition with reasons. Do not repeatedly investigate unchanged unavailable roles or alert on unchanged blockers. A low compensation range is a ranking factor, not an invented user salary floor. Prepare strong authorized matches before ending the run; use watch status only for a concrete unresolved fit question.
