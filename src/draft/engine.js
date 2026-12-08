// ───────────────────────── Engine ─────────────────────────
// Pure functions: state in → recommendation out. No DOM here.
// Data (SERVICES, BOXES, CUSTOMS, CATEGORIES, TODAY) comes from data.js.

const round2 = (n) => Math.round(n * 100) / 100;
const sum = (a) => a.reduce((x, y) => x + y, 0);
const sorted3 = (d) => [...d].sort((a, b) => b - a);

/** Padding per side in cm: fragile items get two layers of bubble wrap plus void fill. */
function paddingCm(item) { return item.fragile ? 4 : 1.5; }

/** Inner box size needed for an item envelope (cm), sorted longest first. */
function neededInner(dims, item) {
  const p = paddingCm(item);
  return sorted3(dims.map((d) => Math.ceil(d + 2 * p)));
}

/** Does an item (sorted dims) fit into a box (any orientation)? */
function fits(needSorted, inner) {
  const b = sorted3(inner);
  return needSorted.every((d, i) => d <= b[i]);
}

/** Outer dimensions: corrugated wall ≈ 0.5 cm each side. */
function outerOf(inner) { return inner.map((d) => d + 1); }

/** Packaging weight (kg): carton by surface area (double wall when fragile) + void fill. */
function packagingKg(outer, item) {
  const [l, w, h] = outer;
  const area = 2 * (l * w + l * h + w * h);
  const carton = area * (item.fragile ? 0.00009 : 0.00006);
  const fill = item.fragile ? 0.25 : 0.08;
  return round2(carton + fill);
}

/** Box candidates for one way of packing: standard boxes that fit + a cut-to-size box. */
function boxCandidates(pack, item, ownBox) {
  const need = neededInner(pack.dims, item);
  if (ownBox?.on) {
    return fits(need, ownBox.dims) ? [{ id: "own", name: "Your own box", brand: "own", inner: sorted3(ownBox.dims), cost: 0, needed: need,
      slack: sum(sorted3(ownBox.dims)) - sum(need), where: "the box you already have" }] : [];
  }
  const list = [];
  // Standard cartons only if they fit snugly (at most 15 cm spare in total): loose boxes need more filling,
  // let the item move and — with couriers — cost more because they bill by size.
  for (const b of BOXES) {
    const slack = sum(sorted3(b.inner)) - sum(need);
    if (fits(need, b.inner) && slack <= MAX_SLACK_CM) list.push({ ...b, needed: need, slack });
  }
  list.push({ id: "custom", name: "Cut-to-size box", brand: "Any carton", inner: need, cost: CUSTOM_BOX_COST, needed: need, slack: 0,
    note: "Cut down a bigger carton, or order this size online" });
  return list;
}

/** Billable weight for a service: max(actual, volumetric) when the carrier uses volumetric weight. */
function billable(service, grossKg, outer) {
  const vol = service.volDivisor ? (outer[0] * outer[1] * outer[2]) / service.volDivisor : 0;
  const step = service.roundTo ?? 0.001;
  const raw = Math.max(grossKg, vol);
  return { actualKg: grossKg, volKg: round2(vol), billKg: Math.ceil(raw / step - 1e-9) * step, byVolume: vol > grossKg };
}

/** Does the parcel satisfy a service's size and weight limits? Returns reason string or null. */
function limitProblem(service, outer, grossKg) {
  const [L, W, H] = sorted3(outer);
  const lim = service.limits ?? {};
  if (lim.maxKg && grossKg > lim.maxKg) return `Over ${lim.maxKg} kg limit`;
  if (lim.maxLength && L > lim.maxLength) return `Longest side over ${lim.maxLength} cm`;
  if (lim.maxSum && L + W + H > lim.maxSum) return `L+W+H over ${lim.maxSum} cm`;
  if (lim.maxGirth && L + 2 * (W + H) > lim.maxGirth) return `Length + girth over ${lim.maxGirth} cm`;
  return null;
}

