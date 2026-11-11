// js/calc/hpm.js — reconstructed from the published artifact bundle (2026-11-11)

export let DEFAULTS = {
  SAPROLITE: {
    label: "Saprolite",
    fe: 23,
    co: 0.05,
    cr: 1,
    mc: 35,
    ni: 1.5
  },
  LIMONITE: {
    label: "Limonite",
    fe: 38,
    co: 0.1,
    cr: 2,
    mc: 40,
    ni: 1.2
  }
};

function conversionFactors(ni) {
  let n = Math.round(ni * 1e4) / 1e4;
  return n > 1.2 ? {
    cfNi: 30 - (1.6 - n) * 10,
    cfCo: 30,
    band: "above"
  } : {
    cfNi: Math.max(0, 14 - (1.2 - n) * 10),
    cfCo: 17,
    band: "below"
  };
}
export function calcHpm(q, hma) {
  if ([q.ni, q.mc, q.fe, q.co, q.cr, hma?.ni, hma?.fe, hma?.co, hma?.cr].some(v => v == null || isNaN(v))) return null;
  let {cfNi, cfCo, band} = conversionFactors(q.ni), ni = cfNi / 100 * hma.ni * (q.ni / 100), feZero = q.fe > 35, fe = feZero ? 0 : q.fe / 100 * 0.3 * hma.fe * 100, coZero = q.co < 0.05, co = coZero ? 0 : q.co / 100 * (cfCo / 100) * hma.co, cr = q.cr / 100 * 0.1 * hma.cr * 100, subtotal = ni + fe + co + cr, hpm = (1 - q.mc / 100) * subtotal;
  return {
    cfNi,
    cfCo,
    band,
    ni,
    fe,
    co,
    cr,
    feZero,
    coZero,
    subtotal,
    hpm,
    value: q.volume ? hpm * q.volume : null
  };
}
