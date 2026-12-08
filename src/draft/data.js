// ───────────────────────── Data ─────────────────────────
// Rate tables researched 8 Dec 2026. Details, flags and sources:
//   do-not-use/research-france-domestic.md, do-not-use/research-france-usa.md
// Bands: [[up to kg, € incl. VAT], …]. days: [min, max] working days after hand-over.

const TODAY = new Date("2026-12-08T09:00:00");
const RATES_AS_OF = "8 Dec 2026";
// French public holidays + US federal holidays in the window we show (no deliveries).
const HOLIDAYS = ["2026-12-25", "2027-01-01"];

// Cover helpers
const perKg = (eurPerKg, max = Infinity) => (kg) => Math.min(eurPerKg * Math.max(kg, 1), max);
const flat = (eur) => () => eur;
const COLISSIMO_AD_VALOREM = [{ upTo: 50, price: 3.3 }, { upTo: 200, price: 5.0 }, { upTo: 300, price: 5.9 }, { upTo: 400, price: 6.9 },
  { upTo: 500, price: 7.9 }, { upTo: 600, price: 8.9 }, { upTo: 700, price: 9.9 }, { upTo: 800, price: 10.9 }, { upTo: 900, price: 11.9 }, { upTo: 1000, price: 12.9 }];

// Carrier marks (initials, no logos — brand-like colours only)
const LP = { color: "#ffcd00", ink: "#1f2937", mark: "LP", site: "laposte.fr" };
const CHR = { color: "#0f4c97", mark: "CH", site: "chronopost.fr" };
const MR = { color: "#c8102e", mark: "MR", site: "mondialrelay.fr" };
const RC = { color: "#e5007d", mark: "RC", site: "relaiscolis.com" };
const DPD = { color: "#dc0032", mark: "DPD", site: "packlink.fr" };

