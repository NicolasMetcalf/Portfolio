# Invoice Tracker: From Call Sheet to Paid, Without the Chase

![Invoice Tracker demo screenshot](../screenshots/invoice-tracker.png)

**[Try the interactive demo](https://nicolasmetcalf.github.io/Portfolio/demos/invoice-tracker/)** (sample data; open the file in a browser, or use the live GitHub Pages link once published).

## The problem

Through my company, SuperSpatial LLC, I do freelance performance and technical work. Each gig arrives as a call sheet with a date, a venue, and a rate. Then I have to produce an invoice, send it, remember that I sent it, and notice if it never gets paid. When invoices lived in email threads and a folder of PDFs, the weak point was always the same: the gap between finishing a show and sending the invoice, and the quiet months where an unpaid invoice sat unnoticed.

## What I built

- **One row per gig.** Call sheet, invoice, sent date, and paid status in a single view, so the state of every job is visible at a glance.
- **Rates only from the source.** Invoice amounts come from the call sheet or work order, never from memory or a guess. If a rate is not listed, the system asks me instead of inventing one.
- **Drafting with preview.** Invoices are generated from my template, attached to the gig's row for preview, and held for my review. Sending happens by email only after I approve that specific invoice.
- **Post-performance automation.** Within an hour after a performance ends, the invoice is drafted from the call-sheet rate, attached for preview, and I am asked whether to send it. The best time to invoice is while the show is still fresh, and now that happens by default.
- **Outstanding balance at a glance.** Unpaid invoices roll up into a single total, so I always know what is owed to the business without opening a spreadsheet.
- **Call sheet watch.** New call sheets arriving by email are spotted automatically and I am asked once whether to add the gig. Never auto-added, never asked twice.

## Key decisions

**Never guess a rate.** A wrong invoice amount costs more credibility than a late one. The system treats a missing rate as a question for me, not a gap to fill.

**Approval before sending, every time.** Drafting is automated; sending is mine. That boundary keeps client-facing communication under my control while removing all the busywork around it.

**Ask once, then remember.** The call sheet watch asks about each new gig exactly once and stays silent otherwise. Tools that nag get muted, and muted tools miss things.

## What I learned

The value was not the invoice PDF, it was closing the loop. Most freelance income leaks through forgetfulness, not bad clients. A system that drafts on time, tracks what is outstanding, and surfaces the total turns "I should check on that" into a number I see every day.

## What's next

Aging buckets for unpaid invoices (30/60/90 days) and a one-tap follow-up draft I can review and send.

---

*Designed and directed by me; built with an AI agent (Muse) under my direction, with my review on every change.*
