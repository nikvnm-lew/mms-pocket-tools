// js/pages/placeholder.js — reconstructed from the published artifact bundle (2026-11-11)
import { comingSoon, header } from "../ui.js";

let placeholder_default = (title, when, back) => ({
  html: () => `
    ${header({
    title,
    back
  })}
    <div class="body">${comingSoon(title, when)}</div>`
});
export default placeholder_default;

