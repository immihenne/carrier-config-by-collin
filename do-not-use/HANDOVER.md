# Handover — Parcel Advisor

> Last update: 8 Dec 2026 (Claude Code). Read `CLAUDE.md` first.

## Status

- **Done:** clickable design draft `docs/index.html` with the real engine and researched prices for
  France → France (10 services) and France → USA (4 services). Checked in the browser: four example parcels, desktop and
  mobile, no console errors.
- **Docs:** `CLAUDE.md`, `VISION.md`, `COLLABORATION.md`, `CONVENTIONS.md`, `ROADMAP.md`, research notes, plan.
- **Git / live:** repo `immihenne/carrier-config-by-collin`, page served by GitHub Pages from `docs/` on `main`:
  https://immihenne.github.io/carrier-config-by-collin/

## Results of the example parcels (8 Dec 2026)

| Parcel | Our pick | Total | Note |
|---|---|---|---|
| Tajine → Atlanta, gift (€65) | La Poste Colissimo International | €92.21 incl. €8.09 duty | Couriers bill 11.2 kg by size: next best UPS €157.67 |
| Tajine → Atlanta, sold (€140) | La Poste Colissimo International | €101.90 incl. duty | — |
| Tajine → Lyon | Chronopost Shop2Shop | €15.93 | Relais Colis €14.78 is cheaper but slower |
| Book → Paris | Chronopost Shop2Shop | €7.66 | 30 g over the 1 kg step |

Box for the tajine: cut-to-size 40×40×35 cm, "lid on the base" packs smaller (52 L vs 58 L).

## Assumptions (shown in the draft)

- EUR/USD 1.16.
- Ceramic tajine made in the EU → 10 % US duty. Moroccan origin may be duty-free (not verified).
- Padding 4 cm per side for fragile items, 1.5 cm otherwise; carton weight estimated from its surface.
- Box prices estimated (€1–4.20 standard, €4.50 cut-to-size); filling €0.03 per litre.
- Courier insurance prices and their default cover are estimates.
- Today's date fixed at 8 Dec 2026 in the draft (`TODAY` in `data.js`).

## Open points

1. **Does consumer Colissimo International bill by size?** The tariff says nothing; if it does, the tajine price jumps.
   Check with real dimensions at checkout on laposte.fr (needs Collin's login — Claude doesn't log in).
2. Duty rate for books and other categories — verify per item (HTS lookup).
3. Mondial Relay and Relais Colis prices are third-party copies; DPD and Packlink are broker estimates.
4. Chronopost to the US: no 2–5 kg prices found; the draft uses the 10 kg band.
5. Colissimo France prices +4.1 % from 1 Jan 2027 — grid by weight not published yet.
6. Proposed 15 % US tariff on EU goods for 2027 — watch.

## Next step

Collin tries the draft with real parcels; see `ROADMAP.md` → Phase 1.
