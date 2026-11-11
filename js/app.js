// js/app.js — reconstructed from the published artifact bundle (2026-11-11)
import home_default from "./pages/home.js";
import calc_menu_default from "./pages/calc-menu.js";
import base_price_default from "./pages/base-price.js";
import hpb_default from "./pages/hpb.js";
import hpm_default from "./pages/hpm.js";
import index_compare_default from "./pages/index-compare.js";
import placeholder_default from "./pages/placeholder.js";
import { sentimentDetail, sentimentList } from "./pages/sentiment.js";
import { icon } from "./ui.js";
import { loadData } from "./data.js";

var ROUTES = {
  "/": {
    tab: "home",
    page: home_default
  },
  "/kalkulator": {
    tab: "calc",
    page: calc_menu_default
  },
  "/kalkulator/base-price": {
    tab: "calc",
    page: base_price_default
  },
  "/kalkulator/hpb": {
    tab: "calc",
    page: hpb_default
  },
  "/kalkulator/hpm": {
    tab: "calc",
    page: hpm_default
  },
  "/indeks": {
    tab: "index",
    page: index_compare_default
  },
  "/spek": {
    tab: "spec",
    page: placeholder_default("Product Specs", "Waiting for product specification data.")
  },
  "/sentimen": {
    tab: "sentiment",
    page: sentimentList
  }
}, TABS = [{
  id: "home",
  href: "#/",
  label: "Home",
  icon: "nav-home"
}, {
  id: "calc",
  href: "#/kalkulator",
  label: "Calculators",
  icon: "nav-calc"
}, {
  id: "index",
  href: "#/indeks",
  label: "Indices",
  icon: "nav-index"
}, {
  id: "spec",
  href: "#/spek",
  label: "Specs",
  icon: "nav-spec"
}, {
  id: "sentiment",
  href: "#/sentimen",
  label: "Sentiment",
  icon: "nav-sentiment"
}];
function renderNav(active) {
  document.getElementById("nav").innerHTML = TABS.map(t => `<a href="${t.href}" class="${t.id === active ? "active" : ""}"
              ${t.id === active ? 'aria-current="page"' : ""}>
              ${icon(t.icon, 22)}<span>${t.label}</span></a>`).join("");
}
async function render() {
  let path = location.hash.replace(/^#/, "") || "/", route = ROUTES[path], param = null, m = !route && path.match(/^\/sentimen\/([\w-]+)$/);
  (m && (route = {
    tab: "sentiment",
    page: sentimentDetail
  }, param = m[1]), route = route || ROUTES["/"]);
  let view = document.getElementById("view"), ctx;
  try {
    ctx = await loadData();
  } catch {
    let msg = window.claude?.use ? "Reference data could not be loaded. Make sure you are signed in to Claude and this artifact has been shared with you, then reload." : "Open via Live Server (not by double-clicking the file).";
    view.innerHTML = `<div class="body"><div class="soon"><div class="t">Data failed to load</div>
      <div class="d">${msg}</div></div></div>`;
    return;
  }
  (ctx = {
    ...ctx,
    param
  }, view.innerHTML = route.page.html(ctx), route.page.mount?.(view, ctx), renderNav(route.tab), window.scrollTo(0, 0));
}
window.addEventListener("hashchange", render);
render();
