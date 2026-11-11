// js/pages/hpb.js — reconstructed from the published artifact bundle (2026-11-11)
import { COST_DEFS, INCOTERMS, ROYALTY_FIELDS, ROYALTY_NOTES, incotermLabel, royaltyBase } from "../calc/incoterm.js";
import { autoFormat, copyText, fmt, hbaPeriodLabel, header, icon, num, numField, selectField, val } from "../ui.js";
import { IDX_OPTS, PD_OPTS, POS_OPTS } from "./base-price.js";
import { indexInfo, legFormula, legPrice } from "../calc/base-price.js";
import { adjFromFormula, calcHpb, detectRule, royaltyRate } from "../calc/hpb.js";

let INCO_OPTS2 = INCOTERMS.map(i => ({
  value: i.code,
  label: i.label
}));
let TILES = [["hba", "HBA"], ["hba1", "HBA I"], ["hba2", "HBA II"], ["hba3", "HBA III"]];
let PERMITS = [{
  value: "IUPK",
  label: "IUPK"
}, {
  value: "IUP_OP",
  label: "IUP OP"
}];
let mode2 = "NORMAL";
let adjMode2 = "VALUE";
let fkind = "single";
let cardLabel2 = t => `<div class="card-label"><span class="t">${t}</span></div>`;
let fLeg = (n, idx, w) => `
          <div class="stack-12" id="f${n}-box" ${n === 2 ? "data-blend hidden" : ""}>
            <div class="card-label"><span class="t" id="f${n}-title">${n === 1 ? "Index formula" : "Leg 2"}</span><span class="chip" id="f${n}-chip">– USD/t</span></div>
            <div class="row-10">
              <div data-blend hidden>${numField(`f${n}-w`, "Weight", "%", w)}</div>
              ${selectField(`f${n}-idx`, "Index", IDX_OPTS, idx)}
            </div>
            <div class="row-10">
              ${numField(`f${n}-val`, "Value", "USD/t")}
              ${selectField(`f${n}-pdt`, "Prem / disc", PD_OPTS, "DISCOUNT")}
            </div>
            ${numField(`f${n}-pdv`, "Prem / disc value", "USD/t", "0.00")}
            <div class="info" id="f${n}-info">${icon("info", 16)}<p></p></div>
          </div>`;
