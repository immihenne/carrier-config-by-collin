# Conventions — Parcel Advisor

> Design and technical rules. The design rules are immi.de's, so the tool looks like the rest of Immanuel's work.

## Design (immi.de look)

- **Font:** IBM Plex Sans (400–700). Numbers with tabular figures where they line up in columns.
- **Colours:** shadcn "slate" tokens, primary blue `oklch(0.546 0.215 262.881)`. Defined once as CSS variables in
  `src/draft/styles.css`; never hard-code a colour in a component.
- **Cards:** white, 1px border, 12px radius, light shadow. **No coloured left border** on cards.
- **Icons:** Lucide only, **never emojis or text characters as icons**. Every icon sits in a soft tinted square or
  carries a theme colour (`t-blue`, `t-green`, `t-amber`, `t-pink`, …), never plain grey on its own.
- **Status pills:** pale background, darker text, fully round (`pill-green`, `pill-amber`, `pill-red`, `pill-blue`).
- **Expand / collapse:** chevron icon plus "Show …" / "Hide …".
- **Carrier marks:** initials on the carrier's colour, not copied logos.
- **Words:** plain English for a non-expert. Say "billed by size", not "volumetric weight"; "prepaid" and "at the door",
  not DDP / DAP (those go in a small note at most). Money as `€92.21`, dates as `Mon 14 Dec`.
- **Charts:** follow the dataviz rules — one axis, thin marks, hover tooltip, direct labels only where needed.

## Drafts

- The draft is **one self-contained HTML file**, `docs/index.html`: fonts, icons and all researched data inlined,
  works offline, opens by double-click. GitHub Pages serves it from the `docs/` folder on `main` — pushing a rebuilt
  file to `main` updates the live page.
- It runs the **real engine on real researched data**, not lorem ipsum. A yellow "Draft" bar sits on top.
- "Show design notes" reveals blue notes explaining decisions in place (`.ann`, shown with `body.show-ann`).
- Built from `src/draft/*` by `~/.bun/bin/bun scripts/build-draft.ts`. Never edit the built file by hand.

## Data rules (`src/draft/data.js`)

- Every service has: price bands by weight, size limits, delivery days (min–max working days), size divisor (or none),
  default cover and insurance options, customs handling (US), notes and a source link.
- Each number is flagged in the research notes: **official** (carrier page read), **third-party** (copy, not verified)
  or **estimate** (broker / our guess). The UI shows the flag via the service notes.
- `RATES_AS_OF` changes whenever prices are updated. Prices are in € incl. VAT unless the note says otherwise.
- New rule or price → update `data.js` **and** the matching research note in the same step.

## Engine rules (`src/draft/engine.js`)

- Pure functions, no DOM. Input is the form state, output is plain objects the UI renders.
- Padding: 4 cm each side if fragile, else 1.5 cm. Standard boxes only if the total spare space is ≤ 15 cm
  (`MAX_SLACK_CM`); otherwise cut-to-size (€4.50). Empty space costs €0.03 per litre of filling.
- Billable weight = max(real packed weight, L×W×H ÷ divisor) for services that bill by size.
- Score = price share × (1 − w) + days share × w, with w from the price ↔ speed slider; penalties for insurance gaps
  and for a hand-over type the person doesn't want.
- Delivery dates count working days and skip French public holidays.

## Code style

- Plain modern JavaScript, no framework, no build step besides inlining. Small named functions.
- Comments explain *why* (a rule, a source), not *what*.
