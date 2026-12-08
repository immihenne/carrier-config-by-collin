# Vision — Parcel Advisor

## The problem (from the call with Collin)

Collin ships from Lille. Some parcels stay in France, some go to the USA (example: a ceramic tajine to Atlanta). Every
time the same questions come up and take an evening of comparing websites:

- The item can be packed in more than one way (tajine with the lid on, or lid off and laid next to the base — longer
  but narrower). Which way gives the smaller box?
- Standard La Poste box or a cut-to-size one?
- Some things are fixed and can't change — the weight, sometimes the size. Others can.
- Which carrier, at what price, how many days? Is paying €70 more worth it if it is only one or two days faster?
- Insurance: what is covered by default, what does full cover cost?
- For the US: duties and taxes, gift or sale, can it be prepaid in France or does the recipient pay — and what is the
  **final total** to tell the recipient?

## What the tool does

One page. Describe the item once, add the ways to pack it, say where it goes. The tool:

1. Works out the box for each way to pack it (padding for fragile items, standard sizes vs cut-to-size).
2. Prices every carrier that can take it, by real weight or by size, whichever that carrier charges.
3. Adds insurance and, for the US, duty and the carrier's customs fee.
4. Picks **the best value for money**, weighted by a price ↔ speed slider, and explains why in plain words.
5. Gives practical tips (which packing is smaller, "billed by size", weight just above a price step, Christmas
   cut-off dates, gift vs sale).
6. Copies a short summary to send to the recipient.

## Who uses it

Collin first (one sender, Lille). Written so a non-expert understands every line. English UI.

## What "best" means

Lowest total cost to get it there safely, unless the person says speed matters more. A faster option is only
recommended when the extra days saved are worth the extra euros at the slider setting. Insurance gaps and services that
can't legally carry the item are called out, never hidden.

## Out of scope (for now)

- Booking, paying or printing labels.
- Other countries than France and the USA.
- Live price feeds (prices are researched and dated by hand; see `ROADMAP.md`).