/** @type {Array<any>} */
const SERVICES = [
  // ── France → France ──
  { id: "fr-colissimo", lane: "FR", carrier: "La Poste", short: "Colissimo", name: "Colissimo, to the letterbox", ...LP,
    url: "https://www.laposte.fr/colissimo-en-ligne", bands: [[0.25, 5.49], [0.5, 7.59], [0.75, 9.29], [1, 9.59], [2, 11.19], [5, 17.39], [10, 25.29], [15, 31.99], [30, 39.59]],
    limits: { maxKg: 30, maxLength: 100, maxSum: 150 }, days: [2, 3], volDivisor: null,
    cover: { included: perKg(23), extra: COLISSIMO_AD_VALOREM }, dropoff: ["post", "relay", "pickup"],
    dropText: "Post office, La Poste relay, or picked up from your letterbox", deliveryText: "Letterbox or door (signature above 5 kg)", tracking: "Yes, door to door",
    notes: "Official 2026 grid. Prices rise about 4.1 % on 1 Jan 2027." },
  { id: "fr-colissimo-relay", lane: "FR", carrier: "La Poste", short: "Colissimo relay", name: "Colissimo, to a pickup point", ...LP,
    url: "https://www.laposte.fr/colissimo-en-ligne", bands: [[0.25, 4.79], [0.5, 6.89], [0.75, 8.59], [1, 8.89], [2, 10.49], [5, 16.69]],
    limits: { maxKg: 5, maxLength: 100, maxSum: 150 }, days: [2, 3], volDivisor: null,
    cover: { included: perKg(23), extra: COLISSIMO_AD_VALOREM }, dropoff: ["post", "relay", "pickup"],
    dropText: "Post office, La Poste relay, or picked up from your letterbox", deliveryText: "Pickup point chosen by the recipient", tracking: "Yes", notes: "Only up to 5 kg." },
  { id: "fr-shop2shop", lane: "FR", carrier: "Chronopost", short: "Shop2Shop", name: "Shop2Shop, relay to relay", ...CHR,
    url: "https://www.chronopost.fr/fr/particulier/shop2shop", bands: [[1, 4.5], [3, 6.5], [10, 10.5], [20, 17.5]],
    limits: { maxKg: 20, maxLength: 100, maxGirth: 250 }, days: [2, 4], volDivisor: null,
    cover: { included: perKg(23, 690), extra: [] }, dropoff: ["relay"],
    dropText: "Chronopost Pickup relay", deliveryText: "Pickup relay", tracking: "Yes", notes: "No compensation for delays. Size limits from a third-party copy of the terms." },
  { id: "fr-chrono-relais13", lane: "FR", carrier: "Chronopost", short: "Chrono Relais 13", name: "Chrono Relais 13, next day", ...CHR,
    url: "https://www.laposte.fr/tarif-chronopost", bands: [[1, 10.8], [3, 12.72], [10, 17.4], [20, 25.8]],
    limits: { maxKg: 20, maxLength: 150, maxGirth: 300 }, days: [1, 1], volDivisor: null,
    cover: { included: perKg(23, 690), extra: [] }, dropoff: ["post", "relay"],
    dropText: "Post office or Chronopost relay", deliveryText: "Pickup relay, next working day by 13h", tracking: "Yes" },
  { id: "fr-chrono13", lane: "FR", carrier: "Chronopost", short: "Chrono 13", name: "Chrono 13, next day to the door", ...CHR,
    url: "https://www.laposte.fr/tarif-chronopost", bands: [[1, 23.4], [3, 25.2], [10, 28.8], [20, 40.8], [30, 54.0]],
    limits: { maxKg: 30, maxLength: 150, maxGirth: 300 }, days: [1, 1], volDivisor: null,
    cover: { included: perKg(23, 690), extra: [] }, dropoff: ["post", "relay"],
    dropText: "Post office or Chronopost relay", deliveryText: "Door, next working day before 13h", tracking: "Yes, with time slot" },
  { id: "fr-mondialrelay", lane: "FR", carrier: "Mondial Relay", short: "Mondial Relay", name: "Relay point or locker", ...MR,
    url: "https://www.mondialrelay.fr/envoi-de-colis/", bands: [[0.5, 4.15], [1, 5.99], [3, 7.99], [4, 9.99], [10, 15.99], [25, 25.99]],
    limits: { maxKg: 25, maxLength: 120, maxSum: 150 }, days: [3, 5], volDivisor: null,
    cover: { included: flat(25), extra: [] }, dropoff: ["relay"],
    dropText: "Mondial Relay point or locker", deliveryText: "Relay point or locker", tracking: "Yes",
    notes: "Prices from a third-party copy of the 15 Jun 2026 grid (unverified). Default cover only €25 per parcel; extra cover exists but prices aren't published." },
  { id: "fr-relaiscolis", lane: "FR", carrier: "Relais Colis", short: "Relais Colis", name: "Relay to relay", ...RC,
    url: "https://www.relaiscolis.com/", bands: [[0.5, 4.2], [1, 4.5], [2, 6.4], [3, 6.6], [4, 6.95], [5, 9.35], [7, 12.2], [10, 13.75], [15, 19.85], [20, 20.95]],
    limits: { maxKg: 20, maxLength: 130, maxSum: 170 }, days: [3, 6], volDivisor: null,
    cover: { included: perKg(23, 690), extra: [] }, dropoff: ["relay"],
    dropText: "Relais Colis point", deliveryText: "Relais Colis point (held 10 days)", tracking: "Yes",
    notes: "Prices and limits from third-party copies (unverified). Liability not published — we assume the legal default of €23/kg." },
  { id: "fr-dpd-predict", lane: "FR", carrier: "DPD", short: "DPD Predict", name: "Predict, door with 1-hour slot (via Packlink)", ...DPD,
    url: "https://www.packlink.fr/", bands: [[0.5, 9.9], [2, 12.5], [5, 15.4], [10, 20.8], [20, 28.5], [30, 36.0]],
    limits: { maxKg: 30, maxLength: 175, maxGirth: 300 }, days: [1, 2], volDivisor: 5000,
    cover: { included: perKg(23, 690), extra: [{ upTo: 300, price: 4.0 }, { upTo: 1000, price: 9.0 }] }, dropoff: ["relay", "pickup"],
    dropText: "DPD Pickup relay or home pickup", deliveryText: "Door, 1-hour slot announced by SMS", tracking: "Yes, live",
    notes: "Broker price (indicative, moves with the fuel surcharge). Billed by size (L×W×H ÷ 5000) — likely, not confirmed by DPD." },

  // Prêt-à-Envoyer: prepaid box incl. postage (France). Inner size ≈ outer − 1 cm (inner not published).
  { id: "fr-pae-l", lane: "FR", carrier: "La Poste", short: "Prêt-à-Envoyer L", name: "Prepaid box L (postage included)", ...LP,
    url: "https://www.laposte.fr/pp/colissimo-pret-a-envoyer-france-boite-double-usage-de-taille-l-5-kg/p/19430", bands: [[5, 14.99]],
    fixedBox: { id: "pae-l", name: "Prêt-à-Envoyer box L", inner: [28, 20, 14], maxKg: 5 }, limits: { maxKg: 5 }, days: [2, 3], volDivisor: null,
    cover: { included: perKg(23), extra: [] }, dropoff: ["post"],
    dropText: "Buy and post at the post office", deliveryText: "Letterbox, 48 h", tracking: "Yes", notes: "Box and postage in one. Outer 29×21×15 cm." },
  { id: "fr-pae-xl", lane: "FR", carrier: "La Poste", short: "Prêt-à-Envoyer XL", name: "Prepaid box XL (postage included)", ...LP,
    url: "https://www.laposte.fr/tarifs-postaux-colis", bands: [[7, 19.0]],
    fixedBox: { id: "pae-xl", name: "Prêt-à-Envoyer box XL", inner: [37, 24, 18], maxKg: 7 }, limits: { maxKg: 7 }, days: [2, 3], volDivisor: null,
    cover: { included: perKg(23), extra: [] }, dropoff: ["post"],
    dropText: "Buy and post at the post office", deliveryText: "Letterbox, 48 h", tracking: "Yes", notes: "Box and postage in one. Outer 38×25×19.5 cm." },

  // ── France → USA ──
  { id: "us-colissimo", lane: "US", carrier: "La Poste", short: "Colissimo", name: "Colissimo International (online only)", ...LP,
    url: "https://www.laposte.fr/envoyer/comment-envoyer-colis-usa", bands: [[0.5, 35.19], [1, 39.19], [2, 53.99], [5, 78.69], [10, 148.99], [15, 210.79], [20, 256.89]],
    limits: { maxKg: 20, maxLength: 150, maxGirth: 300 }, days: [3, 8], volDivisor: null,
    cover: { included: perKg(23), extra: [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000].map((v) => ({ upTo: v, price: v / 100 })) },
    dropoff: ["post"], dropText: "Label bought online, then post office (not at partner outlets)", deliveryText: "Door, via US partner", tracking: "Yes, door to door",
    customs: { mode: "ddp-only", noGiftExemption: true, feeEvenIfZero: true, ddpFee: (duty) => 1 + 0.43 + 0.025 * duty, dapFee: () => 0 },
    excludeCategories: ["clothing", "toys", "electronics"],
    docsText: "filled in online when you buy the label (CN23 + commercial invoice in English)",
    notes: "Official 2026 grid (2027: 5 kg €82.99). Since 16 Sep 2026 no clothing, toys, children's items, electronics, fashion jewellery or sports goods. La Poste charges US duty even on gifts. Its US page mentions volumetric weight in general terms; the tariff doesn't — check the price at checkout." },
  { id: "us-ups-expedited", lane: "US", carrier: "UPS", short: "UPS Expedited", name: "Worldwide Expedited, from a relay point (via broker)", color: "#5a3a1b", mark: "UPS", site: "tarif-colis.com",
    url: "https://www.tarif-colis.com/international/colis-etats-unis.html", bands: [[2, 48.84], [5, 67.53], [10, 87.56], [20, 152.24], [30, 166.71]],
    limits: { maxKg: 30, maxLength: 270, maxGirth: 400 }, days: [3, 5], volDivisor: 5000,
    cover: { included: flat(100), extra: [{ upTo: 500, price: 6 }, { upTo: 1000, price: 12 }] },
    dropoff: ["relay", "pickup"], dropText: "UPS Access Point or pickup", deliveryText: "Door, signature possible", tracking: "Yes, live",
    customs: { mode: "dap-only", ddpFee: () => 0, dapFee: (duty) => (Math.max(0.035 * duty * CUSTOMS.eurUsd, 14) + CUSTOMS.informalEntryUsd) / CUSTOMS.eurUsd },
    docsText: "commercial invoice printed with the label (3 copies)",
    notes: "Broker price of 8 Dec 2026 (indicative, fuel included). Billed by size (L×W×H ÷ 5000). Recipient pays duty plus UPS fee (3.5 %, at least $14) before delivery. Cover and insurance prices: estimate." },
  { id: "us-chrono-express", lane: "US", carrier: "Chronopost", short: "Chrono Express", name: "Chrono Express International", ...CHR,
    url: "https://www.laposte.fr/anim-b/solutions-envoi-courrier-colis-usa", bands: [[1, 47], [10, 120], [20, 264], [30, 433]],
    limits: { maxKg: 30, maxLength: 150, maxGirth: 300 }, days: [2, 5], volDivisor: 5000,
    cover: { included: perKg(23, 690), extra: [] },
    dropoff: ["post", "relay"], dropText: "Post office or Chronopost relay", deliveryText: "Door, against signature", tracking: "Yes",
    customs: { mode: "dap-only", ddpFee: () => 0, dapFee: () => (17.5 + CUSTOMS.informalEntryUsd) / CUSTOMS.eurUsd },
    docsText: "commercial invoice with the label",
    notes: "Prices from a third-party copy (excl. VAT, no 2–5 kg band published — we use the 10 kg band). Billed by size. Recipient pays duty and a clearance fee (estimated $17.50)." },
  { id: "us-packlink", lane: "US", carrier: "Packlink", short: "Packlink express", name: "Express courier via broker (DHL / FedEx / UPS)", color: "#0b8a7a", mark: "PL", site: "packlink.fr",
    url: "https://www.packlink.com/fr-FR/envoi-de-colis-aux-etats-unis/", bands: [[1, 55.81], [5, 94.64], [10, 144.03], [20, 251.68]],
    limits: { maxKg: 30, maxLength: 175, maxGirth: 400 }, days: [2, 4], volDivisor: 5000,
    cover: { included: flat(50), extra: [{ upTo: 300, price: 7 }, { upTo: 1000, price: 15 }] },
    dropoff: ["relay", "pickup"], dropText: "Relay point or pickup, depending on the courier", deliveryText: "Door", tracking: "Yes",
    customs: { mode: "dap-only", ddpFee: () => 0, dapFee: (duty) => (Math.max(0.025 * duty * CUSTOMS.eurUsd, 17.5) + CUSTOMS.informalEntryUsd) / CUSTOMS.eurUsd },
    docsText: "commercial invoice with the label",
    notes: "Packlink's published indicative US prices (undated). Billed by size. Recipient pays duty plus the courier's fee. Cover and insurance: estimate." },
];