/** Price from weight bands [[upToKg, €], …]; null when heavier than the last band. */
function bandPrice(bands, kg) {
  for (const [upTo, price] of bands) if (kg <= upTo + 1e-9) return { price, bandKg: upTo };
  return null;
}

/** Insurance: what is covered by default and what full cover would cost. */
function insurance(service, valueEur, grossKg, wantFull) {
  const included = Math.min(service.cover.included(grossKg), valueEur);
  const includedMax = service.cover.included(grossKg);
  if (!wantFull || valueEur <= includedMax) return { coveredEur: wantFull ? valueEur : included, includedMax, extraEur: 0, full: valueEur <= includedMax };
  const tier = (service.cover.extra ?? []).find((t) => valueEur <= t.upTo);
  if (!tier) {
    const top = (service.cover.extra ?? []).at(-1);
    return top ? { coveredEur: top.upTo, includedMax, extraEur: top.price, full: false, capped: true }
               : { coveredEur: includedMax, includedMax, extraEur: 0, full: false, capped: true };
  }
  return { coveredEur: valueEur, includedMax, extraEur: tier.price, full: true };
}

/** US duties & fees for one service. All money in €. */
function usDuties(state, service) {
  const { item } = state;
  const cat = CATEGORIES[item.category];
  const valueUsd = item.valueEur * CUSTOMS.eurUsd;
  const giftRule = state.purpose === "gift" && state.recipient === "private" && valueUsd <= CUSTOMS.giftExemptUsd;
  const giftExempt = giftRule && !service.customs.noGiftExemption;
  const rate = giftExempt ? 0 : cat.usDutyRate;
  const dutyEur = round2(item.valueEur * rate);
  // Who pays: some services only allow the sender to prepay (La Poste since the 2025 rules change).
  const senderPays = service.customs.mode === "ddp-only" || (state.dutiesPaidBy === "sender" && service.customs.mode !== "dap-only");
  const feeEur = dutyEur === 0 && !service.customs.feeEvenIfZero ? 0
    : round2(senderPays ? service.customs.ddpFee(dutyEur, item.valueEur) : service.customs.dapFee(dutyEur, item.valueEur));
  return { valueUsd: round2(valueUsd), rate, giftExempt, giftRule, dutyEur, feeEur, senderPays,
    forced: service.customs.mode === "ddp-only" && state.dutiesPaidBy !== "sender" ? "This service requires the sender to prepay duties" : null };
}

/** Adds n business days (Mon–Fri, skipping listed holidays) to a date. */
function addBusinessDays(date, n) {
  const d = new Date(date);
  let left = n;
  while (left > 0) {
    d.setDate(d.getDate() + 1);
    const iso = d.toISOString().slice(0, 10);
    if (d.getDay() !== 0 && d.getDay() !== 6 && !HOLIDAYS.includes(iso)) left--;
  }
  return d;
}
function shipDate() { return addBusinessDays(TODAY, 1); }

