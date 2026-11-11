// js/ui.js — reconstructed from the published artifact bundle (2026-11-11)

export let icon = (name, size = 18) => {
  let u = `url('assets/icons/${name}.svg')`;
  return `<i class="icon" style="--s:${size}px;-webkit-mask-image:${u};mask-image:${u}" aria-hidden="true"></i>`;
};
export let fmt = (v, dec = 2) => v == null || isNaN(v) ? "-" : Number(v).toLocaleString("en-US", {
  minimumFractionDigits: dec,
  maximumFractionDigits: dec
});
export let fmtDate = iso => {
  if (!iso) return "-";
  let d = new Date(iso + "T00:00:00"), m = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getMonth()];
  return `${String(d.getDate()).padStart(2, "0")}-${m}-${d.getFullYear()}`;
};
export let hbaPeriodLabel = iso => {
  let d = new Date(iso + "T00:00:00");
  return `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getMonth()]} ${d.getFullYear()} \xB7 Period ${d.getDate() >= 15 ? "II" : "I"} (${fmtDate(iso)})`;
};
export let parseNum = s => {
  let n = parseFloat(String(s).replace(/,/g, ""));
  return isNaN(n) ? null : n;
};
export let header = ({title, subtitle, back}) => `
  <header class="hdr">
    <div class="title">
      ${back ? `<a class="back" href="${back}" aria-label="Back">${icon("back", 22)}</a>` : ""}
      <h1>${title}</h1>
    </div>
    ${subtitle ? `<p>${subtitle}</p>` : ""}
  </header>`;
export let numField = (id, label, unit = "USD/t", value = "") => `
  <div class="field">
    <label for="${id}" id="${id}-label">${label}</label>
    <div class="box"><input id="${id}" inputmode="decimal" autocomplete="off" value="${value}" />
      ${unit ? `<span class="unit">${unit}</span>` : ""}</div>
  </div>`;
export let selectField = (id, label, options, value) => `
  <div class="field">
    <label for="${id}">${label}</label>
    <div class="box select"><select id="${id}">
      ${options.map(o => `<option value="${o.value}" ${o.value === value ? "selected" : ""}>${o.label}</option>`).join("")}
    </select>${icon("chevron-down", 16)}</div>
  </div>`;
export let num = (root, id) => parseNum(root.querySelector("#" + id)?.value ?? "");
export let val = (root, id) => root.querySelector("#" + id)?.value;
export let autoFormat = (root, decimalsById) => {
  for (let [id, dec] of Object.entries(decimalsById)) {
    let el = root.querySelector("#" + id);
    el?.addEventListener("blur", () => {
      let v = parseNum(el.value);
      v !== null && (el.value = fmt(v, dec));
    });
  }
};
export let comingSoon = (title, when) => `
  <div class="soon">
    <div class="t">${title} is under construction</div>
    <div class="d">${when}</div>
  </div>`;

export async function copyText(text, btn) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    let ta = Object.assign(document.createElement("textarea"), {
      value: text
    });
    (document.body.append(ta), ta.select(), document.execCommand("copy"), ta.remove());
  }
  if (btn) {
    let old = btn.innerHTML;
    (btn.innerHTML = `${icon("check-circle", 16)} Copied`, setTimeout(() => btn.innerHTML = old, 1500));
  }
}
