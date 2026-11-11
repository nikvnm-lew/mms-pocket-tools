// js/pages/hpm.js — reconstructed from the published artifact bundle (2026-11-11)
import { autoFormat, copyText, fmt, hbaPeriodLabel, header, icon, num, numField, selectField, val } from "../ui.js";
import { DEFAULTS, calcHpm } from "../calc/hpm.js";

let cardLabel3 = (t, extra = "") => `<div class="card-label"><span class="t">${t}</span>${extra}</div>`;
let KEYS = ["ni", "mc", "fe", "co", "cr"];
let DEC = {
  ni: 2,
  mc: 0,
  fe: 0,
  co: 2,
  cr: 1
};
let grade = "SAPROLITE";
let hmaLabel = hbaPeriodLabel;
let hpm_default = {
  html({data}) {
    let opts = (data.hmaPeriods || []).map((p, i) => ({
      value: String(i),
      label: hmaLabel(p.date)
    }));
    return `
      ${header({
      title: "Nickel HPM",
      back: "#/kalkulator",
      subtitle: "Nickel ore HPM (Kepmen 363/2026) from HMA Ni, Fe, Co, Cr \u2014 WMT basis. Fe, Co, Cr &amp; moisture are pre-filled with dashboard defaults and can be edited."
    })}
      <div class="body" style="gap:12px" id="hpm">
        <div class="seg" id="m-grade">
          <button type="button" data-grade="SAPROLITE">Saprolite</button>
          <button type="button" data-grade="LIMONITE">Limonite</button>
        </div>

        <div class="card form">
          ${cardLabel3("HMA reference")}
          ${selectField("m-period", "Period", opts, "0")}
          <div class="ref-grid" id="m-hma"></div>
        </div>

        <div class="card form">
          ${cardLabel3("Ore quality", `<button type="button" class="chip" id="m-reset">${icon("reset", 14)} Reset defaults</button>`)}
          <div class="row-10">${numField("m-ni", "Ni", "%")}${numField("m-mc", "Moisture (Mc)", "%")}</div>
          <div class="row-10">${numField("m-fe", "Fe", "%")}${numField("m-co", "Co", "%")}</div>
          <div class="row-10">${numField("m-cr", "Cr", "%")}${numField("m-vol", "Volume \xB7 optional", "wmt")}</div>
          <div class="info">${icon("info", 16)}<p>Saprolite defaults: Fe 23% \xB7 Co 0.05% \xB7 Cr 1.0% \xB7 Mc 35%  |  Limonite: Fe 38% \xB7 Co 0.10% \xB7 Cr 2.0% \xB7 Mc 40%</p></div>
        </div>

        <div class="info" id="m-rule">${icon("info", 16)}<p></p></div>

        <div class="result" id="m-result">
          <span class="cap" data-r="cap">HPM</span>
          <div class="big"><b data-r="big">\u2013</b><span>USD/wmt</span></div>
          <div class="formula"><span class="k">Formula</span><span class="v">HPM = (1 \u2212 Mc) \xD7 [Ni + Fe + Co + Cr]</span></div>
          <hr />
          <div data-r="rows"><div class="rr"><span class="k">Complete the ore quality above</span></div></div>
        </div>

        <div class="actions">
          <button class="btn dark" id="m-calc" type="button">Calculate</button>
          <button class="btn light" id="m-copy" type="button">${icon("copy", 16)} Copy</button>
        </div>
        <p class="foot-note">HMA is issued twice a month (1st &amp; 15th) \xB7 WMT basis \xB7 inputs are not saved.</p>
      </div>`;
  },
  mount(root, {data}) {
    let periods = data.hmaPeriods || [], $ = id => root.querySelector("#" + id), setR = (k, h) => root.querySelector(`#m-result [data-r="${k}"]`).innerHTML = h, copyTxt = "", hmaNow = () => periods[+val(root, "m-period")], renderHma = () => {
      let h = hmaNow();
      $("m-hma").innerHTML = [["ni", "HMA Ni"], ["fe", "HMA Fe"], ["co", "HMA Co"], ["cr", "HMA Cr"]].map(([k, l]) => `<div class="ref"><span class="k">${l}</span><span class="v">${fmt(h[k])}</span></div>`).join("");
    }, applyDefaults = () => {
      let d = DEFAULTS[grade];
      KEYS.forEach(k => {
        $("m-" + k).value = fmt(d[k], DEC[k]);
      });
    }, calc = () => {
      let q = {
        volume: num(root, "m-vol")
      };
      KEYS.forEach(k => q[k] = num(root, "m-" + k));
      let h = hmaNow(), r = calcHpm(q, h), g = DEFAULTS[grade].label, note = $("m-rule").querySelector("p");
      if (!r) {
        (setR("cap", `HPM ${g}`), setR("big", "\u2013"), setR("rows", '<div class="rr"><span class="k">Complete the ore quality above</span></div>'), note.textContent = "Enter Ni, moisture, Fe, Co and Cr to calculate the HPM.", copyTxt = "");
        return;
      }
      note.textContent = r.band === "above" ? `Kepmen 363/2026 \xB7 Ni > 1.2% \u2192 CF Ni ${fmt(r.cfNi, 0)}% (30% at Ni 1.6%, \xB11% per 0.1% Ni), CF Co ${r.cfCo}%` : `Kepmen 363/2026 \xB7 Ni \u2264 1.2% \u2192 CF Ni ${fmt(r.cfNi, 0)}% (14% at Ni 1.2%, \u22121% per 0.1% Ni), CF Co ${r.cfCo}%`;
      let row = (k, v) => `<div class="rr"><span class="k">${k}</span><span class="v">${v}</span></div>`, niTxt = `Ni ${fmt(q.ni)}%`;
      (setR("cap", `HPM ${g} \xB7 ${niTxt}`), setR("big", fmt(r.hpm)));
      let feLbl = r.feZero ? `Fe = 0 (Fe ${fmt(q.fe, 1)}% &gt; 35%)` : `Fe = ${fmt(q.fe, 0)}% \xD7 30% \xD7 HMA Fe \xD7 100`, coLbl = r.coZero ? `Co = 0 (Co ${fmt(q.co)}% &lt; 0.05%)` : `Co = ${fmt(q.co)}% \xD7 ${r.cfCo}% \xD7 HMA Co`;
      (setR("rows", `
        ${row(`Ni = ${fmt(r.cfNi, 0)}% \xD7 HMA Ni \xD7 ${fmt(q.ni)}%`, fmt(r.ni))}
        ${row(feLbl, fmt(r.fe))}
        ${row(coLbl, fmt(r.co))}
        ${row(`Cr = ${fmt(q.cr, 1)}% \xD7 10% \xD7 HMA Cr \xD7 100`, fmt(r.cr))}
        ${row("Subtotal", fmt(r.subtotal))}
        ${row(`\xD7 (1 \u2212 Mc ${fmt(q.mc, 0)}%)`, `${fmt(r.hpm)} USD/wmt`)}
        ${r.value !== null ? `<hr />${row(`Value (\xD7 ${fmt(q.volume, 0)} wmt)`, `${fmt(r.value, 0)} USD`)}` : ""}`), copyTxt = [`HPM ${g} \xB7 ${niTxt} (Kepmen 363/2026)`, `HMA ${hmaLabel(h.date)}: Ni ${fmt(h.ni)} \xB7 Fe ${fmt(h.fe)} \xB7 Co ${fmt(h.co)} \xB7 Cr ${fmt(h.cr)}`, `Quality: Ni ${fmt(q.ni)}% \xB7 Mc ${fmt(q.mc, 0)}% \xB7 Fe ${fmt(q.fe, 1)}% \xB7 Co ${fmt(q.co)}% \xB7 Cr ${fmt(q.cr, 1)}%`, `CF Ni ${fmt(r.cfNi, 0)}% \xB7 CF Co ${r.cfCo}%`, `Ni ${fmt(r.ni)} + Fe ${fmt(r.fe)} + Co ${fmt(r.co)} + Cr ${fmt(r.cr)} = ${fmt(r.subtotal)}`, `HPM = ${fmt(r.hpm)} USD/wmt`, ...r.value !== null ? [`Value (${fmt(q.volume, 0)} wmt): ${fmt(r.value, 0)} USD`] : []].join(`
`));
    }, setGrade = (g, resetInputs = !0) => {
      (grade = g, root.querySelectorAll("#m-grade button").forEach(b => b.classList.toggle("on", b.dataset.grade === g)), resetInputs && applyDefaults(), calc());
    };
    (root.querySelectorAll("#m-grade button").forEach(b => b.addEventListener("click", () => setGrade(b.dataset.grade))), $("m-reset").addEventListener("click", () => {
      (applyDefaults(), calc());
    }), $("m-period").addEventListener("change", () => {
      (renderHma(), calc());
    }), $("hpm").addEventListener("input", calc), autoFormat(root, {
      "m-ni": 2,
      "m-mc": 0,
      "m-fe": 0,
      "m-co": 2,
      "m-cr": 1,
      "m-vol": 0
    }), $("m-calc").addEventListener("click", () => {
      (calc(), $("m-result").scrollIntoView({
        behavior: "smooth",
        block: "center"
      }));
    }), $("m-copy").addEventListener("click", e => {
      if (!copyTxt) {
        alert("Complete the inputs before copying the result.");
        return;
      }
      copyText(copyTxt, e.currentTarget);
    }), renderHma(), setGrade(grade));
  }
};
export default hpm_default;