// Plain cartons (no postage). Typical retail sizes; prices estimated (La Poste shop, DIY stores, Raja).
const BOXES = [
  { id: "c-book", name: "Book wrap (cardboard)", brand: "standard", inner: [31, 22, 8], cost: 1.0, where: "post office shop or online, about €1" },
  { id: "c-s", name: "Carton S", brand: "standard", inner: [25, 20, 15], cost: 1.2, where: "post office shop, DIY store or online, about €1.20" },
  { id: "c-m", name: "Carton M", brand: "standard", inner: [31, 22, 20], cost: 1.6, where: "post office shop, DIY store or online, about €1.60" },
  { id: "c-l", name: "Carton L", brand: "standard", inner: [40, 30, 30], cost: 2.5, where: "post office shop, DIY store or online, about €2.50" },
  { id: "c-xl", name: "Carton XL, double wall", brand: "standard", inner: [50, 40, 40], cost: 3.9, where: "DIY store or online, about €3.90" },
  { id: "c-cube", name: "Cube carton, double wall", brand: "standard", inner: [45, 45, 45], cost: 4.2, where: "DIY store or online, about €4.20" },
  { id: "c-long", name: "Long carton", brand: "standard", inner: [60, 30, 25], cost: 3.5, where: "DIY store or online, about €3.50" },
];
const CUSTOM_BOX_COST = 4.5;
const MAX_SLACK_CM = 15; // a standard carton counts as "fitting" with at most 15 cm spare in total
const FILL_EUR_PER_L = 0.03; // void fill (paper, air cushions) per litre of empty space