/** Evaluate one service: try every way of packing × every box, keep the cheapest valid combination. */
function evaluateService(state, service) {
  const { item } = state;
  if (service.excludeCategories?.includes(item.category))
    return { service, ok: false, problem: `Doesn't take ${CATEGORIES[item.category].label.toLowerCase()} to the US right now`, combos: [] };
  const combos = [];
  for (const pack of state.packs) {
    const boxes = service.fixedBox
      ? (fits(neededInner(pack.dims, item), service.fixedBox.inner)
          ? [{ ...service.fixedBox, needed: neededInner(pack.dims, item), cost: 0, included: true }] : [])
      : boxCandidates(pack, item, state.ownBox);
    for (const box of boxes) {
      const outer = outerOf(box.inner);
      const grossKg = round2(item.weightKg + packagingKg(outer, item));
      const w = billable(service, grossKg, outer);
      const problem = limitProblem(service, outer, grossKg) ?? (service.fixedBox && grossKg > service.fixedBox.maxKg ? `Over ${service.fixedBox.maxKg} kg for this box` : null);
      const bp = problem ? null : bandPrice(service.bands, w.billKg);
      // Void fill: the emptier the box, the more filling to buy (≈ €0.03 per litre of empty space).
      const voidL = Math.max(0, (outer[0] * outer[1] * outer[2] - pack.dims[0] * pack.dims[1] * pack.dims[2]) / 1000);
      const fillCost = box.included ? 0 : round2(voidL * FILL_EUR_PER_L);
      combos.push({ pack, box, outer, grossKg, ...w, problem: problem ?? (bp ? null : "Too heavy for this service"),
        carriage: bp?.price ?? null, bandKg: bp?.bandKg ?? null, boxCost: round2((box.cost ?? 0) + fillCost), fillCost });
    }
  }
  const valid = combos.filter((c) => !c.problem);
  if (!valid.length) {
    const c = combos[0];
    return { service, ok: false, problem: c?.problem ?? (state.ownBox?.on ? "Doesn't fit in your box with padding" : "Item does not fit"), combos };
  }
  valid.sort((a, b) => a.carriage + a.boxCost - (b.carriage + b.boxCost) || a.billKg - b.billKg);
  const best = valid[0];
  const ins = insurance(service, item.valueEur, best.grossKg, state.fullCover);
  const duties = state.dest === "US" ? usDuties(state, service) : null;
  const senderEur = round2(best.carriage + best.boxCost + ins.extraEur + (duties?.senderPays ? duties.dutyEur + duties.feeEur : 0)
    + (service.surcharge?.(best) ?? 0));
  const recipientEur = duties && !duties.senderPays ? round2(duties.dutyEur + duties.feeEur) : 0;
  const start = shipDate();
  const from = addBusinessDays(start, service.days[0]);
  const to = addBusinessDays(start, service.days[1]);
  return { service, ok: true, best, combos, ins, duties, senderEur, recipientEur, totalEur: round2(senderEur + recipientEur),
    daysAvg: (service.days[0] + service.days[1]) / 2, from, to,
    dropOk: state.dropoff === "any" || service.dropoff.includes(state.dropoff) };
}

/** The whole recommendation. */
function recommend(state) {
  const results = SERVICES.filter((s) => s.lane === state.dest).map((s) => evaluateService(state, s));
  const ok = results.filter((r) => r.ok);
  if (!ok.length) return { results, ok, pick: null };
  const minC = Math.min(...ok.map((r) => r.totalEur)), maxC = Math.max(...ok.map((r) => r.totalEur));
  const minD = Math.min(...ok.map((r) => r.daysAvg)), maxD = Math.max(...ok.map((r) => r.daysAvg));
  const w = state.priority / 100;
  for (const r of ok) {
    const c = maxC === minC ? 0 : (r.totalEur - minC) / (maxC - minC);
    const d = maxD === minD ? 0 : (r.daysAvg - minD) / (maxD - minD);
    // Insurance gap counts against a service when the user wants full cover.
    const gap = state.fullCover && !r.ins.full ? 0.35 : 0;
    r.score = (1 - w) * c + w * d + gap + (r.dropOk ? 0 : 0.5);
  }
  const byCost = [...ok].sort((a, b) => a.totalEur - b.totalEur);
  const byDays = [...ok].sort((a, b) => a.service.days[1] - b.service.days[1] || a.daysAvg - b.daysAvg || a.totalEur - b.totalEur);
  const byScore = [...ok].sort((a, b) => a.score - b.score || a.totalEur - b.totalEur);
  const cheapest = byCost[0], fastest = byDays[0], pick = byScore[0];
  const tips = buildTips(state, pick, ok, cheapest, fastest);
  return { results, ok, pick, cheapest, fastest, tips, ordered: [...byScore, ...results.filter((r) => !r.ok)] };
}

