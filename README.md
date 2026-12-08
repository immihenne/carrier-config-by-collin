# Parcel Advisor

Packing and carrier advisor for parcels from France — within France or to the USA. Enter the item, its size and weight
and the ways it can be packed; it recommends a box and a carrier, comparing price, delivery days, insurance and US
duties.

**Live page:** https://immihenne.github.io/carrier-config-by-collin/ (clickable draft, prices researched 8 Dec 2026)

## How it works

- No server and no database. The researched prices, limits, boxes and duty rates live in
  [`src/draft/data.js`](src/draft/data.js); the logic is in [`src/draft/engine.js`](src/draft/engine.js).
- `bun scripts/build-draft.ts` bundles everything into one self-contained file, [`docs/index.html`](docs/index.html),
  which GitHub Pages serves. Push a rebuilt file to `main` and the live page updates.
- Research and sources: [`do-not-use/research-france-domestic.md`](do-not-use/research-france-domestic.md),
  [`do-not-use/research-france-usa.md`](do-not-use/research-france-usa.md).

Start with [`CLAUDE.md`](CLAUDE.md) and [`do-not-use/HANDOVER.md`](do-not-use/HANDOVER.md).

Prices and customs rules are estimates as of the date shown on the page. The tool advises only; it does not book or pay.
