// ───────────────────────── UI ─────────────────────────
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const eur = (n) => `€${(Math.round(n * 100) / 100).toFixed(2)}`;
const eur0 = (n) => `€${Math.round(n)}`;
function icon(name, cls = "") {
  return `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] ?? ""}</svg>`;
}
const fmtDate = (d) => d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
const fmtRange = (a, b) => (a.getTime() === b.getTime() ? fmtDate(a) : `${fmtDate(a)} – ${fmtDate(b)}`);
const ann = (text) => `<div class="ann">${icon("message-square-text")}<span>${text}</span></div>`;

let state = structuredClone(SCENARIOS[0].state);
let activeScenario = SCENARIOS[0].id;
let openRow = null;

// ── Scenario chips ──
function renderScenarios() {
  $("#scenarios").innerHTML = `<span>Try an example:</span>` + SCENARIOS.map((s) =>
    `<button class="chip" data-scn="${s.id}" aria-pressed="${s.id === activeScenario}">${icon(s.icon, s.color)}${esc(s.label)}</button>`).join("");
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-scn]");
  if (!b) return;
  const s = SCENARIOS.find((x) => x.id === b.dataset.scn);
  state = structuredClone(s.state); activeScenario = s.id; openRow = null;
  renderScenarios(); renderForm(); renderResults();
});

// ── Form (left) ──
function seg(name, value, options, full = false) {
  return `<div class="seg ${full ? "full" : ""}" role="group">${options.map(([v, label, ic]) =>
    `<button type="button" data-set="${name}" data-val="${v}" aria-pressed="${value === v}">${ic ? icon(ic) : ""}${label}</button>`).join("")}</div>`;
}
function num(id, value, unit, step = "any", min = 0) {
  return `<div class="unit"><input type="number" id="${id}" value="${value}" step="${step}" min="${min}" inputmode="decimal"><em>${unit}</em></div>`;
}

