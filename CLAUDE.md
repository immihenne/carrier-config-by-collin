# Parcel Advisor (carrier config by Collin) — instructions for Claude

> Start here. This project follows the immi.de way of working (`~/Projects/immi-de`), in **English**, because Collin
> reads and uses it. Status and open points: `do-not-use/HANDOVER.md`.

## What this is

A packing and carrier advisor for one sender in **Lille, France**. It answers three questions for a parcel going
**within France** or **from France to the USA**:

1. **How do I pack it?** Standard box or cut-to-size, which of several ways to pack the item is smallest.
2. **Which carrier?** Price against delivery days, with insurance, and whether paying for speed is worth it.
3. **What does the recipient pay?** For the US: duty, gift or sale, prepaid in France or paid at the door.

Background and the reasoning behind it: `VISION.md`. Next steps: `ROADMAP.md`.

## Files to read

| File | What it holds |
|---|---|
| `VISION.md` | Why the tool exists, who uses it, what "best" means |
| `COLLABORATION.md` | How Immanuel, Collin and Claude work together |
| `CONVENTIONS.md` | Design rules (immi.de look), data rules, how the draft is built |
| `ROADMAP.md` | Phases from draft to a real tool |
| `do-not-use/` | Working notes: handover, research, plans, drafts. Not product code. See its `README.md`. |

## Where the code is

| Path | What |
|---|---|
| `src/draft/data.js` | All prices, limits, boxes, duty rates, example scenarios, sources. **Every number lives here.** |
| `src/draft/engine.js` | Pure logic: box choice, billable weight, prices, insurance, US duty, dates, score, tips |
| `src/draft/ui.js` | Renders form and results; no business logic |
| `src/draft/styles.css`, `template.html` | immi.de look |
| `scripts/build-draft.ts` | Builds the single self-contained file `docs/index.html` (fonts and Lucide icons inlined) |

Live page: https://immihenne.github.io/carrier-config-by-collin/ (GitHub Pages, `docs/` on `main`; repo
`immihenne/carrier-config-by-collin`). Pushing to `main` updates it — only after Immanuel's OK.

Build: `~/.bun/bin/bun scripts/build-draft.ts` — the icon and font packages are read from `~/Projects/immi-de/node_modules`.

## Rules that matter most

- **Prices are dated.** Every carrier entry says where its numbers come from and whether they are official, third-party
  or a broker estimate. When a price changes, update `data.js`, `RATES_AS_OF` and the research note together.
- **US tariffs change often** (four times in 2026). Before trusting a duty figure, check the current rule and update
  `do-not-use/research-france-usa.md`.
- **Never book, pay or log in** on a carrier site. The tool advises; the person books.
- Design: immi.de look, Lucide icons only, no emojis. Details in `CONVENTIONS.md`.
