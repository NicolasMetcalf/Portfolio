# Travel Planner: Flights, Hotels, and Drive-or-Fly in One Search

![Travel Planner demo screenshot](../screenshots/travel-planner.png)

**[Try the interactive demo](https://nicolasmetcalf.github.io/Portfolio/demos/travel-planner/)** (sample estimates; see the note at the end).

## The problem

Planning a trip for a group means juggling tabs: flight search for the fares, another site for hotels near where you are actually staying (not just near the airport), a rental car site, and a mental spreadsheet for whether driving beats flying once you multiply airfare by four people. The comparison that matters most, total group cost, is the one no single site shows you. And the cheapest lever of all, shifting the trip by one day, usually means running the whole search again.

## What I built

- **One form for the whole trip.** Round trip, one way, or multi-city with addable legs; a pop-up calendar for every date; traveler count defaulting to four, because group math is the point.
- **Fares for three dates at once.** Every flight leg is priced for the chosen date, one day earlier, and one day later, with the cheapest flagged and totals shown per person and for the whole group. Multi-city trips roll up into your-dates versus best-dates totals with the savings stated plainly.
- **Hotels where you are staying.** The form asks for the final destination separately from the arrival airport, and hotel options are framed around that gap: neighborhood, distance from the airport, rooms needed for the group, and how to get there.
- **Drive-or-fly, honestly.** If the drive is 600 miles or less, the results include fuel estimates by vehicle type at current gas prices, rental options sized for the group and luggage, and a plain-language note comparing one shared fuel bill against multiplied airfare. Over 600 miles, it says so and skips the fantasy.
- **Save, share, export.** Trips can be saved, shared with a six-letter code anyone can load, and exported as text, Word, or HTML for the group chat.
- **Live-fare check links.** Every flight result links out to a live fare search for that route and date, because estimates should end where booking begins.

## Key decisions

**Group totals first.** Per-person prices hide the real decision. Every fare shows the group total beside the per-person price, and the drive-or-fly comparison is done on totals.

**The final destination is its own field.** Airports are rarely where you sleep. Asking where you are actually staying makes the hotel and car results useful instead of generic.

**Estimates labeled as estimates.** Prices are realistic estimates, and the app says so, with live-fare links for the booking step. A planning tool should be fast and honest about what it is.

**600-mile rule.** Driving comparisons only appear when driving is genuinely on the table. Tools that offer absurd options train people to ignore the useful ones.

## What I learned

The interface was the easy part. The real design work was deciding what a group actually needs to compare: three dates, group totals, hotels near the stay rather than the airport, and one honest drive-or-fly verdict. Every field on the form earns its place by changing a number in the results.

## A note on this demo

The original app runs inside Claude, which provides the AI fare estimates, saved-trip storage, and file downloads. This portfolio version keeps the app code unchanged and adds a small adapter (`demo-shim.js`) that generates clearly labeled sample estimates locally and handles exports with normal browser downloads, so the full experience works on GitHub Pages. Saving and share codes need the Claude environment and stay off here, exactly as the app already handles.

## What's next

Live fare data in place of estimates, and a per-person cost split view for groups who settle up afterward.

---

*Designed and directed by me; built with Claude under my direction, with my review on every change.*