// ───────────────────────── Tips: ways to save ─────────────────────────
function buildTips(state, pick, ok, cheapest, fastest) {
  const tips = [];
  const s = pick.service;

  // 1. Way of packing: compare each packing option for the picked service (and for the best size-billed courier).
  if (state.packs.length > 1) {
    const needL = (p) => { const n = neededInner(p.dims, state.item); return (n[0] * n[1] * n[2]) / 1000; };
    const bestFor = (r, p) => r.combos.filter((c) => c.pack.id === p.id && !c.problem).sort((a, b) => a.carriage + a.boxCost - (b.carriage + b.boxCost))[0];
    const packsBySize = [...state.packs].sort((a, b) => needL(a) - needL(b));
    const small = packsBySize[0], big = packsBySize.at(-1);
    const courier = ok.filter((r) => r.service.volDivisor).sort((a, b) => a.totalEur - b.totalEur)[0];
    const diffFor = (r) => { const a = bestFor(r, small), b = bestFor(r, big); return a && b ? round2(b.carriage + b.boxCost - (a.carriage + a.boxCost)) : 0; };
    const dPick = diffFor(pick), dCourier = courier ? diffFor(courier) : 0;
    tips.push({ icon: "box", color: dPick > 1 ? "t-green" : "t-slate", save: dPick > 1 ? dPick : 0,
      title: `“${small.label}” packs smaller: ${needL(small).toFixed(0)} L vs ${needL(big).toFixed(0)} L`,
      text: (dPick > 1 ? `Saves €${dPick.toFixed(2)} with ${s.short}.` : `With ${s.short} the price is about the same — it charges by real weight — but a smaller box needs less filling and lets the item move less.`)
        + (courier && courier !== pick && dCourier > 1 ? ` With ${courier.service.short} (billed by size) it saves €${dCourier.toFixed(2)}.` : "") });
  }

  // 2. Size-billed couriers: show what the box size costs.
  const volCouriers = ok.filter((r) => r.best.byVolume);
  if (volCouriers.length && !pick.best.byVolume) {
    const r = volCouriers.sort((a, b) => a.totalEur - b.totalEur)[0];
    tips.push({ icon: "ruler", color: "t-amber", title: `${volCouriers.length === 1 ? r.service.short + " bills" : "Couriers bill"} this parcel by size, not weight`, save: 0,
      text: `Even the tightest box (${fmtDims(r.best.outer)}) counts as ${r.best.volKg.toFixed(1)} kg — the real weight is ${r.best.grossKg.toFixed(1)} kg. That's why ${s.short} is so much cheaper for bulky, light items.` });
  } else if (volCouriers.length && pick.best.byVolume) {
    tips.push({ icon: "ruler", color: "t-amber", title: `${s.short} bills this parcel by size`, save: 0,
      text: `${fmtDims(pick.best.outer)} counts as ${pick.best.volKg.toFixed(1)} kg (real: ${pick.best.grossKg.toFixed(1)} kg). Every centimetre of padding costs money here — keep it tight.` });
  }

  // 3. Weight just above a price step (only if weight may change).
  if (!state.item.weightLocked && !pick.best.byVolume) {
    const bands = s.bands.map((b) => b[0]).filter((k) => k < pick.best.billKg);
    const lower = bands.at(-1);
    if (lower && pick.best.grossKg - lower <= 0.6) {
      const lowerPrice = bandPrice(s.bands, lower).price;
      const save = round2(pick.best.carriage - lowerPrice);
      if (save > 0.5) tips.push({ icon: "scale", color: "t-blue", title: `Only ${((pick.best.grossKg - lower) * 1000).toFixed(0)} g over the ${lower} kg step`, save,
        text: `Use paper void fill instead of foam, or a single-wall box, to get under ${lower} kg with ${s.short}.` });
    }
  }

  // 4. Faster: is it worth it?
  if (fastest && fastest !== pick) {
    const extra = round2(fastest.totalEur - pick.totalEur);
    const days = Math.round((pick.daysAvg - fastest.daysAvg) * 10) / 10;
    if (days > 0) tips.push({ icon: "timer", color: "t-violet", title: `Fastest option: ${days} day${days === 1 ? "" : "s"} sooner for €${extra.toFixed(2)} more`, save: 0,
      text: `${fastest.service.carrier} — ${fastest.service.name}: about €${(extra / days).toFixed(0)} for each day saved.` });
  }

  // 5. Insurance gap.
  if (!state.fullCover && state.item.valueEur > pick.ins.includedMax) {
    const full = insurance(s, state.item.valueEur, pick.best.grossKg, true);
    tips.push({ icon: "shield-alert", color: "t-amber", title: `Only €${pick.ins.includedMax.toFixed(0)} covered by default`, save: 0,
      text: full.full ? `Cover the full €${state.item.valueEur} for €${full.extraEur.toFixed(2)} extra with ${s.short} — worth it for ceramic.` : `${s.short} can't insure the full value. Pick a service with higher cover if this matters.` });
  }

  // 6. Gift rule (USA) — information, never a nudge to under-declare.
  if (state.dest === "US") {
    const usd = state.item.valueEur * CUSTOMS.eurUsd;
    if (state.purpose === "gift" && usd > CUSTOMS.giftExemptUsd)
      tips.push({ icon: "gift", color: "t-pink", title: `Gifts up to $${CUSTOMS.giftExemptUsd} enter duty-free — this one is $${usd.toFixed(0)}`, save: 0,
        text: `Above $${CUSTOMS.giftExemptUsd}, duty applies to the full value. Always declare the real value: under-declaring can mean seizure and a fine of up to $30,000.` });
    if (state.purpose === "gift" && usd <= CUSTOMS.giftExemptUsd && s.customs.noGiftExemption) {
      const alt = ok.filter((r) => r.duties?.giftExempt).sort((a, b) => a.totalEur - b.totalEur)[0];
      tips.push({ icon: "gift", color: "t-pink", title: `${s.short} charges duty even on gifts`, save: 0,
        text: `US law lets gifts under $${CUSTOMS.giftExemptUsd} in duty-free, but La Poste collects duty on every parcel to the US. ${alt ? `${alt.service.short} applies the gift rule (no duty), yet costs ${eur(alt.totalEur - pick.totalEur)} more in total.` : ""}` });
    }
    if (state.purpose === "sale")
      tips.push({ icon: "receipt-text", color: "t-slate", title: "Selling it? Include duties in your price", save: 0,
        text: "Prepay duties (DDP) so your customer isn't surprised by a bill at the door — US carriers return parcels when the recipient refuses to pay." });
  }

  // 7. Season: latest hand-over day to arrive by 24 Dec (worst case of the range).
  if (TODAY.getMonth() === 11 && TODAY.getDate() <= 23) {
    const xmas = new Date(TODAY.getFullYear(), 11, 24, 23);
    let last = null;
    for (let d = new Date(xmas); d >= TODAY; d.setDate(d.getDate() - 1)) {
      if (d.getDay() === 0 || d.getDay() === 6) continue;
      if (addBusinessDays(d, s.days[1]) <= xmas) { last = new Date(d); break; }
    }
    const fastXmas = ok.filter((r) => r.to <= xmas).sort((a, b) => a.totalEur - b.totalEur)[0];
    tips.push({ icon: "calendar-clock", color: "t-red", title: last ? `For Christmas: hand it over by ${last.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}` : `${s.short} may not make it by Christmas`, save: 0,
      text: last ? `That's the last day ${s.short} still arrives by 24 Dec even at its slowest (${s.days[1]} working days). The pre-Christmas peak can add a day${state.dest === "US" ? " or two at US customs" : ""}.`
        : `At its slowest it needs ${s.days[1]} working days. ${fastXmas ? `${fastXmas.service.short} arrives by ${fastXmas.to.toLocaleDateString("en-GB", { day: "numeric", month: "short" })} for ${eur(fastXmas.totalEur)}.` : "No option is guaranteed before 24 Dec."}` });
  }

  return tips;
}

function fmtDims(d) { return `${d[0]}×${d[1]}×${d[2]} cm`; }