function renderForm() {
  const s = state;
  const us = s.dest === "US";
  $("#form").innerHTML = `
  <div class="card">
    <div class="card-h"><span class="step">1</span><h2>What are you sending?</h2></div>
    <div class="card-b">
      <div class="row">
        <div class="field" style="flex:2 1 180px"><label for="f-name">Item</label><input type="text" id="f-name" value="${esc(s.item.name)}"></div>
        <div class="field"><label for="f-value">Value</label>${num("f-value", s.item.valueEur, "€", 1)}</div>
      </div>
      <div class="field"><label for="f-cat">Kind of goods</label>
        <select id="f-cat">${Object.entries(CATEGORIES).map(([k, c]) => `<option value="${k}" ${k === s.item.category ? "selected" : ""}>${esc(c.label)}</option>`).join("")}</select>
      </div>
      <label class="switch"><input type="checkbox" id="f-fragile" ${s.item.fragile ? "checked" : ""}><span class="tr"></span>
        <span><b>Fragile</b><small>We add ${paddingCm({ fragile: true })} cm of bubble wrap and filling all round and use a double-wall box.</small></span></label>
    </div>
  </div>

  <div class="card">
    <div class="card-h"><span class="step">2</span><h2>Size and weight</h2><span class="aside">${icon("ruler", "t-slate sm")}Measure the item itself</span></div>
    <div class="card-b">
      <div class="row">
        <div class="field" style="flex:1 1 130px"><label for="f-weight">Weight of the item</label>${num("f-weight", s.item.weightKg, "kg", 0.1)}</div>
        <button type="button" class="lock" id="f-wlock" aria-pressed="${s.item.weightLocked}" aria-label="Weight can't change" title="${s.item.weightLocked ? "Weight is fixed" : "Weight could change (e.g. lighter packing)"}">${icon(s.item.weightLocked ? "lock" : "lock-open")}</button>
        <p class="hint" style="flex:2 1 150px;align-self:center">${s.item.weightLocked ? "Fixed — we won't suggest weight savings." : "Not fixed — we'll tell you if a little less weight saves money."}</p>
      </div>
      <div>
        <div class="lbl" style="margin-bottom:6px">Ways to pack it <span class="hint" style="font-weight:400">— we compare them all</span></div>
        <div style="display:grid;gap:8px">
        ${s.packs.map((p, i) => `
          <div class="pack">
            <div class="pack-h">${icon(i === 0 ? "package" : "package-open", i === 0 ? "t-blue" : "t-teal")}
              <input type="text" data-pack="${i}" data-k="label" value="${esc(p.label)}" aria-label="Name of this way of packing">
              ${s.packs.length > 1 ? `<button type="button" class="btn ghost sm rm" data-rm="${i}" aria-label="Remove">${icon("trash-2", "t-slate")}</button>` : ""}
            </div>
            <div class="dims">
              ${["Length", "Width", "Height"].map((l, j) => `<div class="field"><label for="p${i}d${j}" style="font-weight:400;font-size:12px;color:var(--muted-foreground)">${l}</label>
                <div class="unit"><input type="number" id="p${i}d${j}" data-pack="${i}" data-dim="${j}" value="${p.dims[j]}" min="1" step="1"><em>cm</em></div></div>`).join("")}
              <span></span>
            </div>
            ${p.note ? `<p class="hint">${esc(p.note)}</p>` : ""}
          </div>`).join("")}
        </div>
        <button type="button" class="btn ghost sm" id="f-addpack" style="margin-top:6px;color:#2563eb">${icon("plus")}Add another way to pack</button>
      </div>
      <label class="switch"><input type="checkbox" id="f-own" ${s.ownBox.on ? "checked" : ""}><span class="tr"></span>
        <span><b>I already have a box</b><small>Use my box instead of finding the best one.</small></span></label>
      ${s.ownBox.on ? `<div class="dims">${["Length", "Width", "Height"].map((l, j) => `<div class="field"><label for="ob${j}" style="font-weight:400;font-size:12px;color:var(--muted-foreground)">${l} (inside)</label>
        <div class="unit"><input type="number" id="ob${j}" data-own="${j}" value="${s.ownBox.dims[j]}" min="1"><em>cm</em></div></div>`).join("")}<span></span></div>` : ""}
      ${ann("Collin's idea from the call: “if I'd taken the lid off and put it at an angle…” — so the user can enter several ways of packing and the tool compares them, instead of guessing.")}
    </div>
  </div>

  <div class="card">
    <div class="card-h"><span class="step">3</span><h2>Where to?</h2></div>
    <div class="card-b">
      <div class="row">
        <div class="field"><label for="f-from">From (France)</label><input type="text" id="f-from" value="${esc(s.fromPlace)}"></div>
        <div class="field"><span class="lbl">To</span>${seg("dest", s.dest, [["FR", "France", "map-pin"], ["US", "USA", "plane"]], true)}</div>
      </div>
      <div class="row">
        <div class="field"><label for="f-to">${us ? "ZIP code and city" : "Postcode and town"}</label><input type="text" id="f-to" value="${esc(s.toPlace)}"></div>
        <div class="field"><span class="lbl">Recipient</span>${seg("recipient", s.recipient, [["private", "Person"], ["business", "Company"]], true)}</div>
      </div>
    </div>
  </div>

  ${us ? `
  <div class="card">
    <div class="card-h"><span class="step">4</span><h2>Customs for the USA</h2><span class="aside">${icon("landmark", "t-slate sm")}charged by the US</span></div>
    <div class="card-b">
      <div class="lbl">What is it?</div>
      <div class="tiles">
        ${[["gift", "gift", "t-pink", "A gift", "From me to a person, nothing paid"], ["sale", "shopping-bag", "t-blue", "A sale", "Someone bought it from me"], ["personal", "luggage", "t-teal", "My own things", "Moving or sending my belongings"]]
          .map(([v, ic, c, t, d]) => `<button type="button" class="tile" data-set="purpose" data-val="${v}" aria-pressed="${s.purpose === v}"><b>${icon(ic, c)}${t}</b><span>${d}</span></button>`).join("")}
      </div>
      <div class="field"><span class="lbl">Who pays duties and taxes?</span>
        ${seg("dutiesPaidBy", s.dutiesPaidBy, [["sender", "Me, now (prepaid)", "wallet"], ["recipient", "Recipient, at the door", "door-open"]], true)}</div>
      <p class="hint">Prepaid means you pay before it leaves France (“DDP”). Otherwise the carrier bills the recipient before delivering (“DAP”) and adds a handling fee.</p>
    </div>
  </div>` : ""}

  <div class="card">
    <div class="card-h"><span class="step">${us ? 5 : 4}</span><h2>What matters to you?</h2></div>
    <div class="card-b">
      <div class="slider">
        <label for="f-prio" class="lbl">Price or speed</label>
        <input type="range" id="f-prio" min="0" max="100" step="5" value="${s.priority}">
        <div class="ends"><span>${icon("piggy-bank", "t-green")}Cheapest</span><span>Balanced</span><span>Fastest${icon("zap", "t-amber")}</span></div>
      </div>
      <label class="switch"><input type="checkbox" id="f-cover" ${s.fullCover ? "checked" : ""}><span class="tr"></span>
        <span><b>Insure the full value (${eur0(s.item.valueEur)})</b><small>Default cover is often only a few euros per kg.</small></span></label>
      <div class="field"><span class="lbl">Where I hand it over</span>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${[["any", "Anywhere", "shuffle"], ["post", "Post office", "mail"], ["relay", "Relay point / locker", "store"], ["pickup", "Picked up at home", "house"]]
          .map(([v, t, ic]) => `<button type="button" class="chip" data-set="dropoff" data-val="${v}" aria-pressed="${s.dropoff === v}">${icon(ic, "t-slate")}${t}</button>`).join("")}</div>
      </div>
    </div>
  </div>`;
}