// US duty by kind of goods, for goods MADE IN THE EU (duty follows the country of manufacture).
// Since 24 Jul 2026: Section 301 tariff on EU goods = the higher of 10 % or the normal (MFN) rate. Details: research-france-usa.md
const CATEGORIES = {
  ceramic: { label: "Ceramic kitchenware / tableware", hs: "6912.00.48", hsText: "ceramic household kitchenware, food contact — MFN 9.8 %", usDutyRate: 0.10, dutyText: "the minimum rate on EU goods since 24 Jul 2026" },
  books: { label: "Books and printed matter", hs: "4901.99", hsText: "printed books — MFN 0 %", usDutyRate: 0.10, dutyText: "minimum rate on EU goods — to verify for books" },
  clothing: { label: "Clothing and textiles", hs: "61xx / 62xx", hsText: "garments — MFN 10–32 % depending on fabric", usDutyRate: 0.16, dutyText: "typical rate, varies 10–32 %", laPosteBlocked: true },
  toys: { label: "Toys and children's items", hs: "9503", hsText: "toys — MFN 0 %", usDutyRate: 0.10, dutyText: "the minimum rate on EU goods since 24 Jul 2026", laPosteBlocked: true },
  electronics: { label: "Electronics", hs: "85xx", hsText: "electronic devices", usDutyRate: 0.10, dutyText: "the minimum rate on EU goods since 24 Jul 2026", laPosteBlocked: true },
  other: { label: "Other goods", hs: "look up", hsText: "describe the item precisely", usDutyRate: 0.10, dutyText: "the minimum rate on EU goods since 24 Jul 2026" },
};
const CUSTOMS = {
  eurUsd: 1.16, // assumption for Dec 2026 — check the day's rate
  giftExemptUsd: 100,
  informalEntryUsd: 2.77, // CBP fee from 1 Oct 2026, couriers pass it on
  caveat: "Duty depends on where the item was made, not where you send it from. We assume made in the EU. A tajine made in Morocco may enter duty-free under the US–Morocco trade agreement — not verified. US tariffs changed four times in 2026 and a 15 % rate on EU goods is proposed for 2027.",
};

