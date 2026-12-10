# Job Hunt: A Personal Job Search Operating System

![Job Hunt demo screenshot](../screenshots/job-hunt.png)

**[Try the interactive demo](https://nicolasmetcalf.github.io/Portfolio/demos/job-hunt/)** (sample data; open the file in a browser, or use the live GitHub Pages link once published).

## The problem

When I started my job search in earnest, the work scattered fast. Postings lived in browser tabs, recruiter emails, LinkedIn alerts, and staffing agency portals. My applications, cover letters, and follow-ups had no single home, and I was running three parallel searches at once: IT support roles, entry-level product and project management, and learning and development. A spreadsheet could hold rows, but it could not hold documents, track pipeline stages per track, or watch for fresh postings while I slept.

## What I built

Job Hunt is a single workspace for the entire search:

- **Three pipelines, one system.** Every role is categorized by track (Tech, Product & Project, Learning & Development), with its own pay floor and fit criteria. Cards show company, role, work model, and salary at a glance, so triage takes seconds.
- **Full document library.** Tailored resumes per track, cover letters, application Q&A, and interview prep live alongside the roles they belong to, not in a downloads folder.
- **A fresh-postings watch.** Every six hours, an automated check scans employer career pages and applicant tracking systems directly, verifies each listing on the employer's own page (never trusting aggregator mirrors), and only surfaces roles posted within the last 24 hours that clear my pay floors and location rules. If nothing new qualifies, it stays silent.
- **Status discipline.** Roles move through lead, applied, interviewing, and closed stages, and the system syncs with a desktop tracker I keep as my source of truth.

It currently holds nearly 200 tracked roles and dozens of tailored documents.

## Key decisions

**Verify on the employer's page, always.** Aggregators publish stale listings and invented salary figures. Every lead is confirmed on the company's own careers page or ATS before it enters the pipeline, including sidebars and metadata panels that text extraction misses. That rule exists because an early check missed a published salary sitting in a page sidebar.

**Silence is a feature.** The watch only speaks when there is a verified new match. A job search generates enough noise; the tool's job is signal.

**Nothing submits without my review.** The system prepares applications end to end, but I read and approve every submission personally. Automation drafts; I decide.

## What I learned

The hardest part was not tracking, it was criteria. Defining pay floors per track, work-model priority, and what counts as a plausible stretch turned a firehose of postings into a short list I could act on daily. I also learned to treat AI output like a junior teammate's work: fast and tireless, but every factual claim gets checked against the source.

## What's next

Interview-stage tracking with prep checklists per company, and a weekly review view that shows conversion rates per track so I can see which search is actually working.

---

*Designed and directed by me; built with an AI agent (Muse) under my direction, with my review on every change.*