// Form events (delegated)
$("#form").addEventListener("input", (e) => {
  const t = e.target, s = state, v = t.value;
  const n = parseFloat(v);
  if (t.id === "f-name") s.item.name = v;
  else if (t.id === "f-value" && n >= 0) s.item.valueEur = n;
  else if (t.id === "f-weight" && n > 0) s.item.weightKg = n;
  else if (t.id === "f-from") s.fromPlace = v;
  else if (t.id === "f-to") s.toPlace = v;
  else if (t.id === "f-prio") s.priority = +v;
  else if (t.dataset.pack != null && t.dataset.k === "label") s.packs[+t.dataset.pack].label = v;
  else if (t.dataset.pack != null && t.dataset.dim != null && n > 0) s.packs[+t.dataset.pack].dims[+t.dataset.dim] = n;
  else if (t.dataset.own != null && n > 0) s.ownBox.dims[+t.dataset.own] = n;
  else return;
  activeScenario = null; renderScenarios(); renderResults();
});
$("#form").addEventListener("change", (e) => {
  const t = e.target, s = state;
  if (t.id === "f-cat") s.item.category = t.value;
  else if (t.id === "f-fragile") s.item.fragile = t.checked;
  else if (t.id === "f-cover") s.fullCover = t.checked;
  else if (t.id === "f-own") { s.ownBox.on = t.checked; renderForm(); }
  else return;
  activeScenario = null; renderScenarios(); renderResults();
});
$("#form").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const s = state;
  if (b.dataset.set) { s[b.dataset.set] = b.dataset.val; renderForm(); }
  else if (b.id === "f-wlock") { s.item.weightLocked = !s.item.weightLocked; renderForm(); }
  else if (b.id === "f-addpack") { const last = s.packs.at(-1); s.packs.push({ id: "p" + Date.now(), label: `Option ${String.fromCharCode(65 + s.packs.length)}`, dims: [...last.dims], shape: "block" }); renderForm(); }
  else if (b.dataset.rm != null) { s.packs.splice(+b.dataset.rm, 1); renderForm(); }
  else return;
  activeScenario = null; renderScenarios(); renderResults();
});

// ── Results (right) ──
function logo(svc, cls = "mini-logo") {
  return `<span class="${cls}" style="background:${svc.color};color:${svc.ink ?? "#fff"}" aria-hidden="true">${svc.mark}</span>`;
}

function renderResults() {
  const rec = recommend(state);
  const el = $("#results");
  if (!rec.pick) {
    el.innerHTML = `<div class="card"><div class="empty">${icon("package-x", "xl t-red")}<p><b>No carrier takes this parcel.</b><br>It's too big or too heavy for every service we know. Try splitting it into two parcels.</p></div></div>`;
    return;
  }
  el.innerHTML = [heroCard(rec), tipsCard(rec), packCard(rec), tableCard(rec), chartCard(rec), state.dest === "US" ? dutiesCard(rec) : "", sourcesCard()].join("");
  wireChart(rec);
}

function heroCard(rec) {
  const p = rec.pick, s = p.service, us = state.dest === "US";
  const why = [];
  if (p === rec.cheapest) why.push([icon("piggy-bank", "t-green"), `Cheapest of ${rec.ok.length} options${rec.ok.length > 1 ? ` — next best is ${eur(rec.ok.filter((r) => r !== p).sort((a, b) => a.totalEur - b.totalEur)[0].totalEur)}` : ""}.`]);
  else why.push([icon("scale", "t-blue"), `${eur(p.totalEur - rec.cheapest.totalEur)} more than the cheapest (${rec.cheapest.service.short}), but ${(rec.cheapest.daysAvg - p.daysAvg).toFixed(1).replace(".0", "")} days faster.`]);
  const sizeBilled = rec.ok.filter((r) => r.best.byVolume).sort((a, b) => a.best.volKg - b.best.volKg)[0];
  if (!p.best.byVolume && sizeBilled) why.push([icon("ruler", "t-amber"), `Charges by real weight (${p.best.grossKg.toFixed(1)} kg packed). Couriers bill by size: even the tightest box counts as ${sizeBilled.best.volKg.toFixed(1)} kg.`]);
  if (p.ins.full) why.push([icon("shield-check", "t-green"), `Covers the full ${eur0(state.item.valueEur)}${p.ins.extraEur ? ` (insurance ${eur(p.ins.extraEur)} included in the price)` : " at no extra cost"}.`]);
  else why.push([icon("shield-alert", "t-amber"), `Covers up to ${eur0(p.ins.includedMax)} by default${state.fullCover ? " — can't insure the full value" : ""}.`]);
  if (us && p.duties?.giftRule && !p.duties.giftExempt) why.push([icon("gift", "t-pink"), `La Poste charges US duty on gifts too — couriers don't for gifts under $${CUSTOMS.giftExemptUsd}, but they cost more overall.`]);
  if (us && p.duties) why.push([icon("landmark", "t-slate"), p.duties.dutyEur === 0 ? `No US duty: ${p.duties.giftExempt ? `a gift to a person worth $${p.duties.valueUsd.toFixed(0)} (under $${CUSTOMS.giftExemptUsd})` : "nothing due"}.` : `US duty about ${eur(p.duties.dutyEur)} + ${eur(p.duties.feeEur)} fees, ${p.duties.senderPays ? "prepaid by you" : "paid by the recipient at the door"}.${p.duties.forced ? ` ${p.duties.forced}.` : ""}`]);
  if (!p.dropOk) why.push([icon("info", "t-blue"), `Not available ${state.dropoff === "pickup" ? "as home pickup" : state.dropoff === "post" ? "at the post office" : "at a relay point"} — hand-over: ${s.dropText}.`]);
  return `
  <div class="hero">
    <div class="hero-top">
      ${logo(s, "hero-logo")}
      <div style="flex:1 1 220px;min-width:0">
        <div style="display:flex;gap:6px;flex-wrap:wrap"><span class="pill blue">${icon("sparkles")}Our pick</span>
          ${p === rec.cheapest ? `<span class="pill green">${icon("piggy-bank")}Cheapest</span>` : ""}${p === rec.fastest ? `<span class="pill violet">${icon("zap")}Fastest</span>` : ""}</div>
        <h2>${esc(s.carrier)} · ${esc(s.name)}</h2>
        <div class="sub">${esc(s.dropText)} · ${esc(s.deliveryText)} · box ${fmtDims(p.best.outer)}</div>
      </div>
      <div class="hero-price"><b>${eur(p.totalEur)}</b><span>${us ? "all-in incl. duties" : "all-in"}</span></div>
    </div>
    <div class="stats">
      <div class="stat"><div class="k">${icon("wallet", "t-blue sm")}You pay</div><div class="v">${eur(p.senderEur)}</div><div class="s">${p.best.boxCost ? `incl. box ${eur(p.best.boxCost)}` : "postage"}${p.ins.extraEur ? " + insurance" : ""}</div></div>
      <div class="stat"><div class="k">${icon("user", "t-teal sm")}Recipient pays</div><div class="v">${eur(p.recipientEur)}</div><div class="s">${p.recipientEur ? "at the door" : "nothing"}</div></div>
      <div class="stat"><div class="k">${icon("calendar-check", "t-violet sm")}Arrives</div><div class="v" style="font-size:14px">${fmtRange(p.from, p.to)}</div><div class="s">if handed over ${fmtDate(shipDate())}</div></div>
      <div class="stat"><div class="k">${icon("shield-check", "t-green sm")}Covered</div><div class="v">${eur0(p.ins.coveredEur)}</div><div class="s">of ${eur0(state.item.valueEur)} value</div></div>
    </div>
    <div class="why">${why.map(([i, t]) => `<div>${i}<span>${t}</span></div>`).join("")}</div>
    <div class="hero-actions">
      <button class="btn primary" id="copyQuote">${icon("clipboard-copy")}Copy cost summary for the recipient</button>
      <a class="btn" href="${s.url}" target="_blank" rel="noopener">${icon("external-link", "t-blue")}Book on ${esc(s.site)}</a>
    </div>
    ${ann("The answer first: one recommendation with the reason in plain words. The slider “Price or speed” and the insurance switch change the pick live.")}
  </div>`;
}

