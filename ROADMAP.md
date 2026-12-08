# Roadmap — Parcel Advisor

> Status 8 Dec 2026. Details of open points: `do-not-use/HANDOVER.md`.

## Phase 0 — Clickable draft ✓ (8 Dec 2026)

- Real design draft with the real engine and researched prices: `do-not-use/configurator-draft.html`.
- Four example parcels: tajine to Atlanta as a gift, tajine to Atlanta sold, tajine to Lyon, book to Paris.

## Phase 1 — Check with Collin (next)

- Collin tries the draft with 3–5 real parcels and says what's missing or confusing.
- Close the open price questions (see handover): does Colissimo International bill by size? Real courier insurance
  prices. Chronopost US 2–5 kg prices. Today's EUR/USD rate.
- Decide: is one page enough, or should results open step by step?

## Phase 2 — Usable tool

- Save parcels and favourite boxes (browser storage, no account).
- Collin's own box stock (sizes and how many) as a source for "I already have a box".
- 2027 prices (Colissimo +4.1 % on 1 Jan 2027, La Poste international 2027 grid already known).
- Host it (for example as a page under immi.de or a private Vercel project) — Immanuel decides.

## Phase 3 — Less manual work

- Price check reminder: a monthly task that re-reads the carrier pages and flags changes.
- Optional: quotes from a broker API (Packlink / Sendcloud) for live courier prices — only if the free prices drift.
- More destinations only if Collin needs them.
