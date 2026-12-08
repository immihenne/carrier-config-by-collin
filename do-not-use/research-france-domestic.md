# Research — parcels within France (as of 8 Dec 2026)

> Source of the domestic rate tables in `src/draft/data.js`. Researched 8 Dec 2026 by a research helper; La Poste
> numbers read directly on laposte.fr, everything else second-hand and flagged. Check again before 1 Jan 2027.

**Flags:** **[OFF]** official page read directly · **[3P]** third-party copy, not verified with the carrier ·
**[IND]** broker's indicative price · **n/s** not sold at that weight · **?** not found.

**2027 warning:** La Poste announced (press release 27 Jul 2026) Colissimo prices for private senders **+4.1 % on
average on 1 Jan 2027**; the 2027 grid by weight was not published yet.
[CP La Poste](https://www.caissedesdepots.fr/sites/ms-cdc-fr/files/2026-07/CP_La_Poste_tarifs_au_010127.pdf)

## 1. Prices (€ incl. VAT, metropolitan France)

| Service | 250 g | 500 g | 750 g | 1 kg | 2 kg | 5 kg | 10 kg | 15 kg | 20 kg | 30 kg | Flag |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Colissimo home (letterbox) | 5.49 | 7.59 | 9.29 | 9.59 | 11.19 | 17.39 | 25.29 | 31.99 | 39.59 | 39.59 | OFF |
| Colissimo pickup point | 4.79 | 6.89 | 8.59 | 8.89 | 10.49 | 16.69 | n/s | n/s | n/s | n/s | OFF |
| Mondial Relay relay / locker | 4.15 | 4.15 | 5.99 | 5.99 | 7.99 | 15.99 | 15.99 | 25.99 | 25.99 | n/s (max 25 kg) | 3P |
| Mondial Relay home | 4.99 | 7.49 | 9.49 | 9.49 | 10.99 | 16.39 | 24.99 | 31.49 | 42.99 | n/s | 3P |
| Chronopost Shop2Shop (relay → relay) | 4.50 | 4.50 | 4.50 | 4.50 | 6.50 | 10.50 | 10.50 | 17.50 | 17.50 | n/s | OFF |
| Chrono Relais 13 | 10.80 | 10.80 | 10.80 | 10.80 | 12.72 | 17.40 | 17.40 | 25.80 | 25.80 | n/s | OFF |
| Chrono 13 (home, next day 13h) | 23.40 | 23.40 | 23.40 | 23.40 | 25.20 | 28.80 | 28.80 | 40.80 | 40.80 | 54.00 | OFF |
| Chrono 10 (home, next day 10h) | 28.80 | 28.80 | 28.80 | 28.80 | 30.60 | 35.40 | 35.40 | 48.60 | 48.60 | 61.20 | OFF |
| Relais Colis (relay only) | 4.20 | 4.20 | 4.50 | 4.50 | 6.40 | 9.35 | 13.75 | 19.85 | 20.95 | n/s | 3P |
| DPD Relais (via Packlink) | 6.20 | 6.20 | 8.50 | 8.50 | 8.50 | 11.20 | 15.90 | 22.50 | 22.50 | 29.90 | IND |
| DPD Predict home (via Packlink) | 9.90 | 9.90 | 12.50 | 12.50 | 12.50 | 15.40 | 20.80 | 28.50 | 28.50 | 36.00 | IND |
| UPS (via Packlink, all services) | ? | ? | ? | ~10–12 | ? | ~15–20 | ~20–25 | ? | ~30–40 | ~40–50 | IND |

How the bands map:
- **Colissimo:** the 30 kg band also covers 20 kg (grid jumps 15 → 30 kg).
- **Chronopost:** bands 0–1, 1–3, 3–10, 10–20, 20–30 kg.
- **Relais Colis:** ≤500 g, 1, 2, 3 (6.60), 4 (6.95), 5, 7 (12.20), 10, 15, 20 kg.
- **DPD:** 0.5, 2, 5, 10, 20, 30 kg (no 1 kg band).
- **Mondial Relay:** 250 g, 500 g, 1, 2, 3, 4, 5, 7, 10, 15, 25 kg. Relay at 3/4/7 kg: 7.99 / 9.99 / 15.99. Home at 3/4/7 kg: 16.39 / 16.39 / 24.99.

Sources: [laposte.fr/tarif-colissimo](https://www.laposte.fr/tarif-colissimo) ·
[Colissimo en ligne](https://www.laposte.fr/colissimo-en-ligne/tarifs) ·
[laposte.fr/tarif-chronopost](https://www.laposte.fr/tarif-chronopost) ·
Mondial Relay via [logistique-ecommerce.com](https://logistique-ecommerce.com/guides/tarif-mondial-relay/) (grid valid since 15 Jun 2026, matches
[ShippyPro](https://www.shippypro.com/blog/fr/envoyer-un-colis-prix-et-tarifs-2026-des-transporteurs-en-france); **conflict:** another copy gives relay 9.49 / 11.49 / 13.49 at 10 / 15 / 20 kg) ·
Relais Colis via [tarifs-postaux.org](https://tarifs-postaux.org/relais-colis-tarif) (**conflict:** another copy 6.25 € at 2 kg) ·
[Packlink DPD](https://www.packlink.com/fr-FR/transporteurs/dpd/), [Packlink UPS](https://www.packlink.com/fr-FR/transporteurs/ups/) (indicative, move with fuel surcharge).

Online vs counter: identical for Colissimo in 2026; Chronopost has one grid for all channels.

## 2. Service conditions

| Service | Max weight | Max size | Volumetric weight | Delivery | Liability included | Optional insurance | Hand-over → delivery |
|---|---|---|---|---|---|---|---|
| Colissimo | 30 kg (pickup grid to 5 kg) | L+l+h ≤ 150 cm, length ≤ 100 cm (help page says L+2h+2w ≤ 150) | none for private senders; “non standard” surcharge 6.00 € | ~J+2 | 23 €/kg | R1 50 € = 3.30 €, R2 200 € = 5.00 €; ad valorem 201–1,000 €: 5.90 € (to 300 €) +1 € per 100 € up to 12.90 € (1,000 €), proof of value needed, delivered against signature | post office, relay, home pickup → letterbox (signature above 5 kg) |
| Mondial Relay | 25 kg | sum ≤ 150 cm, longest ≤ 120 cm; locker ≤ 64×38×41 | ? | 3–5 working days | 25 € per parcel [3P] | up to 500 €, premiums not found | relay / locker → relay, locker or home |
| Shop2Shop | 20 kg | length ≤ 100 cm, L+2h+2w ≤ 250 cm [3P] | ? | 2–4 working days | 23 €/kg, max 690 € [3P] | ? | Pickup relay → Pickup relay |
| Chronopost 10/13/Relais 13 | 30 kg home, 20 kg relay | L+2h+2w ≤ 300 cm, length ≤ 150 cm | not stated | J+1 | 23 €/kg, max 690 € | ad valorem exists, price not found | post office / relay → home or relay |
| Relais Colis | 20 kg | L+l+h ≤ 170, longest ≤ 130 [3P] | ? | unspecified | not found | ? | relay → relay |
| DPD Relais / Predict | 30 kg (20 relay) | ? | ? | 24–48 h | ? | up to 1,000 € via Packlink | relay / locker → relay or home slot |
| UPS Standard / Express Saver | 70 kg (Access Point 20 kg) | length ≤ 270, length+girth ≤ 419 | probably ÷5000 (not verified) | J+1–2 | ? | price ? | Access Point / pickup → home |

## 3. Colissimo Prêt-à-Envoyer (prepaid box incl. postage), 2026

| Product | Max weight | Outer size (mm) | France | EU | Outre-mer | Rest of world |
|---|---|---|---|---|---|---|
| Soft pouch 1 kg | 1 kg | 280×210 flat | 10.99 | – | – | – |
| Box M | 3 kg | 230×130×120 | 10.49 | 22.49 | – | – |
| Box L | 5 kg | 290×210×150 | 14.99 | 29.39 | – | 58.49 |
| Box XL | 7 kg | 380×250×195 (or 400×275×195) | 19.00 | – | 64.09 | 80.99 (USA: suspended) |

Inner dimensions not published. No XS/S in 2026. Cover 23 €/kg. Sources:
[tarifs-postaux-colis](https://www.laposte.fr/tarifs-postaux-colis), [box L](https://www.laposte.fr/pp/colissimo-pret-a-envoyer-france-boite-double-usage-de-taille-l-5-kg/p/19430),
[box XL Monde](https://www.laposte.fr/pp/colissimo-pret-a-envoyer-monde-boite-de-taille-xl-7-kg/p/18744).

## 4. Consequences for the advisor

1. Up to 1 kg: Shop2Shop and Mondial Relay beat Colissimo. 2–10 kg: Relais Colis and Shop2Shop cheapest (if grids are
   right). Over 20 kg: only Colissimo (39.59 € flat to 30 kg), Chrono, DPD, UPS.
2. No volumetric weight for consumer offers (Colissimo, Mondial Relay, Relais Colis, Shop2Shop) — size caps do the job.
3. Not found: Colissimo signature price, Mondial Relay insurance premiums, Chronopost ad valorem price, Relais Colis
   liability/limits from an official source, inner sizes of Prêt-à-Envoyer boxes.
4. Mondial Relay changes prices mid-year — treat as volatile.
