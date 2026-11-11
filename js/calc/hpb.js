// js/calc/hpb.js — reconstructed from the published artifact bundle (2026-11-11)
import { legPrice } from "./base-price.js";

let mFactor = (ref, tm) => 100 - ref / (((100 - ref) / (100 - tm) * tm + (100 - ref)) / 100);
let penalty = (ts, tsRef, ash, ashRef) => (ts - tsRef) * 4 + (ash - ashRef) * 0.4;
let FORMULAS = {
  HPB_6000: (h, {gcv, tm, ts, ash}) => h * (gcv / 6322) * ((100 - tm) / (100 - 12.26)) - penalty(ts, 0.66, ash, 7.94),
  HPB_5300: (h, {gcv, tm, ts, ash}) => h * (gcv / 5300) * ((100 - tm) / (100 - 21.32)) - penalty(ts, 0.75, ash, 6.04),
  HPB_4100: (h, {gcv, tm, ts, ash}) => h * (gcv / 4100) * ((100 - tm) / (100 - 35.73)) - penalty(ts, 0.23, ash, 3.9),
  HPB_3400: (h, {gcv, tm, ts, ash}) => h * (gcv / 4100) * ((100 - tm) / mFactor(35.73, tm)) - penalty(ts, 0.23, ash, 3.9),
  HPB_Sub3400: (h, {gcv, tm, ts, ash}) => h * (gcv / 3400) * ((100 - tm) / mFactor(44.3, tm)) - penalty(ts, 0.24, ash, 3.88)
};

export function detectRule(gcv) {
  return !gcv || gcv <= 0 ? null : gcv > 6e3 ? {
    formula: "HPB_6000",
    hbaKey: "hba",
    label: "HBA",
    range: "GCV > 6,000"
  } : gcv >= 5300 ? {
    formula: "HPB_5300",
    hbaKey: "hba1",
    label: "HBA I",
    range: "GCV 5,300 \u2013 6,000"
  } : gcv > 4100 ? {
    formula: "HPB_4100",
    hbaKey: "hba2",
    label: "HBA II",
    range: "GCV 4,100 \u2013 5,300"
  } : gcv > 3400 ? {
    formula: "HPB_3400",
    hbaKey: "hba3",
    label: "HBA III",
    range: "GCV 3,400 \u2013 4,100"
  } : {
    formula: "HPB_Sub3400",
    hbaKey: "hba3",
    label: "HBA III",
    range: "GCV \u2264 3,400"
  };
}
function hpbCap(cap, {gcv, tm, ts, ash}) {
  if (gcv > 4200) return cap * (gcv / 6322) * ((100 - tm) / 92) - penalty(ts, 0.8, ash, 15);
  let m35 = 100 - 8 / ((92 / 65 * 35 + 92) / 100), mTm = 100 - 8 / ((92 / (100 - tm) * tm + 92) / 100), core = cap * (4200 / 6322) * (65 / m35) * (gcv / 4200) * ((100 - tm) / 65) * m35 / mTm;
  return tm < 40 ? core - penalty(ts, 0.8, ash, 15) : core;
}
export function calcHpb(mode3, q, hba) {
  if (!q.gcv || q.tm === null || q.ts === null || q.ash === null) return null;
  if (mode3 === "CAP70" || mode3 === "CAP90") {
    let cap = mode3 === "CAP70" ? 70 : 90;
    return {
      hpb: hpbCap(cap, q),
      formula: `HPB_CAP ${cap}`,
      hbaUsed: cap,
      label: `HBA CAP ${cap}`
    };
  }
  let rule = detectRule(q.gcv), h = hba[rule.hbaKey];
  return h ? {
    hpb: FORMULAS[rule.formula](h, q),
    formula: rule.formula,
    hbaUsed: h,
    label: rule.label,
    rule
  } : null;
}
export function royaltyRate({permit, mode: mode3, hba, gcv}) {
  let cap = mode3 === "CAP70" || mode3 === "CAP90", f = n => n.toLocaleString("en-US");
  if (permit === "IUPK") {
    if (cap) return {
      rate: 14,
      note: "IUPK, HBA CAP"
    };
    let bands = [[70, 15], [120, 18], [140, 19], [160, 22], [180, 25]], lo = null;
    for (let [hi, r] of bands) {
      if (hba < hi) return {
        rate: r,
        note: `IUPK, ${lo === null ? "" : `${lo} \u2264 `}HBA < ${hi}`
      };
      lo = hi;
    }
    return {
      rate: 28,
      note: "IUPK, HBA \u2265 180"
    };
  }
  let [band, rates] = gcv <= 4200 ? [`GCV \u2264 ${f(4200)}`, [6, 5, 6, 9]] : gcv < 5200 ? [`${f(4200)} < GCV < ${f(5200)}`, [8.5, 7, 8.5, 11.5]] : [`GCV \u2265 ${f(5200)}`, [11.5, 9.5, 11.5, 13.5]];
  return cap ? {
    rate: rates[0],
    note: `IUP OP, ${band}, HBA CAP`
  } : hba < 70 ? {
    rate: rates[1],
    note: `IUP OP, ${band}, HBA < 70`
  } : hba < 90 ? {
    rate: rates[2],
    note: `IUP OP, ${band}, 70 \u2264 HBA < 90`
  } : {
    rate: rates[3],
    note: `IUP OP, ${band}, HBA \u2265 90`
  };
}
export function adjFromFormula({legs, cv, gcv}) {
  let prices = legs.map(l => legPrice({
    ...l,
    contractCv: cv
  }));
  if (!cv || !gcv || prices.includes(null)) return {
    base: null,
    factor: null,
    adj: null,
    cv
  };
  let base = prices.reduce((s, p) => s + p, 0), factor = gcv / cv;
  return {
    base,
    factor,
    adj: base * factor,
    cv
  };
}
