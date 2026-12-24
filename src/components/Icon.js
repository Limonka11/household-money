import { html } from "../../vendor/preact-htm.js";

/** Based on Lucide shapes (ISC licence, lucide.dev). A "cut" is drawn in the card colour, on top of a solid shape. */
const SHAPES = {
  basket: html`<path class="solid" d="m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.6-7.4z" /><path d="M2.5 11h19M5.5 10.5 9 4M18.5 10.5 15 4" /><path class="cut" d="M9.5 14v2.5M14.5 14v2.5" />`,
  receipt: html`<path class="solid" d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z" /><path class="cut" d="M15 8H9M15 12H9M12 16H9" />`,
  utensils: html`<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15v7" /><path class="solid" d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2z" />`,
  car: html`<path class="solid" d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1z" /><path class="cut" d="M5.5 11.5h8M9.5 8.5v3" /><circle class="solid cut" cx="7" cy="17.5" r="2.8" /><circle class="solid cut" cx="17" cy="17.5" r="2.8" />`,
  baby: html`<circle class="solid" cx="12" cy="12" r="9" /><path class="cut" d="M9.5 15.5c.7.6 1.6.9 2.5.9s1.8-.3 2.5-.9M9 11h.01M15 11h.01M12 3c1.6.3 2 1.3 1.6 2.6" />`,
  heart: html`<path class="solid" d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5" /><path class="cut" d="M12 9v6M9 12h6" />`,
  ticket: html`<path class="solid" d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" /><path class="cut" d="M13 8v.5M13 11.75v.5M13 15.5v.5" />`,
  dots: html`<circle class="solid" cx="12" cy="12" r="9" /><path class="cut" d="M8 12h.01M12 12h.01M16 12h.01" />`,
  banknote: html`<rect class="solid" x="2" y="6" width="20" height="12" rx="2" /><circle class="cut" cx="12" cy="12" r="2.2" /><path class="cut" d="M6 12h.01M18 12h.01" />`,
  erase: html`<path class="solid" d="M10 5a2 2 0 0 0-1.344.519l-6.328 5.74a1 1 0 0 0 0 1.481l6.328 5.741A2 2 0 0 0 10 19h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z" /><path class="cut" d="m12 9.5 5 5M17 9.5l-5 5" />`,
  left: html`<path d="m15 18-6-6 6-6" />`,
  right: html`<path d="m9 18 6-6-6-6" />`,
  calendar: html`<rect class="solid" width="18" height="18" x="3" y="4" rx="3" /><path d="M8 2v4M16 2v4" /><path class="cut" d="M7 10h10" />`,
  pencil: html`<path class="solid" d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" /><path class="cut" d="m14.5 5.5 4 4" />`,
  share: html`<path d="M12 2v13M16 6l-4-4-4 4M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />`,
  check: html`<circle class="solid" cx="12" cy="12" r="10" /><path class="cut" d="m7.5 12.3 3 3 6-6.3" />`,
};

export const Icon = ({ name }) =>
  html`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${SHAPES[name]}</svg>`;