function tipsCard(rec) {
  if (!rec.tips.length) return "";
  return `<div class="card"><div class="card-h"><div class="ico-box green">${icon("lightbulb", "t-green")}</div><h2>Advice for this parcel</h2></div>
    <div class="card-b"><div class="tips">${rec.tips.map((t) => `<div class="tip">${icon(t.icon, t.color + " lg")}<div style="flex:1;min-width:0"><b>${esc(t.title)}</b><p>${esc(t.text)}</p></div>
      ${t.save > 0 ? `<span class="pill green save">saves ${eur(t.save)}</span>` : ""}</div>`).join("")}</div>
    ${ann("Advisor, not just a price list: each tip is computed from the inputs (packing variants, weight steps, volumetric weight, insurance gap, gift rule, season).")}</div></div>`;
}

// Packing drawing (side view)
function orient(packDims, inner) {
  const order = packDims.map((d, i) => [d, i]).sort((a, b) => b[0] - a[0]);
  const b = sorted3(inner), out = [];
  order.forEach(([, i], rank) => (out[i] = b[rank]));
  return out;
}
function drawPack(pack, combo, item) {
  const pad = paddingCm(item);
  const inner = orient(pack.dims, combo.box.inner);
  const W = 220, H = 150, m = 18;
  const sc = Math.min((W - 2 * m - 20) / (inner[0] + 1), (H - 2 * m) / (inner[2] + 1));
  const bw = (inner[0] + 1) * sc, bh = (inner[2] + 1) * sc;
  const bx = (W - 20 - bw) / 2, by = (H - bh) / 2;
  const ix = bx + sc * 0.5, iy = by + sc * 0.5, iw = inner[0] * sc, ih = inner[2] * sc;
  const L = pack.dims[0] * sc, Hh = pack.dims[2] * sc;
  const ox = ix + (iw - L) / 2, oy = iy + ih - pad * sc - Hh; // item sits on bottom padding
  let item_svg;
  const stroke = `stroke="#9a3412" stroke-width="1.5" stroke-linejoin="round"`;
  const fillBase = `fill="#fdba74"`, fillLid = `fill="#fb923c"`;
  if (pack.shape === "tajine") {
    const baseH = Math.max(4, Hh * 0.18), cx = ox + L / 2, lidW = L * 0.9;
    item_svg = `<path d="M${ox} ${oy + Hh - baseH} Q${ox + 2} ${oy + Hh} ${ox + L * 0.12} ${oy + Hh} L${ox + L * 0.88} ${oy + Hh} Q${ox + L - 2} ${oy + Hh} ${ox + L} ${oy + Hh - baseH} Z" ${fillBase} ${stroke}/>
      <path d="M${cx - lidW / 2} ${oy + Hh - baseH} Q${cx - lidW * 0.18} ${oy + Hh * 0.3} ${cx - 3} ${oy + 6} L${cx + 3} ${oy + 6} Q${cx + lidW * 0.18} ${oy + Hh * 0.3} ${cx + lidW / 2} ${oy + Hh - baseH} Z" ${fillLid} ${stroke}/>
      <circle cx="${cx}" cy="${oy + 5}" r="4" ${fillLid} ${stroke}/>`;
  } else if (pack.shape === "tajine-split") {
    const baseT = Math.max(4, L * 0.18), x2 = ox + baseT + 4;
    item_svg = `<rect x="${ox}" y="${oy}" width="${baseT}" height="${Hh}" rx="${baseT / 2}" ${fillBase} ${stroke}/>
      <path d="M${x2} ${oy + 2} Q${x2 + (L - baseT) * 0.7} ${oy + Hh * 0.32} ${ox + L - 7} ${oy + Hh / 2 - 3} L${ox + L - 7} ${oy + Hh / 2 + 3} Q${x2 + (L - baseT) * 0.7} ${oy + Hh * 0.68} ${x2} ${oy + Hh - 2} Z" ${fillLid} ${stroke}/>
      <circle cx="${ox + L - 4}" cy="${oy + Hh / 2}" r="4" ${fillLid} ${stroke}/>`;
  } else {
    item_svg = `<rect x="${ox}" y="${oy}" width="${L}" height="${Hh}" rx="4" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="1.5"/>`;
  }
  const outerO = orient(pack.dims, combo.outer);
  return `<svg class="draw" viewBox="0 0 ${W} ${H}" role="img" aria-label="Side view: item in a ${fmtDims(combo.outer)} box">
    <defs><pattern id="bub${pack.id}" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="2" fill="none" stroke="#93c5fd" stroke-width="0.8"/></pattern></defs>
    <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="3" fill="#f5e6cf" stroke="#a16207" stroke-width="2"/>
    <rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" fill="url(#bub${pack.id})"/>
    ${item_svg}
    <line x1="${bx}" y1="${by + bh + 9}" x2="${bx + bw}" y2="${by + bh + 9}" stroke="#94a3b8"/>
    <text x="${bx + bw / 2}" y="${by + bh + 9 - 3}" font-size="10" text-anchor="middle" fill="#475569" dy="12">${outerO[0]} cm</text>
    <line x1="${bx + bw + 8}" y1="${by}" x2="${bx + bw + 8}" y2="${by + bh}" stroke="#94a3b8"/>
    <text x="${bx + bw + 12}" y="${by + bh / 2 + 3}" font-size="10" fill="#475569">${outerO[2]}</text>
  </svg>`;
}

