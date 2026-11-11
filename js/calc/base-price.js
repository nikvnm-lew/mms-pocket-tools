// js/calc/base-price.js — reconstructed from the published artifact bundle (2026-11-11)

export let INDICES = [{
  code: "NEWC",
  label: "NEWC",
  gcv: 6322
}, {
  code: "ICI1",
  label: "ICI 1",
  gcv: 6500
}, {
  code: "ICI2",
  label: "ICI 2",
  gcv: 5800
}, {
  code: "ICI3",
  label: "ICI 3",
  gcv: 5e3
}, {
  code: "ICI4",
  label: "ICI 4",
  gcv: 4200
}, {
  code: "ICI5",
  label: "ICI 5",
  gcv: 3400
}, {
  code: "M42",
  label: "M42",
  gcv: 4200
}, {
  code: "M50",
  label: "M50",
  gcv: 5e3
}, {
  code: "M58",
  label: "M58",
  gcv: 5800
}];
export let indexInfo = code => INDICES.find(i => i.code === code);
let signed = (type, value) => type === "DISCOUNT" ? -value : value;

export function legPrice({weight = 100, index, value, pdType, pdValue, contractCv, position}) {
  let typ = indexInfo(index)?.gcv;
  if (!typ || !contractCv || value === null || value === void 0) return null;
  let w = weight / 100, pd = signed(pdType, pdValue || 0);
  return position === "AFTER" ? w * (value * contractCv / typ + pd) : w * (value + pd) * contractCv / typ;
}
export function legFormula({weight = 100, index, pdType, pdValue, contractCv, position}, f) {
  let info = indexInfo(index), sign = pdType === "DISCOUNT" ? "\u2212" : "+", pd = f(pdValue || 0, 2), cv = f(contractCv || 0, 0), typ = f(info?.gcv || 0, 0), core = position === "AFTER" ? `(${info?.label} \xD7 ${cv} / ${typ}) ${sign} ${pd}` : `(${info?.label} ${sign} ${pd}) \xD7 ${cv} / ${typ}`;
  return weight === 100 ? core : `(${weight}% \xD7 ${position === "AFTER" ? `(${core})` : core})`;
}
