# Collaboration — Parcel Advisor

> How Immanuel, Collin and Claude Code work together on this project. Based on immi.de's `COLLABORATION.md`, adapted:
> this project is in **English**, because Collin is part of it.

## Roles

| Who | Does what |
|---|---|
| **Claude Code** | Researches prices and rules, builds drafts and the tool, tests in the browser, keeps docs up to date. |
| **Immanuel** | Owns the project, decides, approves drafts and anything that goes live. |
| **Collin** | The user. Says what works and what doesn't, supplies real parcels (sizes, weights, values) to test with. |

## Answer style

- English, plain words. Explain simply first, then detail. End with a 1–3 sentence summary.
- One step per message; critical feedback welcome — say it if something is a bad idea.
- Times in local time (Europe/Paris).

## Way of working

- **Work on your own.** Make sensible assumptions, show them in the draft, and list them in `do-not-use/HANDOVER.md`
  instead of stopping to ask. Ask only when a decision really belongs to Immanuel or Collin.
- **Show, don't describe.** Before any new or changed screen, a draft in the real immi.de look with real data
  (`CONVENTIONS.md` → Drafts). A picture says more than a page of text.
- **Research is part of the job.** Prices, delivery times, insurance and customs rules come from the carriers' own pages
  where possible. Mark every number as official, third-party or estimate, with date and link.
- **Never** log in, book, pay or send anything on a carrier site. If a page asks for a login, stop and say so.
- **Claims about the code** are checked in the code, not taken from the docs.
- **Error loop** (fix → new error → fix): go back to the last working state and start over.
- **Consistency:** same words and order everywhere (for example "billed by size", "Our pick", "prepaid / at the door").

## Handover

At the end of a work block, update `do-not-use/HANDOVER.md`: what is done, what is assumed, what is open.