function packCard(rec) {
  const p = rec.pick, s = p.service;
  const perPack = state.packs.map((pk) => {
    const cs = p.combos.filter((c) => c.pack.id === pk.id && !c.problem).sort((a, b) => a.carriage + a.boxCost - (b.carriage + b.boxCost) || a.box.slack - b.box.slack);
    return { pk, c: cs[0] };
  });
  const bestId = p.best.pack.id;
  const courier = rec.ok.filter((r) => r.service.volDivisor).sort((a, b) => a.totalEur - b.totalEur)[0];
  const maxKg = Math.max(p.best.grossKg, courier?.best.volKg ?? 0) * 1.1;
  return `<div class="card"><div class="card-h"><div class="ico-box amber">${icon("package-open", "t-amber")}</div><h2>How to pack it</h2><span class="aside">for ${esc(s.short)}</span></div>
  <div class="card-b">
    <div class="pack-vis">${perPack.map(({ pk, c }) => !c ? `<div class="pv"><div class="pv-h"><b>${esc(pk.label)}</b><span class="pill red">Doesn't fit</span></div></div>` : `
      <div class="pv ${pk.id === bestId ? "best" : ""}">
        <div class="pv-h"><b>${esc(pk.label)}</b>${pk.id === bestId ? `<span class="pill green">${icon("check")}Best</span>` : ""}</div>
        ${drawPack(pk, c, state.item)}
        <dl>
          <dt>Box</dt><dd>${esc(c.box.name)}${c.box.included ? " (included)" : ""}</dd>
          <dt>Outside size</dt><dd>${fmtDims(c.outer)}</dd>
          <dt>Packed weight</dt><dd>${c.grossKg.toFixed(2)} kg</dd>
          <dt>Space needed</dt><dd>${fmtDims(c.box.needed)} inside</dd>
          <dt>Box + filling</dt><dd>${c.box.included ? "in the price" : eur(c.boxCost)}</dd>
          <dt>Postage</dt><dd>${eur(c.carriage)}</dd>
        </dl>
      </div>`).join("")}</div>
    ${p.best.box.id === "custom" ? `<div class="info">${icon("scissors", "t-blue")}<span>No standard box fits well, so we sized one: inside ${fmtDims(p.best.box.inner)}. Cut down a bigger carton or order this size online (about ${eur(CUSTOM_BOX_COST)}).</span></div>`
      : `<div class="info">${icon("store", "t-blue")}<span>${esc(p.best.box.name)} — ${esc(p.best.box.where ?? "")}</span></div>`}
    ${courier ? `
    <div class="wbar">
      <div class="lbl">Real weight vs size weight</div>
      <div class="lab"><span>Real weight, packed</span><b>${p.best.grossKg.toFixed(1)} kg</b></div>
      <div class="bar"><i style="width:${(p.best.grossKg / maxKg) * 100}%;background:#2563eb"></i></div>
      <div class="lab"><span>What ${esc(courier.service.short)} bills (L×W×H ÷ ${courier.service.volDivisor})</span><b>${courier.best.volKg.toFixed(1)} kg</b></div>
      <div class="bar"><i style="width:${(courier.best.volKg / maxKg) * 100}%;background:#d97706"></i></div>
    </div>` : ""}
    ${ann("Drawings are to scale (side view). Padding: " + paddingCm(state.item) + " cm per side when fragile. Box weight is estimated from its surface (double-wall carton).")}
  </div></div>`;
}

