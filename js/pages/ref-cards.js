// js/pages/ref-cards.js — reconstructed from the published artifact bundle (2026-11-11)
import { fmt, hbaPeriodLabel, icon } from "../ui.js";

let hbaTile = (k, v, n) => `
  <div class="tile-dark"><span class="k">${k}</span><span class="v">${fmt(v)}</span><span class="n">${n}</span></div>`;
let hmaTile = (k, v) => `
  <div class="tile-light"><span class="k">${k}</span><span class="v">${fmt(v)}</span></div>`;
export let hbaCard = hba => `
  <div class="card dark">
    <div class="card-head">
      <div class="badge">${icon("hba")}</div>
      <div><div class="t">Coal Reference Price</div><div class="s">HBA \xB7 USD/ton \xB7 ${hbaPeriodLabel(hba.date)}</div></div>
    </div>
    <div class="tile-grid">
      ${hbaTile("HBA", hba.hba, "GCV &gt; 6,000")}
      ${hbaTile("HBA I", hba.hba1, "5,300 \u2013 6,000")}
      ${hbaTile("HBA II", hba.hba2, "4,100 \u2013 5,300")}
      ${hbaTile("HBA III", hba.hba3, "\u2264 4,100")}
    </div>
  </div>`;
export let hmaCard = hma => `
  <div class="card">
    <div class="card-head">
      <div class="badge">${icon("hma")}</div>
      <div><div class="t">Mineral Reference Price</div><div class="s">HMA nickel &amp; associated minerals \xB7 USD \xB7 ${hbaPeriodLabel(hma.date)}</div></div>
    </div>
    <div class="hma-main">
      <div class="lbl"><span class="k">Nickel (Ni)</span><span class="n">Main HPM reference</span></div>
      <span class="v">${fmt(hma.ni)}</span>
    </div>
    <div class="tile-row">
      ${hmaTile("Iron (Fe)", hma.fe)}
      ${hmaTile("Cobalt (Co)", hma.co)}
      ${hmaTile("Chromium (Cr)", hma.cr)}
    </div>
  </div>`;

