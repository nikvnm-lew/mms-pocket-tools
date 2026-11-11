// js/pages/base-price.js — reconstructed from the published artifact bundle (2026-11-11)
import { INDICES, indexInfo, legFormula, legPrice } from "../calc/base-price.js";
import { autoFormat, copyText, fmt, header, icon, num, numField, selectField, val } from "../ui.js";
import { COST_DEFS, FOBMV_FIELDS, FOBMV_NOTES, INCOTERMS, fobMvEquivalent, incotermLabel } from "../calc/incoterm.js";

export let IDX_OPTS = INDICES.map(i => ({
  value: i.code,
  label: i.label
}));
export let PD_OPTS = [{
  value: "DISCOUNT",
  label: "Discount (\u2212)"
}, {
  value: "PREMIUM",
  label: "Premium (+)"
}];
export let POS_OPTS = [{
  value: "BEFORE",
  label: "Before prorate"
}, {
  value: "AFTER",
  label: "After prorate"
}];
let SUBTITLE = {
  single: "Base price from a single index, prorated to the contract typical CV, then converted to its FOB MV equivalent based on the contract incoterm.",
  blended: "Blended 2 Index: each leg is prorated to the contract typical CV by its weight, summed into the base price, then converted to its FOB MV equivalent."
};
let mode = "single";
let infoBox = (id, text) => `<div class="info" id="${id}">${icon("info", 16)}<p>${text}</p></div>`;
let cardLabel = (t, chipId) => `<div class="card-label"><span class="t">${t}</span>${chipId ? `<span class="chip" id="${chipId}">\u2013 USD/t</span>` : ""}</div>`;
let legCard = (n, idx, w) => `
  <div class="card form">
    ${cardLabel("Leg " + n, `b${n}-chip`)}
    <div class="row-10">
      ${numField(`b${n}-w`, "Weight", "%", w)}
      ${selectField(`b${n}-idx`, "Index", IDX_OPTS, idx)}
    </div>
    <div class="row-10">
      ${numField(`b${n}-val`, "Value", "USD/t")}
      ${selectField(`b${n}-pdt`, "Prem / disc", PD_OPTS, "DISCOUNT")}
    </div>
    ${numField(`b${n}-pdv`, "Prem / disc value", "USD/t", "0.00")}
    ${infoBox(`b${n}-info`, "")}
  </div>`;
let INCO_OPTS = INCOTERMS.map(i => ({
  value: i.code,
  label: i.label
}));
let costCard = p => `
  <div class="card form">
    ${cardLabel("Incoterm &amp; FOB MV equivalent")}
    ${selectField(`${p}-inco`, "Contract incoterm", INCO_OPTS, "FOB_MV")}
    ${Object.entries(COST_DEFS).map(([k, d]) => `<div data-cost="${k}">${numField(`${p}-${k}`, d.label, d.unit)}</div>`).join("")}
    ${infoBox(`${p}-inco-info`, "")}
  </div>`;
let resultBox = id => `
  <div class="result" id="${id}">
    <span class="cap" data-r="cap">Base Price</span>
    <div class="big"><b data-r="big">\u2013</b><span>USD/t</span></div>
    <div class="formula"><span class="k">Base price formula</span><span class="v" data-r="formula">Complete the inputs above</span></div>
    <div class="formula"><span class="k">FOB MV equivalent</span><span class="v" data-r="eqf">\u2013</span></div>
    <hr />
    <div data-r="rows"></div>
  </div>`;
let actions = p => `
  <div class="actions">
    <button class="btn dark" id="${p}-calc" type="button">Calculate</button>
    <button class="btn light" id="${p}-copy" type="button">${icon("copy", 16)} Copy</button>
  </div>`;