function tableCard(rec) {
  const us = state.dest === "US";
  const rows = rec.ordered.map((r, i) => {
    const s = r.service;
    if (!r.ok) return `<tr class="na"><td><div class="svc">${logo(s)}<div><b>${esc(s.carrier)}</b><small>${esc(s.name)}</small></div></div></td>
      <td colspan="4"><span class="pill gray">${icon("ban")}${esc(r.problem)}</span></td></tr>`;
    const tags = [r === rec.pick ? `<span class="pill blue">${icon("sparkles")}Pick</span>` : "", r === rec.cheapest ? `<span class="pill green">Cheapest</span>` : "",
      r === rec.fastest ? `<span class="pill violet">Fastest</span>` : "", r.best.byVolume ? `<span class="pill amber">billed by size</span>` : "",
      !r.dropOk ? `<span class="pill gray">other hand-over</span>` : ""].join("");
    const open = openRow === s.id;
    return `<tr class="main ${r === rec.pick ? "pick" : ""}" data-row="${s.id}" aria-expanded="${open}">
      <td><div class="svc">${logo(s)}<div><b>${esc(s.carrier)}</b><small>${esc(s.name)}</small><div class="tags">${tags}</div></div></div></td>
      <td>${fmtRange(r.from, r.to)}<br><small class="hint">${s.days[0] === s.days[1] ? s.days[0] : s.days.join("–")} working days</small></td>
      <td class="num">${eur0(r.ins.coveredEur)}${r.ins.full ? "" : `<br><small class="hint">of ${eur0(state.item.valueEur)}</small>`}</td>
      ${us ? `<td class="num">${r.duties.dutyEur + r.duties.feeEur ? `${eur(r.duties.dutyEur + r.duties.feeEur)}<br><small class="hint">${r.duties.senderPays ? "prepaid" : "at the door"}</small>` : `€0<br><small class="hint">${r.duties.giftExempt ? "gift rule" : "none"}</small>`}</td>` : ""}
      <td class="num"><span class="price">${eur(r.totalEur)}</span><br>${icon(open ? "chevron-up" : "chevron-down", "t-slate sm")}</td>
    </tr>
    ${open ? `<tr class="detail"><td colspan="${us ? 5 : 4}"><div class="detail-grid">
      <div><div class="k">Postage</div>${eur(r.best.carriage)} for ${r.best.billKg.toFixed(r.best.billKg % 1 ? 1 : 0)} kg ${r.best.byVolume ? "(size weight)" : ""}</div>
      <div><div class="k">Box</div>${esc(r.best.box.name)} · ${fmtDims(r.best.outer)}</div>
      <div><div class="k">Insurance</div>${r.ins.extraEur ? `${eur(r.ins.extraEur)} for full cover` : `Included up to ${eur0(r.ins.includedMax)}`}</div>
      <div><div class="k">Hand-over</div>${esc(s.dropText)}</div>
      <div><div class="k">Delivery</div>${esc(s.deliveryText)}</div>
      <div><div class="k">Tracking</div>${esc(s.tracking)}</div>
      ${s.notes ? `<div style="grid-column:1/-1"><div class="k">Good to know</div>${esc(s.notes)}</div>` : ""}
    </div></td></tr>` : ""}`;
  }).join("");
  return `<div class="card"><div class="card-h"><div class="ico-box blue">${icon("list-ordered", "t-blue")}</div><h2>All options</h2><span class="aside">${rec.ok.length} of ${rec.results.length} services fit · best first</span></div>
  <div class="card-b"><div class="table-wrap"><table class="opts">
    <thead><tr><th>Carrier and service</th><th>Arrives</th><th class="num">Covered</th>${us ? `<th class="num">Duties</th>` : ""}<th class="num">Total</th></tr></thead>
    <tbody>${rows}</tbody></table></div>
    <p class="hint">Click a row for details. Totals include postage, box${us ? ", duties and fees" : ""} and — if switched on — insurance for the full value.</p>
  </div></div>`;
}

