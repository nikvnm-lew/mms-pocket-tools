// js/pages/calc-menu.js — reconstructed from the published artifact bundle (2026-11-11)
import { fmtDate, header, icon } from "../ui.js";

let ITEMS = [{
  href: "#/kalkulator/base-price",
  icon: "menu-base-price",
  t: "Base Price",
  d: "Single / blended 2 index \u2192 base price &amp; FOB MV equivalent"
}, {
  href: "#/kalkulator/hpb",
  icon: "menu-hpb",
  t: "Coal HPB",
  d: "Auto HBA \u2192 HPB &amp; royalty estimate"
}, {
  href: "#/kalkulator/hpm",
  icon: "menu-hpm",
  t: "Nickel HPM",
  d: "Auto HMA \u2192 saprolite &amp; limonite HPM (WMT)"
}];
let calc_menu_default = {
  html({data}) {
    return `
      ${header({
      title: "Calculators",
      subtitle: "Choose a calculator."
    })}
      <div class="body" style="gap:12px">
        ${ITEMS.map(m => `
          <a class="menu" href="${m.href}">
            <div class="ic">${icon(m.icon, 24)}</div>
            <div class="txt"><span class="t">${m.t}</span><span class="d">${m.d}</span></div>
            <span class="chev">${icon("chevron-right", 20)}</span>
          </a>`).join("")}
        <div class="info">
          ${icon("info", 16)}
          <p>HBA &amp; HMA are pre-filled from the latest data (${fmtDate(data.updated)}). Inputs are not saved.</p>
        </div>
      </div>`;
  }
};
export default calc_menu_default;

