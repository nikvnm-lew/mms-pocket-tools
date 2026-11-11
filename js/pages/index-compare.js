// js/pages/index-compare.js — reconstructed from the published artifact bundle (2026-11-11)
import { fmt, fmtDate, header, icon } from "../ui.js";
import { INDICES, indexInfo } from "../calc/base-price.js";
import { hbaCard, hmaCard } from "./ref-cards.js";

let COLORS = ["var(--orange)", "var(--ink)", "#a7a9ac"];
let MAX_SEL = 3;
let RANGES = [{
  id: 4,
  label: "4W",
  cap: "last 4 weeks"
}, {
  id: 8,
  label: "8W",
  cap: "last 8 weeks"
}, {
  id: 13,
  label: "3M",
  cap: "last 3 months"
}, {
  id: 26,
  label: "6M",
  cap: "last 6 months"
}];
let BLN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
let short = iso => {
  let d = new Date(iso + "T00:00:00");
  return `${d.getDate()} ${BLN[d.getMonth()]}`;
};
let selected = ["ICI2", "ICI3", "NEWC"];
let range = 8;
let signed2 = v => (v > 0 ? "+" : "") + fmt(v);
let deltaCls = v => v > 0 ? "up" : v < 0 ? "down" : "";
let index_compare_default = {
  html({data}) {
    let hist = data.indexHistory, hba = data.hbaPeriods[0], hma = data.hmaPeriods[0], refDate = [hba.date, hma.date].sort().pop();
    if (!hist || !hist.dates?.length) return `${header({
      title: "Index Comparison",
      subtitle: "Latest indices, HBA &amp; HMA, and index-to-index comparison."
    })}
        <div class="body"><div class="soon"><div class="t">Index data not available</div>
        <div class="d">Weekly index history has not been loaded.</div></div>${hbaCard(hba)}${hmaCard(hma)}</div>`;
    let list = INDICES.map(i => ({
      ...i,
      ...latest(hist, i.code)
    })).filter(i => i.last !== void 0 && i.last !== null);
    return `
      ${header({
      title: "Index Comparison",
      subtitle: "Latest indices, HBA &amp; HMA, and index-to-index comparison."
    })}
      <div class="body" style="gap:12px" id="ic">
        <span class="pill pill-ic">${icon("clock", 14)} Last updated: ${fmtDate(hist.asOf)}</span>

        <div class="card form">
          <div class="card-label"><span class="t">Index comparison</span></div>
          <p class="ic-hint" id="ic-hint">Pick 2\u20133 indices to compare</p>
          <div class="ic-chips" id="ic-chips"></div>
          <div class="seg seg-sm" id="ic-range">
            ${RANGES.map(r => `<button type="button" data-n="${r.id}">${r.label}</button>`).join("")}
          </div>
          <div class="ic-chart" id="ic-chart"></div>
          <p class="ic-read" id="ic-read"></p>
          <p class="ic-cap" id="ic-cap"></p>
          <div class="ic-table" id="ic-table"></div>
          <p class="ic-cap">The USD/1,000 kcal column = price \xF7 (basis GCV/1,000), to compare indices with different calorific values.</p>
        </div>

        <div class="card form">
          <div class="card-label"><span class="t">Coal indices \xB7 ${fmtDate(hist.asOf)}</span></div>
          ${list.map((i, k) => `
            ${k ? '<div class="ic-sep"></div>' : ""}
            <div class="ic-item">
              <div class="l"><span class="n">${i.label}</span><span class="g">${fmt(i.gcv, 0)} GAR</span></div>
              <div class="r"><span class="v">${fmt(i.last)}</span>
                ${i.wow === null ? "" : `<span class="d ${deltaCls(i.wow)}">${i.wow > 0 ? "\u25B2" : i.wow < 0 ? "\u25BC" : "\u25A0"} ${signed2(i.wow)}</span>`}</div>
            </div>`).join("")}
        </div>

        <div class="stack-12">
          <div class="card-label"><span class="t">Regulatory reference prices \xB7 ${fmtDate(refDate).toUpperCase()}</span></div>
          ${hbaCard(hba)}
          ${hmaCard(hma)}
        </div>

        <p class="foot-note">Indices: Friday print ${fmtDate(hist.asOf)} (MAVIS) \xB7 HBA &amp; HMA: latest ESDM decree</p>
      </div>`;
  },
  mount(root, {data}) {
    let hist = data.indexHistory;
    if (!hist || !hist.dates?.length) return;
    let $ = id => root.querySelector("#" + id), available = INDICES.filter(i => latest(hist, i.code));
    selected = selected.filter(c => available.some(i => i.code === c));
    let chart = null, renderChips = () => {
      let ordered = [...selected.map(c => available.find(i => i.code === c)), ...available.filter(i => !selected.includes(i.code))];
      ($("ic-chips").innerHTML = ordered.map(i => {
        let k = selected.indexOf(i.code), full = k < 0 && selected.length >= MAX_SEL;
        return k >= 0 ? `<button type="button" class="ic-chip on" data-code="${i.code}" style="--c:${COLORS[k]}" aria-pressed="true">
               <i class="dot"></i>${i.label}</button>` : `<button type="button" class="ic-chip" data-code="${i.code}" aria-pressed="false" ${full ? "disabled" : ""}>
               ${icon("plus", 12)}${i.label}</button>`;
      }).join(""), $("ic-hint").textContent = selected.length >= MAX_SEL ? "Up to 3 indices. Tap a selected index to remove it." : "Pick 2\u20133 indices to compare");
    }, readout = i => {
      if (!chart || !chart.dates.length) return;
      let svg = $("ic-chart").querySelector("svg"), guide = svg.querySelector(".ic-guide");
      (guide.setAttribute("x1", chart.x(i)), guide.setAttribute("x2", chart.x(i)), guide.removeAttribute("hidden"), svg.querySelectorAll(".ic-dot").forEach(c => {
        let v = chart.lines[+c.dataset.k][i];
        if (v == null) {
          c.setAttribute("hidden", "");
          return;
        }
        (c.setAttribute("cx", chart.x(i)), c.setAttribute("cy", chart.y(v)), c.removeAttribute("hidden"));
      }), $("ic-read").innerHTML = `<b>${fmtDate(chart.dates[i])}</b> \xB7 ` + selected.map((c, k) => {
        let v = chart.lines[k][i];
        return `<span style="color:${COLORS[k]}">\u25CF</span> ${indexInfo(c).label} ${v == null ? "\u2013" : fmt(v)}`;
      }).join(" \xB7 "));
    }, renderChart = () => {
      let width = Math.max(240, $("ic-chart").clientWidth || 326);
      if ((chart = chartSvg(hist, selected, range, width), $("ic-chart").innerHTML = chart.svg || '<p class="ic-cap">Pick at least one index.</p>', !chart.svg)) {
        $("ic-read").textContent = "";
        return;
      }
      readout(chart.dates.length - 1);
      let svg = $("ic-chart").querySelector("svg"), pick = e => {
        let r = svg.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * width, best = 0;
        (chart.dates.forEach((_, i) => {
          Math.abs(chart.x(i) - px) < Math.abs(chart.x(best) - px) && (best = i);
        }), readout(best));
      };
      (svg.addEventListener("pointermove", pick), svg.addEventListener("pointerdown", pick));
    }, renderTable = () => {
      let cap = RANGES.find(r => r.id === range).cap;
      ($("ic-table").innerHTML = `
        <div class="tr th"><span>Index</span><span>Latest</span><span>\u0394 WoW</span><span>/1,000 kcal</span></div>
        ${selected.map((c, k) => {
        let info = indexInfo(c), l = latest(hist, c);
        return `<div class="tr"><span class="n"><i class="dot" style="--c:${COLORS[k]}"></i>${info.label}</span>
            <span class="b">${fmt(l.last)}</span>
            <span class="${deltaCls(l.wow)}">${l.wow === null ? "\u2013" : signed2(l.wow)}</span>
            <span>${fmt(l.last / (info.gcv / 1e3))}</span></div>`;
      }).join("")}`, $("ic-cap").textContent = `USD/t \xB7 ${cap} \xB7 tap the chart to see values by date`);
    }, renderAll = () => {
      (renderChips(), renderChart(), renderTable(), root.querySelectorAll("#ic-range button").forEach(b => b.classList.toggle("on", +b.dataset.n === range)));
    };
    ($("ic-chips").addEventListener("click", e => {
      let b = e.target.closest(".ic-chip");
      if (!b || b.disabled) return;
      let c = b.dataset.code;
      (selected = selected.includes(c) ? selected.filter(x => x !== c) : [...selected, c].slice(0, MAX_SEL), renderAll());
    }), $("ic-range").addEventListener("click", e => {
      let b = e.target.closest("button");
      b && (range = +b.dataset.n, renderAll());
    }));
    let rz;
    (window.addEventListener("resize", () => {
      (clearTimeout(rz), rz = setTimeout(() => root.isConnected && $("ic-chart") && renderAll(), 150));
    }), renderAll());
  }
};
export default index_compare_default;