function chartCard(rec) {
  const pts = rec.ok;
  const W = 640, H = 260, m = { l: 52, r: 16, t: 16, b: 38 };
  const maxDay = Math.max(...pts.map((r) => r.service.days[1])) + 1;
  const maxEur = Math.ceil(Math.max(...pts.map((r) => r.totalEur)) / 20) * 20 + 10;
  const x = (d) => m.l + (d / maxDay) * (W - m.l - m.r);
  const y = (v) => H - m.b - (v / maxEur) * (H - m.t - m.b);
  const step = maxEur > 200 ? 50 : maxEur > 80 ? 20 : 10;
  let grid = "";
  for (let v = 0; v <= maxEur; v += step) grid += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}" stroke="#e2e8f0"/><text x="${m.l - 8}" y="${y(v) + 4}" font-size="11" fill="#64748b" text-anchor="end">€${v}</text>`;
  for (let d = 0; d <= maxDay; d += maxDay > 10 ? 2 : 1) grid += `<text x="${x(d)}" y="${H - m.b + 16}" font-size="11" fill="#64748b" text-anchor="middle">${d}</text>`;
  const labelled = new Set([rec.pick, rec.cheapest, rec.fastest]);
  const marks = pts.map((r, i) => {
    const hl = r === rec.pick;
    const col = hl ? "#2563eb" : "#94a3b8";
    const cx = x(r.daysAvg), cy = y(r.totalEur);
    return `<g class="pt" data-i="${i}">
      <line x1="${x(r.service.days[0])}" x2="${x(r.service.days[1])}" y1="${cy}" y2="${cy}" stroke="${col}" stroke-width="2" stroke-linecap="round"/>
      <circle cx="${cx}" cy="${cy}" r="${hl ? 7 : 5.5}" fill="${col}" stroke="#fff" stroke-width="2"/>
      ${labelled.has(r) ? `<text x="${cx + 10}" y="${cy - 9}" font-size="11.5" fill="#0f172a" font-weight="${hl ? 600 : 400}">${esc(r.service.short)}</text>` : ""}
      <circle cx="${cx}" cy="${cy}" r="16" fill="transparent"/>
    </g>`;
  }).join("");
  const f = rec.fastest, p = rec.pick;
  const worth = f !== p && p.daysAvg > f.daysAvg
    ? `<div class="worth">${icon("timer", "t-violet")}<span>Going from <b>${esc(p.service.short)}</b> to the fastest (<b>${esc(f.service.short)}</b>) costs <b>${eur(f.totalEur - p.totalEur)}</b> more for <b>${(p.daysAvg - f.daysAvg).toFixed(1).replace(".0", "")} days</b> sooner — about <b>${eur0((f.totalEur - p.totalEur) / (p.daysAvg - f.daysAvg))} per day</b>.</span></div>`
    : `<div class="worth">${icon("check-circle-2", "t-green")}<span>Our pick is also the fastest — nothing to trade off.</span></div>`;
  return `<div class="card"><div class="card-h"><div class="ico-box violet">${icon("chart-scatter", "t-violet")}</div><h2>Is faster worth it?</h2><span class="aside">total cost vs working days</span></div>
  <div class="card-b">${worth}
    <div class="chart-wrap"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Scatter chart of total cost against delivery days">
      ${grid}<line x1="${m.l}" x2="${W - m.r}" y1="${y(0)}" y2="${y(0)}" stroke="#94a3b8"/>
      <text x="${(W + m.l) / 2}" y="${H - 4}" font-size="11.5" fill="#475569" text-anchor="middle">Working days to arrive (line = range)</text>
      ${marks}
    </svg><div class="chart-tip" id="ctip"></div></div>
    ${ann("Collin: “it might be that the fastest only reduces delivery by a day or two, and I'm not paying that premium.” — the chart and the €-per-day line answer exactly that.")}
  </div></div>`;
}
function wireChart(rec) {
  const wrap = $(".chart-wrap"); if (!wrap) return;
  const tip = $("#ctip"), svg = $("svg", wrap);
  wrap.querySelectorAll(".pt").forEach((g) => {
    g.addEventListener("mouseenter", () => {
      const r = rec.ok[+g.dataset.i]; const c = g.querySelector("circle");
      const box = svg.getBoundingClientRect(), k = box.width / svg.viewBox.baseVal.width;
      tip.innerHTML = `<b>${esc(r.service.carrier)} · ${esc(r.service.name)}</b>${eur(r.totalEur)} · ${r.service.days.join("–")} working days`;
      tip.style.left = c.cx.baseVal.value * k + "px"; tip.style.top = c.cy.baseVal.value * k + "px"; tip.style.display = "block";
    });
    g.addEventListener("mouseleave", () => (tip.style.display = "none"));
  });
}

