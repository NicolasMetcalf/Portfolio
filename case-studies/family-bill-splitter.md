# Family Phone Bill Splitter: Reconciliation Without the Family Drama

![Family Phone Bill Splitter demo screenshot](../screenshots/family-bill-splitter.png)

**[Try the interactive demo](https://nicolasmetcalf.github.io/Portfolio/demos/family-bill-splitter/)** (sample data; open the file in a browser, or use the live GitHub Pages link once published).

## The problem

I manage a family phone plan with six lines across five relatives. Every month I had to split one bill fairly: different devices, different features, one person who pays for two lines, and carryover balances when someone underpaid or skipped a month. The spreadsheet I inherited had two years of history and at least a few months where the line items did not add up to what was actually charged. Splitting money with family is a trust exercise; the math has to be visibly right.

## What I built

- **Two years of history, imported and reconciled.** Twenty-three months of charges migrated from the old spreadsheet, with opening balances carried forward so nobody's past payments got double-counted or erased.
- **Honest reconciliation.** Each month, the sum of per-person line items is checked against the actual charged total. When they disagree, the app flags the gap instead of forcing a match. One month the items totaled $7 more than the charge; the app said so plainly, and we split the real charged amount.
- **Consolidated billing.** One family member pays for two lines. The app itemizes both lines for transparency but consolidates them into a single amount owed by the payer, in balances and in outbound messages.
- **A monthly flow that respects timing.** The process starts only after the AutoPay charge actually hits my account, not when the bill is merely ready. Then the bill is fetched, split, and drafted into a group message that includes my own share as its own line, so everyone's portions visibly add up to the total. I review and tap to send; nothing goes to my family without my approval.
- **Payment tracking with confirmation.** When a payment notification arrives, the app asks me whether it is for the phone bill and whether to record it. Payments are never logged silently.

## Key decisions

**Flag gaps, never fudge them.** Forcing line items to match a charged total hides carrier errors and erodes trust. Showing the difference is the whole point.

**My share is in the message.** Including my own portion in the group text proves the split is complete and even-handed. Small detail, large trust dividend.

**Automation prepares, I approve.** Fetching, splitting, and drafting are automated. Sending money requests to my family is not. The approval tap is a deliberate design choice, not a missing feature.

## What I learned

Financial tools for people you love need a different standard than financial tools for strangers. Accuracy matters, but so does legibility: everyone should be able to check the math in ten seconds. Most of the design work went into making the numbers explain themselves.

## What's next

Per-person payment history views, and gentle automatic reminders that I can approve with one tap.

---

*Designed and directed by me; built with an AI agent (Muse) under my direction, with my review on every change.*
