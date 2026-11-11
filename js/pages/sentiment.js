// js/pages/sentiment.js — reconstructed from the published artifact bundle (2026-11-11)
import { header, icon } from "../ui.js";

let CATS = ["Global Supply - Demand", "Regulation Related", "Coal Prices Information"];
let CAT_ID = {
  "Global Supply - Demand": "Global supply & demand",
  "Regulation Related": "Regulation",
  "Coal Prices Information": "Coal prices"
};
let KIND = {
  green: "pos",
  yellow: "warn",
  red: "neg"
};
let HARI = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
let BLN2 = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
let esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
})[c]);
let safeUrl = u => typeof u == "string" && (/^https?:\/\//i).test(u) ? u : null;
let dLong = iso => {
  let d = new Date(iso + "T00:00:00");
  return `${d.getDate()} ${BLN2[d.getMonth()]} ${d.getFullYear()}`;
};
let dDay = iso => HARI[new Date(iso + "T00:00:00").getDay()];
let bar = c => `
  <div class="st-bar" aria-hidden="true">
    ${["green", "yellow", "red"].filter(k => c[k]).map(k => `<i class="${KIND[k]}" style="flex:${c[k]} 0 0"></i>`).join("")}
  </div>`;
let dots = colors => `<span class="st-dots">${colors.map(k => `<i class="st-dot ${KIND[k] || "warn"}"></i>`).join("")}</span>`;
let mixDots = c => dots(["green", "yellow", "red"].filter(k => c[k]).sort((a, b) => c[b] - c[a]));
let empty = () => `
  ${header({
  title: "Market Sentiment",
  subtitle: "Daily coal market signal \xB7 source: Daily Coal Market Brief."
})}
  <div class="body"><div class="soon"><div class="t">No sentiment data yet</div>
  <div class="d">The daily brief summary has not been loaded.</div></div></div>`;
export let sentimentList = {
  html({data}) {
    let briefs = data.sentiment?.briefs || [];
    if (!briefs.length) return empty();
    let [latest2, ...older] = briefs, c = counts(latest2);
    return `
      ${header({
      title: "Market Sentiment",
      subtitle: "Daily coal market signal from Argus &amp; Indonesian media news \xB7 source: Daily Coal Market Brief."
    })}
      <div class="body" style="gap:12px">
        <span class="pill pill-ic">${icon("clock", 14)} Last updated: ${dLong(latest2.date)}</span>

        <a class="st-latest" href="#/sentimen/${latest2.date}">
          <div class="st-row"><span class="st-badge">LATEST</span><span class="st-when">${dDay(latest2.date)} \xB7 ${dLong(latest2.date)}</span></div>
          <div class="st-title">${esc(latest2.signal)}</div>
          <p class="st-net">${esc(latest2.netView)}</p>
          ${bar(c)}
          <div class="st-legend">
            <span><i class="st-dot pos"></i>${c.green} positive</span>
            <span><i class="st-dot warn"></i>${c.yellow} neutral</span>
            <span><i class="st-dot neg"></i>${c.red} negative</span>
          </div>
          <div class="st-more">View ${latest2.points?.length || 0} news points ${icon("chevron-right", 16)}</div>
        </a>

        ${older.length ? '<h2 class="section-title">Previous days</h2>' : ""}
        ${older.map(b => `
          <a class="st-item" href="#/sentimen/${b.date}">
            <div class="l"><span class="d">${dDay(b.date)} \xB7 ${dLong(b.date)}</span><span class="t">${esc(b.signal)}</span></div>
            ${mixDots(counts(b))}
            <span class="chev">${icon("chevron-right", 18)}</span>
          </a>`).join("")}

        <p class="foot-note">Colors = impact on coal prices (analyst view). Last ${briefs.length} briefs.</p>
      </div>`;
  }
};
export let sentimentDetail = {
  html({data, param}) {
    let b = (data.sentiment?.briefs || []).find(x => x.date === param);
    if (!b) return `${header({
      title: "Sentiment",
      back: "#/sentimen"
    })}
        <div class="body"><div class="soon"><div class="t">Brief not found</div>
        <div class="d">No brief for ${esc(param)}.</div></div></div>`;
    let pts = [...b.points || []].sort((a, z) => a.n - z.n), cats = [...CATS, ...new Set(pts.map(p => p.category).filter(c => !CATS.includes(c)))];
    return `
      ${header({
      title: `Sentiment \xB7 ${dLong(b.date)}`,
      back: "#/sentimen",
      subtitle: "Daily market signal and the news points moving coal prices."
    })}
      <div class="body" style="gap:12px">
        <div class="st-signal">
          <span class="e">OVERALL MARKET SIGNAL</span>
          <span class="t">${esc(b.signal)}</span>
          <p>${esc(b.netView)}</p>
        </div>

        <div class="st-key">
          <span><i class="st-dot pos"></i>Positive</span>
          <span><i class="st-dot warn"></i>Neutral</span>
          <span><i class="st-dot neg"></i>Negative</span>
          <span class="sp"></span>
          <span>2 dots = milder level</span>
        </div>

        ${cats.map(cat => {
      let mine = pts.filter(p => p.category === cat);
      return mine.length ? `
            <div class="card-label st-cat"><span class="t">${esc(CAT_ID[cat] || cat)}</span></div>
            ${mine.map(p => {
        let u = safeUrl(p.url);
        return `
                <div class="st-pt">
                  <div class="h"><span class="no">${p.n}</span><span class="tt">${esc(p.headline)}</span>${dots(p.colors || [])}</div>
                  <p class="m">${esc([p.source, p.newsDate].filter(Boolean).join(" \xB7 "))}</p>
                  <div class="b"><p>${esc(p.summary)}</p>
                    ${u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">Read \u2197</a>` : ""}</div>
                </div>`;
      }).join("")}` : "";
    }).join("")}

        <p class="foot-note">Source: Daily Coal Market Brief \xB7 ${dLong(b.date)}. Colors are an analyst judgment; verify figures against the original articles before external use.</p>
      </div>`;
  }
};

function counts(b) {
  let c = {
    green: 0,
    yellow: 0,
    red: 0
  };
  return ((b.points || []).forEach(p => {
    let k = p.colors?.[0];
    (k in c) && c[k]++;
  }), c);
}