const SCENARIOS = [
  { id: "tajine-us-gift", label: "Tajine to Atlanta, as a gift", icon: "gift", color: "t-pink", state: {
    item: { name: "Tajine (ceramic, base + lid)", category: "ceramic", valueEur: 65, fragile: true, weightKg: 3.2, weightLocked: true },
    packs: [
      { id: "a", label: "Lid on the base", dims: [31, 31, 26], shape: "tajine", note: "As it is used: the cone lid sits on the plate." },
      { id: "b", label: "Lid off, side by side", dims: [30, 31, 31], shape: "tajine-split", note: "Plate on its edge, lid on its side next to it — longer, but narrower?" },
    ],
    ownBox: { on: false, dims: [45, 45, 40] },
    dest: "US", fromPlace: "59000 Lille", toPlace: "30303 Atlanta, GA", recipient: "private",
    purpose: "gift", dutiesPaidBy: "sender", priority: 30, fullCover: true, dropoff: "any" } },
  { id: "tajine-us-sale", label: "Tajine to Atlanta, sold", icon: "shopping-bag", color: "t-blue", state: {
    item: { name: "Tajine (ceramic, base + lid)", category: "ceramic", valueEur: 140, fragile: true, weightKg: 3.2, weightLocked: true },
    packs: [
      { id: "a", label: "Lid on the base", dims: [31, 31, 26], shape: "tajine" },
      { id: "b", label: "Lid off, side by side", dims: [30, 31, 31], shape: "tajine-split" },
    ],
    ownBox: { on: false, dims: [45, 45, 40] },
    dest: "US", fromPlace: "59000 Lille", toPlace: "30303 Atlanta, GA", recipient: "private",
    purpose: "sale", dutiesPaidBy: "sender", priority: 30, fullCover: true, dropoff: "any" } },
  { id: "tajine-fr", label: "Tajine to Lyon", icon: "map-pin", color: "t-teal", state: {
    item: { name: "Tajine (ceramic, base + lid)", category: "ceramic", valueEur: 65, fragile: true, weightKg: 3.2, weightLocked: true },
    packs: [
      { id: "a", label: "Lid on the base", dims: [31, 31, 26], shape: "tajine" },
      { id: "b", label: "Lid off, side by side", dims: [30, 31, 31], shape: "tajine-split" },
    ],
    ownBox: { on: false, dims: [45, 45, 40] },
    dest: "FR", fromPlace: "59000 Lille", toPlace: "69002 Lyon", recipient: "private",
    purpose: "gift", dutiesPaidBy: "sender", priority: 30, fullCover: true, dropoff: "any" } },
  { id: "book-fr", label: "Book to Paris", icon: "book-open", color: "t-indigo", state: {
    item: { name: "Hardback book", category: "books", valueEur: 25, fragile: false, weightKg: 0.8, weightLocked: false },
    packs: [{ id: "a", label: "Flat", dims: [24, 17, 3], shape: "block" }],
    ownBox: { on: false, dims: [30, 22, 6] },
    dest: "FR", fromPlace: "59000 Lille", toPlace: "75011 Paris", recipient: "private",
    purpose: "gift", dutiesPaidBy: "sender", priority: 20, fullCover: false, dropoff: "any" } },
];