let base_price_default = {
  html() {
    return `
      <div id="bp-head">${header({
      title: "Base Price",
      subtitle: SUBTITLE[mode],
      back: "#/kalkulator"
    })}</div>
      <div class="body" style="gap:12px">
        <div class="seg" role="tablist">
          <button type="button" data-mode="single">Single Index</button>
          <button type="button" data-mode="blended">Blended 2</button>
        </div>

        <!-- ===== Single Index ===== -->
        <div class="stack-12" id="pane-single">
          <div class="card form">
            ${cardLabel("Specification")}
            ${numField("s-cv", "Typical CV (GAR)", "kcal/kg")}
          </div>
          <div class="card form">
            ${cardLabel("Index formula")}
            <div class="row-10">
              ${selectField("s-idx", "Index", IDX_OPTS, "ICI4")}
              ${numField("s-val", "Value", "USD/t")}
            </div>
            ${infoBox("s-info", "")}
            <div class="row-10">
              ${selectField("s-pdt", "Prem / disc", PD_OPTS, "DISCOUNT")}
              ${numField("s-pdv", "Value", "USD/t", "0.00")}
            </div>
            ${selectField("s-pos", "Prem / disc position", POS_OPTS, "BEFORE")}
          </div>
          ${costCard("s")}
          ${resultBox("s-result")}
          ${actions("s")}
        </div>

        <!-- ===== Blended 2 Index ===== -->
        <div class="stack-12" id="pane-blended">
          <div class="card form">
            ${cardLabel("Contract specification")}
            ${numField("b-cv", "Contract typical CV (GAR)", "kcal/kg")}
            ${selectField("b-pos", "Prem / disc position", POS_OPTS, "BEFORE")}
          </div>
          ${legCard(1, "ICI3", "75")}
          ${legCard(2, "ICI4", "25")}
          ${infoBox("b-wsum", "")}
          ${costCard("b")}
          ${resultBox("b-result")}
          ${actions("b")}
        </div>

        <p class="foot-note" id="bp-note"></p>
      </div>`;
  },
  mount(root, {data}) {
    let latest2 = Object.fromEntries((data.indices || []).map(i => [i.code, i.last])), $ = id => root.querySelector("#" + id), setText = (el, sel, t) => el.querySelector(`[data-r="${sel}"]`).innerHTML = t, rows = list => list.map(([k, v]) => `<div class="rr"><span class="k">${k}</span><span class="v">${v}</span></div>`).join(""), usd = v => v === null ? "\u2013" : `${fmt(v)} USD/t`, lastCopy = {
      s: "",
      b: ""
    }, syncIndex = p => {
      let code = val(root, `${p}-idx`), info = indexInfo(code);
      ($(`${p}-val-label`).textContent = `${info.label} value`, $(`${p}-info`).querySelector("p").textContent = `${info.label} typical GCV: ${fmt(info.gcv, 0)} GAR`, $(`${p}-val`).value = latest2[code] !== void 0 ? fmt(latest2[code]) : "");
    }, syncInco = p => {
      let inco = val(root, `${p}-inco`), show = FOBMV_FIELDS[inco];
      (root.querySelectorAll(`#pane-${p === "s" ? "single" : "blended"} [data-cost]`).forEach(el => el.hidden = !show.includes(el.dataset.cost)), $(`${p}-inco-info`).querySelector("p").innerHTML = FOBMV_NOTES[inco]);
    }, fobMv = (p, base) => {
      let inco = val(root, `${p}-inco`), costs = Object.fromEntries(FOBMV_FIELDS[inco].map(k => [k, num(root, `${p}-${k}`) || 0])), {fobmv, items} = fobMvEquivalent(inco, base, costs), sgn = v => `${v < 0 ? "\u2212" : "+"}${fmt(Math.abs(v))} USD/t`, eqf = inco === "FOB_MV" ? "Base price (contract already FOB MV)" : "Base price " + items.map(([k, v]) => `${v < 0 ? "\u2212" : "+"} ${k.replace(/ \(.*\)/, "")}`).join(" ");
      return {
        inco,
        fobmv,
        eqf,
        rows: [[`Base Price (${incotermLabel(inco)})`, usd(base)], ...items.map(([k, v]) => [k, base === null ? "\u2013" : sgn(v)]), ["<b>FOB MV equivalent</b>", `<b>${usd(fobmv)}</b>`]],
        copy: [...items.map(([k, v]) => `${k}: ${sgn(v)}`), `FOB MV equivalent: ${usd(fobmv)}`]
      };
    }, calcSingle = () => {
      let leg = {
        index: val(root, "s-idx"),
        value: num(root, "s-val"),
        pdType: val(root, "s-pdt"),
        pdValue: num(root, "s-pdv") || 0,
        contractCv: num(root, "s-cv"),
        position: val(root, "s-pos")
      }, base = legPrice(leg), eq = fobMv("s", base), r = $("s-result"), label = indexInfo(leg.index).label;
      (setText(r, "cap", `Base Price \xB7 ${label} \xB7 ${incotermLabel(eq.inco)}`), setText(r, "big", base === null ? "\u2013" : fmt(base)), setText(r, "formula", base === null ? "Complete the contract CV &amp; index value" : legFormula(leg, fmt)), setText(r, "eqf", eq.eqf), setText(r, "rows", rows(eq.rows)), lastCopy.s = base === null ? "" : [`Base Price \xB7 ${label} \xB7 ${incotermLabel(eq.inco)} (${fmt(leg.contractCv, 0)} GAR)`, `Formula: ${legFormula(leg, fmt)}`, `Base price: ${usd(base)}`, ...eq.copy].join(`
`));
    }, calcBlended = () => {
      let cv = num(root, "b-cv"), pos = val(root, "b-pos"), legs = [1, 2].map(n2 => ({
        weight: num(root, `b${n2}-w`) || 0,
        index: val(root, `b${n2}-idx`),
        value: num(root, `b${n2}-val`),
        pdType: val(root, `b${n2}-pdt`),
        pdValue: num(root, `b${n2}-pdv`) || 0,
        contractCv: cv,
        position: pos
      })), prices = legs.map(legPrice);
      prices.forEach((p, i) => $(`b${i + 1}-chip`).textContent = p === null ? "\u2013 USD/t" : `${fmt(p)} USD/t`);
      let wsum = legs[0].weight + legs[1].weight, w = $("b-wsum"), okW = Math.abs(wsum - 100) < 1e-9;
      (w.className = "info " + (okW ? "ok" : "warn"), w.innerHTML = `${icon(okW ? "check-circle" : "info", 16)}<p>Total weight ${fmt(legs[0].weight, 0)}% + ${fmt(legs[1].weight, 0)}% = ${fmt(wsum, 0)}%${okW ? "" : " \u2014 must be 100%"}</p>`);
      let base = prices.includes(null) ? null : prices[0] + prices[1], eq = fobMv("b", base), formula = legs.map(l => legFormula(l, fmt)).join(" + "), r = $("b-result");
      (setText(r, "cap", `Base Price \xB7 Blended 2 Index \xB7 ${incotermLabel(eq.inco)}`), setText(r, "eqf", eq.eqf), setText(r, "big", base === null ? "\u2013" : fmt(base)), setText(r, "formula", base === null ? "Complete the contract CV &amp; both index values" : formula));
      let legLbl = l => `Leg ${legs.indexOf(l) + 1} (${indexInfo(l.index).label} \xB7 ${fmt(l.weight, 0)}%)`;
      (setText(r, "rows", rows([[legLbl(legs[0]), usd(prices[0])], [legLbl(legs[1]), usd(prices[1])], ...eq.rows])), lastCopy.b = base === null ? "" : [`Base Price \xB7 Blended 2 Index \xB7 ${incotermLabel(eq.inco)} (${fmt(cv, 0)} GAR)`, `Formula: ${formula}`, `${legLbl(legs[0])}: ${usd(prices[0])}`, `${legLbl(legs[1])}: ${usd(prices[1])}`, `Base price: ${usd(base)}`, ...eq.copy].join(`
`) + (okW ? "" : `
(Note: total weight is not 100%)`));
    }, setMode = m => {
      (mode = m, root.querySelectorAll(".seg button").forEach(b => b.classList.toggle("on", b.dataset.mode === m)), $("pane-single").hidden = m !== "single", $("pane-blended").hidden = m !== "blended", root.querySelector("#bp-head .hdr p").innerHTML = SUBTITLE[m]);
    };
    (root.querySelectorAll(".seg button").forEach(b => b.addEventListener("click", () => setMode(b.dataset.mode))), $("s-idx").addEventListener("change", () => {
      (syncIndex("s"), calcSingle());
    }), $("s-inco").addEventListener("change", () => {
      (syncInco("s"), calcSingle());
    }), $("b-inco").addEventListener("change", () => {
      (syncInco("b"), calcBlended());
    }), [1, 2].forEach(n2 => $(`b${n2}-idx`).addEventListener("change", () => {
      (syncIndex(`b${n2}`), calcBlended());
    })), $("pane-single").addEventListener("input", calcSingle), $("pane-single").addEventListener("change", calcSingle), $("pane-blended").addEventListener("input", calcBlended), $("pane-blended").addEventListener("change", calcBlended), autoFormat(root, {
      "s-cv": 0,
      "s-val": 2,
      "s-pdv": 2,
      "s-barging": 2,
      "s-tranship": 2,
      "s-ocean": 2,
      "s-bargeDest": 2,
      "s-insPct": 2,
      "b-cv": 0,
      "b1-val": 2,
      "b1-pdv": 2,
      "b2-val": 2,
      "b2-pdv": 2,
      "b-barging": 2,
      "b-tranship": 2,
      "b-ocean": 2,
      "b-bargeDest": 2,
      "b-insPct": 2
    }));
    for (let p of ["s", "b"]) ($(`${p}-calc`).addEventListener("click", () => {
      (p === "s" ? calcSingle() : calcBlended(), $(`${p}-result`).scrollIntoView({
        behavior: "smooth",
        block: "center"
      }));
    }), $(`${p}-copy`).addEventListener("click", e => {
      if (!lastCopy[p]) {
        alert("Complete the inputs before copying the result.");
        return;
      }
      copyText(lastCopy[p], e.currentTarget);
    }));
    (syncIndex("s"), syncIndex("b1"), syncIndex("b2"), syncInco("s"), syncInco("b"));
    let n = (data.indices || []).length;
    ($("bp-note").textContent = n ? "Index values are pre-filled from the latest data (when available) and can be edited. Inputs are not saved." : "Inputs are not saved.", setMode(mode), calcSingle(), calcBlended());
  }
};
export default base_price_default;