function latest(hist, code) {
  let s = hist.series[code] || [], i = s.length - 1;
  for (; i >= 0 && (s[i] === null || s[i] === void 0); ) i--;
  if (i < 0) return null;
  let prev = i > 0 ? s[i - 1] : null;
  return {
    last: s[i],
    wow: prev == null ? null : s[i] - prev,
    date: hist.dates[i]
  };
}
function niceTicks(min, max, count = 5) {
  let raw = (max - min || 1) / (count - 1), mag = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s >= raw), lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step, ticks = [];
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(Math.round(v * 100) / 100);
  return ticks;
}
function chartSvg(hist, codes, n, width) {
  let start = Math.max(0, hist.dates.length - (n + 1)), dates = hist.dates.slice(start), lines = codes.map(c => (hist.series[c] || []).slice(start)), vals = lines.flat().filter(v => v != null);
  if (!vals.length || dates.length < 2) return {
    svg: "",
    dates,
    lines,
    x: () => 0
  };
  let ticks = niceTicks(Math.min(...vals), Math.max(...vals)), lo = ticks[0], hi = ticks[ticks.length - 1], w = width - 26 - 6, h = 152, x = i => 26 + w * i / (dates.length - 1), y = v => 6 + h - h * (v - lo) / (hi - lo || 1), grid = ticks.map(t => `
    <line x1="26" x2="${width - 6}" y1="${y(t)}" y2="${y(t)}" class="ic-grid" />
    <text x="0" y="${y(t) + 3}" class="ic-axis">${fmt(t, t % 1 ? 1 : 0)}</text>`).join(""), xIdx = [...new Set([0, Math.round((dates.length - 1) / 3), Math.round(2 * (dates.length - 1) / 3), dates.length - 1])], xLbl = xIdx.map((i, k) => `<text x="${x(i)}" y="173" class="ic-axis"
      text-anchor="${k === 0 ? "start" : k === xIdx.length - 1 ? "end" : "middle"}">${short(dates[i])}</text>`).join(""), paths = lines.map((s, k) => {
    let d = "", pen = !1;
    return (s.forEach((v, i) => {
      if (v == null) {
        pen = !1;
        return;
      }
      (d += `${pen ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`, pen = !0);
    }), `<path d="${d}" fill="none" stroke="${COLORS[k]}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />`);
  }).join("");
  return {
    svg: `<svg class="ic-svg" viewBox="0 0 ${width} 176" width="100%" height="176" role="img"
      aria-label="Comparison chart of ${codes.map(c => indexInfo(c).label).join(", ")}">
      ${grid}${xLbl}${paths}
      <line class="ic-guide" x1="0" x2="0" y1="6" y2="${6 + h}" hidden />
      ${lines.map((_, k) => `<circle class="ic-dot" data-k="${k}" r="3.5" fill="${COLORS[k]}" hidden />`).join("")}
    </svg>`,
    dates,
    lines,
    x,
    y
  };
}