const SOURCES = [
  ["La Poste — Colissimo prices 2026", "https://www.laposte.fr/tarif-colissimo"],
  ["La Poste — Chronopost prices 2026", "https://www.laposte.fr/tarif-chronopost"],
  ["La Poste — Prêt-à-Envoyer boxes", "https://www.laposte.fr/tarifs-postaux-colis"],
  ["Mondial Relay grid (third-party copy, 15 Jun 2026)", "https://logistique-ecommerce.com/guides/tarif-mondial-relay/"],
  ["Relais Colis grid (third-party copy)", "https://tarifs-postaux.org/relais-colis-tarif"],
  ["Packlink — DPD indicative prices", "https://www.packlink.com/fr-FR/transporteurs/dpd/"],
  ["La Poste — sending to the USA (rules, sizes)", "https://www.laposte.fr/envoyer/comment-envoyer-colis-usa"],
  ["La Poste help — new US rules (gifts taxed, products suspended since 16 Sep 2026)", "https://aide.laposte.fr/contenu/quelle-est-la-nouvelle-reglementation-pour-les-envois-vers-les-etats-unis"],
  ["La Poste — international prices 2026 and 2027 (zone C)", "https://www.laposte.fr/tarifs-postaux-etranger"],
  ["La Poste help — how US duties are calculated", "https://aide.laposte.fr/kb/guide/fr/comment-sont-calcules-les-droits-de-douane-pour-les-etats-unis-h0BhcW8RIW"],
  ["tarif-colis.com — UPS Expedited France → USA (8 Dec 2026)", "https://www.tarif-colis.com/international/colis-etats-unis.html"],
  ["Packlink — indicative prices to the USA", "https://www.packlink.com/fr-FR/envoi-de-colis-aux-etats-unis/"],
  ["Federal Register 2026-12669 — de minimis suspended, $100 gift exemption kept", "https://www.govinfo.gov/content/pkg/FR-2026-06-24/html/2026-12669.htm"],
  ["EY — Section 301 tariffs on 60 partners as Section 122 expires (24 Jul 2026)", "https://taxnews.ey.com/news/2026-1603-ustr-takes-final-action-imposing-tariffs-on-60-trading-partners-as-section-122-tariffs-expire"],
  ["USITC — US tariff schedule, heading 6912", "https://hts.usitc.gov/reststop/search?keyword=6912"],
];