function dutiesCard(rec) {
  const p = rec.pick, d = p.duties, cat = CATEGORIES[state.item.category];
  const variants = [["gift", "Gift to a person"], ["sale", "Sale"], ["personal", "Own belongings"]].map(([pur, label]) => {
    const r = evaluateService({ ...state, purpose: pur }, p.service);
    return `<div class="${pur === state.purpose ? "on" : ""}">${label}<b>${eur(r.duties.dutyEur + r.duties.feeEur)}</b><span class="hint">${r.duties.giftExempt ? "duty-free under $" + CUSTOMS.giftExemptUsd : `${(r.duties.rate * 100).toFixed(0)}% duty + fees`}</span></div>`;
  }).join("");
  const docs = [
    ["file-text", "t-blue", `Customs declaration (CN23) — ${p.service.docsText ?? "filled in online when you buy the label"}`],
    ["hash", "t-slate", `HS code ${cat.hs} (${cat.hsText})`],
    ["receipt", "t-slate", state.purpose === "sale" ? "Invoice with the sale price (commercial invoice)" : "Declared value: what it would cost to buy — never under-declare"],
    ["mail", "t-slate", "Recipient's phone number and email — needed by US customs and the courier"],
  ];
  return `<div class="card"><div class="card-h"><div class="ico-box slate">${icon("landmark", "t-slate")}</div><h2>US duties and taxes</h2><span class="aside">for ${esc(p.service.short)}</span></div>
  <div class="card-b">
    <table class="duty-table">
      <tr><td>Declared value</td><td>${eur(state.item.valueEur)} ≈ $${d.valueUsd.toFixed(2)}</td></tr>
      <tr><td>US duty ${d.giftExempt ? "(gift under $" + CUSTOMS.giftExemptUsd + ")" : `(${(d.rate * 100).toFixed(0)}% — ${esc(cat.dutyText)})`}</td><td>${eur(d.dutyEur)}</td></tr>
      <tr><td>${d.senderPays ? "Prepayment fee" : "Carrier fee for collecting the duty"}</td><td>${eur(d.feeEur)}</td></tr>
      <tr class="total"><td>${d.senderPays ? "You pay before sending" : "Recipient pays at the door"}</td><td>${eur(d.dutyEur + d.feeEur)}</td></tr>
    </table>
    ${d.forced ? `<div class="note">${icon("triangle-alert", "t-amber")}<span>${esc(d.forced)}. To let the recipient pay, choose a courier.</span></div>` : ""}
    <div class="lbl">Same parcel, declared differently <span class="hint" style="font-weight:400">— with ${esc(p.service.short)}</span></div>
    <div class="compare3">${variants}</div>
    ${p.service.customs.noGiftExemption ? `<div class="info">${icon("info", "t-blue")}<span>La Poste charges duty on every parcel to the US, gifts included. With a courier, a gift to a person worth up to $${CUSTOMS.giftExemptUsd} enters duty-free.</span></div>` : ""}
    ${state.purpose === "personal" ? `<div class="info">${icon("info", "t-blue")}<span>Used belongings of someone moving to the US can enter duty-free with CBP form 3299 — not covered by this tool yet.</span></div>` : ""}
    <div class="lbl">Paperwork</div>
    <ul class="checklist">${docs.map(([i, c, t]) => `<li>${icon(i, c)}<span>${esc(t)}</span></li>`).join("")}</ul>
    <div class="note">${icon("triangle-alert", "t-amber")}<span>${esc(CUSTOMS.caveat)}</span></div>
    ${ann("Collin asked: can I pay the US tax in France, or add it to the bill? Both shown: prepaid (DDP) vs recipient pays (DAP), and how gift vs sale changes the duty.")}
  </div></div>`;
}

function sourcesCard() {
  return `<div class="card"><div class="card-h"><div class="ico-box slate">${icon("book-open", "t-slate")}</div><h2>Where the numbers come from</h2></div>
  <div class="card-b src"><p style="margin:0">Public prices for private senders, researched ${esc(RATES_AS_OF)}. Prices online are often cheaper than at the counter; we use the online price. Courier prices change weekly (fuel surcharge) — always check the final price when booking.</p>
  <ul>${SOURCES.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join("")}</ul></div></div>`;
}

// Row toggle, copy quote, design notes
$("#results").addEventListener("click", (e) => {
  const tr = e.target.closest("tr[data-row]");
  if (tr) { openRow = openRow === tr.dataset.row ? null : tr.dataset.row; renderResults(); return; }
  if (e.target.closest("#copyQuote")) {
    const rec = recommend(state), p = rec.pick;
    const lines = [`Shipping: ${state.item.name}`, `From ${state.fromPlace} to ${state.toPlace}`, `${p.service.carrier} ${p.service.name}, arrives ${fmtRange(p.from, p.to)}`,
      `Postage and packing: ${eur(p.senderEur - (p.duties?.senderPays ? p.duties.dutyEur + p.duties.feeEur : 0))}`];
    if (p.duties) lines.push(`US duties and fees: ${eur(p.duties.dutyEur + p.duties.feeEur)} (${p.duties.senderPays ? "prepaid by sender" : "paid by you at delivery"})`);
    lines.push(`Total: ${eur(p.totalEur)}`, `Insured up to ${eur0(p.ins.coveredEur)}`);
    navigator.clipboard?.writeText(lines.join("\n")).catch(() => {});
    const t = $("#toast"); t.innerHTML = `${icon("check-circle-2")}Cost summary copied`; t.style.display = "flex"; setTimeout(() => (t.style.display = "none"), 1800);
  }
});
$("#annToggle").addEventListener("click", (e) => {
  const on = document.body.classList.toggle("show-ann");
  e.currentTarget.setAttribute("aria-pressed", on);
  e.currentTarget.lastChild.textContent = on ? "Hide design notes" : "Show design notes";
});

// Boot
document.querySelectorAll("[data-icon]").forEach((el) => (el.innerHTML = icon(el.dataset.icon, el.className)));
$("#asof").innerHTML = `${icon("calendar", "t-slate")}Prices as of ${RATES_AS_OF}`;
renderScenarios(); renderForm(); renderResults();
