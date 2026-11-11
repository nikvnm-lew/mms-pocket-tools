// js/calc/incoterm.js — reconstructed from the published artifact bundle (2026-11-11)

export let INCOTERMS = [{
  code: "FOB_MV",
  label: "FOB MV"
}, {
  code: "FOB_B",
  label: "FOB Barge"
}, {
  code: "FAS",
  label: "FAS"
}, {
  code: "CIF_MV",
  label: "CIF MV"
}, {
  code: "CIF_B",
  label: "CIF Barge"
}];
export let incotermLabel = c => INCOTERMS.find(i => i.code === c)?.label || c;
export let COST_DEFS = {
  ocean: {
    label: "Ocean freight",
    unit: "USD/t"
  },
  bargeDest: {
    label: "Barge freight to destination",
    unit: "USD/t"
  },
  insPct: {
    label: "Insurance",
    unit: "% \xD7 CIF"
  },
  barging: {
    label: "Barging jetty \u2192 anchorage",
    unit: "USD/t"
  },
  tranship: {
    label: "Transhipment",
    unit: "USD/t"
  }
};
export let FOBMV_FIELDS = {
  FOB_MV: [],
  FAS: ["tranship"],
  FOB_B: ["barging", "tranship"],
  CIF_MV: ["ocean", "insPct"],
  CIF_B: ["bargeDest", "insPct", "barging", "tranship"]
};
export let FOBMV_NOTES = {
  FOB_MV: "FOB MV contract: the base price is already FOB MV.",
  FAS: "FAS \u2192 FOB MV: add transhipment.",
  FOB_B: "FOB Barge \u2192 FOB MV: add barging &amp; transhipment.",
  CIF_MV: "CIF MV \u2192 FOB MV: deduct ocean freight &amp; insurance.",
  CIF_B: "CIF Barge \u2192 FOB MV: deduct barge freight to destination &amp; insurance, then add barging &amp; transhipment."
};
export let ROYALTY_FIELDS = {
  FOB_MV: ["barging", "tranship"],
  FAS: ["barging"],
  FOB_B: [],
  CIF_MV: ["ocean", "insPct", "barging", "tranship"],
  CIF_B: ["bargeDest", "insPct"]
};
export let ROYALTY_NOTES = {
  FOB_MV: "FOB MV: royalty deductions = barging + transhipment.",
  FAS: "FAS: royalty deduction = barging.",
  FOB_B: "FOB Barge: no royalty deductions.",
  CIF_MV: "CIF MV: HPB + ocean freight + insurance is compared with the CIF sales price, then ocean freight, insurance, barging &amp; transhipment are deducted.",
  CIF_B: "CIF Barge: HPB + barge freight to destination + insurance is compared with the CIF sales price, then barge freight &amp; insurance are deducted."
};
let HPB_UPLIFT_FIELDS = {
  FOB_MV: [],
  FAS: [],
  FOB_B: [],
  CIF_MV: ["ocean", "insPct"],
  CIF_B: ["bargeDest", "insPct"]
};

export function fobMvEquivalent(incoterm, price, costs = {}) {
  if (price == null) return {
    fobmv: null,
    items: []
  };
  let c = k => costs[k] || 0, L = k => COST_DEFS[k].label, items = [], ins = () => items.push([`Insurance (${c("insPct")}% \xD7 CIF)`, -(c("insPct") / 100) * price]);
  switch (incoterm) {
    case "FAS":
      items.push([L("tranship"), c("tranship")]);
      break;
    case "FOB_B":
      items.push([L("barging"), c("barging")], [L("tranship"), c("tranship")]);
      break;
    case "CIF_MV":
      (items.push([L("ocean"), -c("ocean")]), ins());
      break;
    case "CIF_B":
      (items.push([L("bargeDest"), -c("bargeDest")]), ins(), items.push([L("barging"), c("barging")], [L("tranship"), c("tranship")]));
      break;
  }
  return {
    fobmv: items.reduce((s, [, v]) => s + v, price),
    items
  };
}
export function royaltyBase(incoterm, hpb, adjPrice, costs = {}) {
  let c = k => costs[k] || 0, freightToCif = c("ocean") * HPB_UPLIFT_FIELDS[incoterm].includes("ocean") + c("bargeDest") * HPB_UPLIFT_FIELDS[incoterm].includes("bargeDest"), insOn = adjPrice != null ? {
    value: adjPrice,
    label: "sales price"
  } : {
    value: hpb + freightToCif,
    label: "HPB CIF"
  }, amount = k => k === "insPct" ? c("insPct") / 100 * insOn.value : c(k), label = k => k === "insPct" ? `Insurance (${c("insPct")}% \xD7 ${insOn.label})` : COST_DEFS[k].label, uplift = HPB_UPLIFT_FIELDS[incoterm].map(k => [label(k), amount(k)]), hpbAt = uplift.reduce((s, [, v]) => s + v, hpb), deductions = ROYALTY_FIELDS[incoterm].map(k => [label(k), amount(k)]), totalDeduction = deductions.reduce((s, [, v]) => s + v, 0), top = adjPrice == null ? hpbAt : Math.max(hpbAt, adjPrice);
  return {
    uplift,
    hpbAt,
    deductions,
    totalDeduction,
    top,
    base: top - totalDeduction
  };
}