let hpb_default = {
  html({data}) {
    let opts = [...(data.hbaPeriods || []).map((p, i) => ({
      value: String(i),
      label: hbaPeriodLabel(p.date)
    })), {
      value: "MANUAL",
      label: "Manual input"
    }];
    return `
      ${header({
      title: "Coal HPB",
      back: "#/kalkulator",
      subtitle: "HPB picks the formula from the actual GCV, then calculates the royalty rate and amount."
    })}
      <div class="body" style="gap:12px" id="hpb">
        <div class="card form">
          ${cardLabel2("1 \xB7 Actual quality (ARB)")}
          <div class="row-10">${numField("q-gcv", "GCV", "kcal/kg")}${numField("q-tm", "Total moisture", "%")}</div>
          <div class="row-10">${numField("q-ts", "Total sulphur", "%")}${numField("q-ash", "Ash", "%")}</div>
        </div>

        <div class="card form">
          ${cardLabel2("2 \xB7 HBA reference")}
          ${selectField("h-period", "Period", opts, "0")}
          <div class="ref-grid" id="h-tiles"></div>
        </div>

        <div class="card form">
          ${cardLabel2("3 \xB7 HPB &amp; royalty setup")}
          <div class="seg" id="h-mode">
            <button type="button" data-mode="NORMAL">Normal</button>
            <button type="button" data-mode="CAP70">CAP 70</button>
            <button type="button" data-mode="CAP90">CAP 90</button>
          </div>
          <div class="info" id="h-rule">${icon("info", 16)}<p></p></div>
          <div class="row-10">
            ${selectField("h-permit", "Permit type", PERMITS, "IUPK")}
            ${selectField("h-inco", "Incoterm", INCO_OPTS2, "FOB_MV")}
          </div>
          <div class="field">
            <label>Actual sales price (Adj Price) \xB7 optional</label>
            <div class="seg" id="h-adjmode">
              <button type="button" data-am="VALUE">Input value</button>
              <button type="button" data-am="FORMULA">Input formula</button>
            </div>
          </div>
          <div id="h-adj-value">${numField("h-adj", "Adj price", "USD/t")}</div>
          <div class="stack-12" id="h-adj-formula" hidden>
            <div class="info">${icon("info", 16)}<p>Build the base price at the contract typical CV. Adj = base price \xD7 actual GCV (above) \xF7 typical CV.</p></div>
            <div class="seg" id="h-fkind">
              <button type="button" data-kind="single">Single Index</button>
              <button type="button" data-kind="blended">Blended 2</button>
            </div>
            ${numField("f-cv", "Contract typical CV (GAR)", "kcal/kg")}
            ${selectField("f-pos", "Prem / disc position", POS_OPTS, "BEFORE")}
            ${fLeg(1, "ICI3", "75")}
            ${fLeg(2, "ICI4", "25")}
            <div class="info" id="f-wsum" data-blend hidden></div>
          </div>
          ${Object.entries(COST_DEFS).map(([k, d]) => `<div data-cost="${k}">${numField(`h-${k}`, d.label, d.unit)}</div>`).join("")}
          <div class="info" id="h-inco-info">${icon("info", 16)}<p></p></div>
        </div>

        <div class="result" id="h-result">
          <span class="cap" data-r="cap">HPB</span>
          <div class="big"><b data-r="big">\u2013</b><span>USD/t</span></div>
          <div class="formula"><span class="k">Royalty base</span><span class="v" data-r="formula">Complete the actual quality above</span></div>
          <hr />
          <div data-r="rows"></div>
        </div>

        <div class="actions">
          <button class="btn dark" id="h-calc" type="button">Calculate</button>
          <button class="btn light" id="h-copy" type="button">${icon("copy", 16)} Copy</button>
        </div>
        <p class="foot-note">HBA is issued twice a month (1st &amp; 15th). Choose the period for the shipment date, or "Manual input". Inputs are not saved.</p>
      </div>`;
  },
  mount(root, {data}) {
    let latestIdx = Object.fromEntries((data.indices || []).map(i => [i.code, i.last])), fq = id => root.querySelector("#" + id), legsNow = () => {
      let blended = fkind === "blended", pos = val(root, "f-pos");
      return (blended ? [1, 2] : [1]).map(n => ({
        weight: blended ? num(root, `f${n}-w`) || 0 : 100,
        index: val(root, `f${n}-idx`),
        value: num(root, `f${n}-val`),
        pdType: val(root, `f${n}-pdt`),
        pdValue: num(root, `f${n}-pdv`) || 0,
        position: pos
      }));
    }, syncFIndex = n => {
      let code = val(root, `f${n}-idx`), info = indexInfo(code);
      fq(`f${n}-val-label`).textContent = `${info.label} value`;
      fq(`f${n}-info`).querySelector("p").textContent = `Typical GCV ${info.label}: ${fmt(info.gcv, 0)} GAR`;
      fq(`f${n}-val`).value = latestIdx[code] !== void 0 ? fmt(latestIdx[code]) : "";
    }, syncFormulaUi = () => {
      let cv = num(root, "f-cv"), legs = legsNow();
      legs.forEach((l, i) => {
        let p = legPrice({
          ...l,
          contractCv: cv
        });
        fq(`f${i + 1}-chip`).textContent = p === null ? "– USD/t" : `${fmt(p)} USD/t`;
      });
      if (fkind === "blended") {
        let wsum = legs[0].weight + legs[1].weight, ok = Math.abs(wsum - 100) < 1e-9, w = fq("f-wsum");
        w.className = "info " + (ok ? "ok" : "warn");
        w.innerHTML = `${icon(ok ? "check-circle" : "info", 16)}<p>Total weight ${fmt(legs[0].weight, 0)}% + ${fmt(legs[1].weight, 0)}% = ${fmt(wsum, 0)}%${ok ? "" : " — must be 100%"}</p>`;
      }
    }, setAdjMode = m => {
      adjMode2 = m;
      root.querySelectorAll("#h-adjmode button").forEach(b => b.classList.toggle("on", b.dataset.am === m));
      fq("h-adj-value").hidden = m !== "VALUE";
      fq("h-adj-formula").hidden = m !== "FORMULA";
      calc();
    }, setFKind = k => {
      fkind = k;
      root.querySelectorAll("#h-fkind button").forEach(b => b.classList.toggle("on", b.dataset.kind === k));
      root.querySelectorAll("#h-adj-formula [data-blend]").forEach(el => {
        el.hidden = k !== "blended";
      });
      fq("f1-title").textContent = k === "blended" ? "Leg 1" : "Index formula";
      calc();
    };
    let periods = data.hbaPeriods || [], $ = id => root.querySelector("#" + id), setR = (k, h) => root.querySelector(`#h-result [data-r="${k}"]`).innerHTML = h, usd = v => `${fmt(v)} USD/t`, copyTxt = "", renderTiles = () => {
      let p = val(root, "h-period"), manual = p === "MANUAL", src = manual ? {} : periods[+p];
      ($("h-tiles").innerHTML = TILES.map(([k, lbl]) => manual ? `<div class="field ref-in" data-k="${k}">${`<label for="m-${k}">${lbl}</label><div class="box"><input id="m-${k}" inputmode="decimal" autocomplete="off" /></div>`}</div>` : `<div class="ref" data-k="${k}"><span class="k">${lbl}</span><span class="v">${fmt(src[k])}</span></div>`).join(""), manual && autoFormat(root, {
        "m-hba": 2,
        "m-hba1": 2,
        "m-hba2": 2,
        "m-hba3": 2
      }));
    }, hbaNow = () => {
      let p = val(root, "h-period");
      return p !== "MANUAL" ? periods[+p] : Object.fromEntries(TILES.map(([k]) => [k, num(root, `m-${k}`)]));
    }, calc = () => {
      let q = {
        gcv: num(root, "q-gcv"),
        tm: num(root, "q-tm"),
        ts: num(root, "q-ts"),
        ash: num(root, "q-ash")
      }, hba = hbaNow(), rule = detectRule(q.gcv);
      syncFormulaUi();
      (root.querySelectorAll("#h-tiles [data-k]").forEach(el => {
        let used = mode2 === "NORMAL" && rule && el.dataset.k === rule.hbaKey;
        el.classList.toggle("used", !!used);
        let k = el.querySelector(".k, label"), base = TILES.find(([kk]) => kk === el.dataset.k)[1];
        k.textContent = used ? `${base} \xB7 used` : base;
      }), $("h-rule").querySelector("p").textContent = mode2 !== "NORMAL" ? `${mode2 === "CAP70" ? "CAP 70" : "CAP 90"} mode: HBA fixed at ${mode2 === "CAP70" ? 70 : 90} USD/t \u2192 HPB_CAP formula` : rule ? `HBA used: ${rule.label} (${rule.range}) \u2192 ${rule.formula} formula` : "Enter GCV to select the HBA & formula.");
      let r = calcHpb(mode2, q, hba);
      if (!r) {
        (setR("cap", "HPB"), setR("big", "\u2013"), setR("formula", "Complete the actual quality &amp; HBA above"), setR("rows", ""), copyTxt = "");
        return;
      }
      let permit = val(root, "h-permit"), adjInfo = adjMode2 === "FORMULA" ? adjFromFormula({
        legs: legsNow(),
        cv: num(root, "f-cv"),
        gcv: q.gcv
      }) : null, adj = adjInfo ? adjInfo.adj : num(root, "h-adj"), inco = val(root, "h-inco"), isCif = inco.startsWith("CIF"), costs = Object.fromEntries(Object.keys(COST_DEFS).map(k => [k, num(root, `h-${k}`) || 0])), rb = royaltyBase(inco, r.hpb, adj, costs), rr = royaltyRate({
        permit,
        mode: mode2,
        hba: hba.hba || 0,
        gcv: q.gcv
      }), value = rb.base * rr.rate / 100, hpbName = isCif ? `HPB ${incotermLabel(inco)}` : "HPB", rowsHtml = (list, sign) => list.map(([k, v]) => `<div class="rr"><span class="k">${k}</span><span class="v">${sign}${usd(v)}</span></div>`).join("");
      (setR("cap", `HPB \xB7 ${r.formula}${mode2 === "NORMAL" ? ` (${r.label})` : ""}`), setR("big", fmt(r.hpb)));
      let cvF = num(root, "f-cv"), sgn = (v, d = 2) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${fmt(Math.abs(v), d)}`, rbH = adj !== null ? royaltyBase(inco, r.hpb, null, costs) : rb, valH = rbH.base * rr.rate / 100, gap = adj !== null ? adj - rb.hpbAt : null, gapPct = gap !== null && rb.hpbAt ? gap / rb.hpbAt * 100 : null, adjFormulaTxt = adjInfo && adj !== null ? legsNow().map(l => legFormula({
        ...l,
        contractCv: cvF
      }, fmt)).join(" + ") : "", adjBlock = adjInfo && adj !== null ? `
        <div class="rr"><span class="k">Base price (typical ${fmt(cvF, 0)} GAR)</span><span class="v">${usd(adjInfo.base)}</span></div>
        <div class="rr"><span class="k">Prorata \xD7 actual GCV ${fmt(q.gcv, 0)} \xF7 ${fmt(cvF, 0)}</span><span class="v">\xD7 ${fmt(adjInfo.factor, 4)}</span></div>
        <div class="rr"><span class="k"><b>Adj price (actual GCV)</b></span><span class="v"><b>${usd(adj)}</b></span></div>
        <hr />` : adjInfo ? `
        <div class="rr"><span class="k">Adj price: complete the formula inputs and typical CV above (royalty uses HPB only)</span><span class="v"></span></div>
        <hr />` : "", gapBlock = adj !== null ? `
        <div class="rr"><span class="k">Adj vs ${hpbName}</span><span class="v">${sgn(gap)} USD/t (${sgn(gapPct, 1)}%)</span></div>
        <div class="rr"><span class="k">${gap > 0 ? "Adj above HPB → royalty based on Adj price" : "Adj at/below HPB → royalty based on HPB"}</span><span class="v"></span></div>
        <hr />` : "";
      let topTxt = adj !== null ? `max(${hpbName} ${fmt(rb.hpbAt)} ; Adj ${fmt(adj)})` : `${hpbName} ${fmt(rb.hpbAt)}`;
      (setR("formula", rb.deductions.length ? `${topTxt} \u2212 deductions ${fmt(rb.totalDeduction)}` : `${topTxt} (${incotermLabel(inco)}: no deductions)`), setR("rows", `
        ${isCif ? `
          <div class="rr"><span class="k">HPB (FOB MV)</span><span class="v">${usd(r.hpb)}</span></div>
          ${rowsHtml(rb.uplift, "+")}
          <div class="rr"><span class="k"><b>${hpbName}</b></span><span class="v"><b>${usd(rb.hpbAt)}</b></span></div>
          <hr />` : ""}
        ${adjBlock}${gapBlock}
        <div class="rr"><span class="k">Reference price (${adj !== null && adj > rb.hpbAt ? "sales price" : hpbName})</span><span class="v">${usd(rb.top)}</span></div>
        ${rowsHtml(rb.deductions, "\u2212")}
        <div class="rr"><span class="k">Royalty base</span><span class="v">${usd(rb.base)}</span></div>
        <div class="rr"><span class="k">Royalty rate (${rr.note})</span><span class="v">${fmt(rr.rate, 1)}%</span></div>
        <hr />
        ${adj !== null ? `
        <div class="rr"><span class="k">Royalty \xB7 HPB only</span><span class="v">${usd(valH)}</span></div>
        <div class="rr"><span class="k"><b>Royalty \xB7 with Adj (higher of)</b></span><span class="v"><b>${usd(value)}</b></span></div>
        <div class="rr"><span class="k">Difference</span><span class="v">${sgn(value - valH)} USD/t</span></div>` : `<div class="rr"><span class="k"><b>Royalty amount</b></span><span class="v"><b>${usd(value)}</b></span></div>`}`));
      let pv = val(root, "h-period"), pLabel = pv === "MANUAL" ? "manual" : hbaPeriodLabel(periods[+pv].date);
      copyTxt = [`Coal HPB \xB7 ${r.formula}${mode2 === "NORMAL" ? ` (${r.label})` : ""}`, `ARB quality: GCV ${fmt(q.gcv, 0)} \xB7 TM ${fmt(q.tm, 1)}% \xB7 TS ${fmt(q.ts)}% \xB7 Ash ${fmt(q.ash, 1)}%`, `HBA (${pLabel}): ${mode2 === "NORMAL" ? usd(r.hbaUsed) : `CAP ${r.hbaUsed}`}`, `HPB (FOB MV): ${usd(r.hpb)}`, `Incoterm: ${incotermLabel(inco)}`, ...rb.uplift.map(([k, v]) => `+ ${k}: ${usd(v)}`), ...isCif ? [`${hpbName}: ${usd(rb.hpbAt)}`] : [], ...adjInfo && adj !== null ? [`Adj formula: ${adjFormulaTxt}`, `Base price (typical ${fmt(cvF, 0)} GAR): ${usd(adjInfo.base)}`, `Prorata: \xD7 ${fmt(q.gcv, 0)} / ${fmt(cvF, 0)} = ${fmt(adjInfo.factor, 4)}`] : [], ...adj !== null ? [`Adj price: ${usd(adj)}`, `Adj vs ${hpbName}: ${sgn(gap)} USD/t (${sgn(gapPct, 1)}%)`] : [], `Reference price (higher of): ${usd(rb.top)}`, ...rb.deductions.map(([k, v]) => `- ${k}: ${usd(v)}`), `Royalty base: ${usd(rb.base)}`, `Royalty rate: ${fmt(rr.rate, 1)}% (${rr.note})`, ...adj !== null ? [`Royalty (HPB only): ${usd(valH)}`, `Royalty (with Adj, higher of): ${usd(value)}`, `Difference: ${sgn(value - valH)} USD/t`] : [`Royalty amount: ${usd(value)}`]].join(`
`);
    }, setMode = m => {
      (mode2 = m, root.querySelectorAll("#h-mode button").forEach(b => b.classList.toggle("on", b.dataset.mode === m)), calc());
    };
    (root.querySelectorAll("#h-mode button").forEach(b => b.addEventListener("click", () => setMode(b.dataset.mode))), $("h-period").addEventListener("change", () => {
      (renderTiles(), calc());
    }));
    let syncInco = () => {
      let inco = val(root, "h-inco");
      (root.querySelectorAll("#hpb [data-cost]").forEach(el => el.hidden = !ROYALTY_FIELDS[inco].includes(el.dataset.cost)), root.querySelectorAll("#hpb [data-cost][hidden] input").forEach(el => el.value = ""), $("h-inco-info").querySelector("p").innerHTML = ROYALTY_NOTES[inco]);
    };
    ($("h-inco").addEventListener("change", () => {
      (syncInco(), calc());
    }), $("hpb").addEventListener("input", calc), $("hpb").addEventListener("change", calc), autoFormat(root, {
      "q-gcv": 0,
      "q-tm": 1,
      "q-ts": 2,
      "q-ash": 1,
      "h-adj": 2,
      "f-cv": 0,
      "f1-val": 2,
      "f1-pdv": 2,
      "f2-val": 2,
      "f2-pdv": 2,
      "h-ocean": 2,
      "h-bargeDest": 2,
      "h-insPct": 2,
      "h-barging": 2,
      "h-tranship": 2
    }), $("h-calc").addEventListener("click", () => {
      (calc(), $("h-result").scrollIntoView({
        behavior: "smooth",
        block: "center"
      }));
    }), $("h-copy").addEventListener("click", e => {
      if (!copyTxt) {
        alert("Complete the inputs before copying the result.");
        return;
      }
      copyText(copyTxt, e.currentTarget);
    }), root.querySelectorAll("#h-adjmode button").forEach(b => b.addEventListener("click", () => setAdjMode(b.dataset.am))), root.querySelectorAll("#h-fkind button").forEach(b => b.addEventListener("click", () => setFKind(b.dataset.kind))), [1, 2].forEach(n => fq(`f${n}-idx`).addEventListener("change", () => {
      (syncFIndex(n), calc());
    })), syncFIndex(1), syncFIndex(2), renderTiles(), syncInco(), setFKind(fkind), setAdjMode(adjMode2), setMode(mode2));
  }
};
export default hpb_default;

