// js/pages/home.js — reconstructed from the published artifact bundle (2026-11-11)
import { fmt, fmtDate, icon, parseNum } from "../ui.js";
import { hbaCard, hmaCard } from "./ref-cards.js";

let MODULES = [{
  href: "#/indeks",
  icon: "mod-index",
  t: "Index Comparison",
  d: "Latest indices, HBA, HMA &amp; comparison"
}, {
  href: "#/kalkulator",
  icon: "mod-calc",
  t: "Calculators",
  d: "Base Price, coal HPB &amp; nickel HPM"
}, {
  href: "#/spek",
  icon: "mod-spec",
  t: "Product Specs",
  d: "Specifications, jetty &amp; logistics"
}, {
  href: "#/sentimen",
  icon: "mod-sentiment",
  t: "Market Sentiment",
  d: "Daily coal market news signal"
}];
let home_default = {
  html({data, rates}) {
    let hba = data.hbaPeriods[0], hma = data.hmaPeriods[0], updated = fmtDate(data.updated);
    return `
      <header class="hdr-brand">
        <span class="eyebrow">MMS RESOURCES \xB7 MARKETING SUPPORT</span>
        <h1>Pocket Tools</h1>
        <p>Quick tools: prices, indices, product specs &amp; market sentiment</p>
      </header>

      <div class="body">
        <section class="stack-12">
          <div class="section-head">
            <h2 class="section-title">Latest references</h2>
            <span class="pill">Last updated: ${updated}</span>
          </div>

          ${hbaCard(hba)}
          ${hmaCard(hma)}

          <div class="card" style="gap:12px">
            <div class="card-head">
              <div class="badge">${icon("fx")}</div>
              <div><div class="t">USD/IDR converter</div>
                <div class="s">Bank Indonesia JISDOR rate \xB7 Rp ${fmt(rates.usd_idr, 0)}</div></div>
            </div>
            <div class="fx-row">
              <div class="field">
                <label for="fx-usd">USD</label>
                <div class="box"><input id="fx-usd" inputmode="decimal" value="1,000.00" /><span class="unit">USD</span></div>
              </div>
              <button class="fx-swap" id="fx-swap" type="button" aria-label="Swap conversion direction">${icon("swap")}</button>
              <div class="field">
                <label for="fx-idr">IDR</label>
                <div class="box"><input id="fx-idr" inputmode="decimal" /><span class="unit">IDR</span></div>
              </div>
            </div>
          </div>
        </section>

        <h2 class="section-title">Modules</h2>
        <div class="mod-grid">
          ${MODULES.map(m => `
            <a class="mod" href="${m.href}">
              <div class="ic">${icon(m.icon, 22)}</div>
              <div class="t">${m.t}</div>
              <div class="d">${m.d}</div>
              <div class="go">Open ${icon("arrow-right", 14)}</div>
            </a>`).join("")}
        </div>

        <p class="foot-note">Last updated: ${updated} \xB7 FX: BI JISDOR ${fmtDate(rates.date)}</p>
      </div>`;
  },
  mount(root, {rates}) {
    let rate = rates.usd_idr, usd = root.querySelector("#fx-usd"), idr = root.querySelector("#fx-idr"), fromUsd = () => {
      let v = parseNum(usd.value);
      idr.value = v === null ? "" : fmt(v * rate, 0);
    }, fromIdr = () => {
      let v = parseNum(idr.value);
      usd.value = v === null ? "" : fmt(v / rate, 2);
    };
    (usd.addEventListener("input", fromUsd), idr.addEventListener("input", fromIdr), usd.addEventListener("blur", () => {
      let v = parseNum(usd.value);
      v !== null && (usd.value = fmt(v, 2));
    }), idr.addEventListener("blur", () => {
      let v = parseNum(idr.value);
      v !== null && (idr.value = fmt(v, 0));
    }), root.querySelector("#fx-swap").addEventListener("click", () => {
      let target = document.activeElement === idr ? usd : idr;
      (target.focus(), target.select());
    }), fromUsd());
  }
};
export default home_default;

