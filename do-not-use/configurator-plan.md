# Plan — Parcel Advisor (configurator)

> Status 8 Dec 2026: implemented as the clickable draft `configurator-draft.html`. This file explains the layout and
> logic so the next step (feedback from Collin, then a usable tool) starts from the same picture.

## Screen

One page, two columns on desktop (form left 5/12, results right 7/12), stacked on mobile. Example parcels as chips on
top. Results update live on every change — no "Calculate" button.

### Form (left)

1. **What are you sending?** Item name, value (€), kind of goods (drives duty rate and La Poste bans), fragile switch.
2. **Size and weight.** Weight with a **lock** ("fixed — don't suggest weight savings"). **Ways to pack it:** one row
   per option (label, L×W×H), add / remove; all are compared. Optional "I already have a box".
3. **Where to?** From (Lille), France ↔ USA toggle, destination, person or company.
4. **Customs (US only).** Gift / sale / own belongings. Who pays duty: prepaid by you or at the door.
5. **What matters.** Price ↔ speed slider, "insure the full value", hand-over preference (post office, relay, pickup).

### Results (right)

1. **Our pick** — carrier, total, why (3–5 reasons in plain words), what you pay / what the recipient pays / arrival
   window / cover, "Copy summary for the recipient", link to book on the carrier's site.
2. **Advice for this parcel** — tips: which way to pack is smaller, billed by size, weight just above a price step,
   is the fastest option worth it (€ per day saved), insurance gap, gift vs sale, Christmas cut-off date.
3. **How to pack it** — to-scale side view of item in box per way to pack, box details and cost, real weight vs
   size-weight bars.
4. **All options** — table of every service, expandable rows with breakdown; services that can't take the parcel shown
   with the reason.
5. **Is faster worth it?** — cost vs days scatter chart with hover.
6. **US duties and taxes** — breakdown, "same parcel declared differently" (gift / sale, prepaid / at the door),
   paperwork list (CN23 / form 3299 note), caveat on origin and changing rules.
7. **Where the numbers come from** — sources with dates.

## Logic (engine.js)

1. For each way to pack: inner size = item + padding; candidate boxes = standard boxes with ≤ 15 cm total slack, plus
   cut-to-size, plus own box. Packed weight = item + box (from surface area) + filling.
2. For each service × box: check size and weight limits, billable weight, price band, insurance (default cover vs value,
   extra cover cost), US duty and fees, delivery dates (working days, holidays).
3. Keep the cheapest combination per service. Score by price and days (slider), penalties for gaps.
4. Pick = best score; also report cheapest and fastest; build tips.

## Assumptions in the draft

See `HANDOVER.md` → Assumptions.
