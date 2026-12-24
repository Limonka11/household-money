import { html } from "../../vendor/preact-htm.js";
import { eraseLast, typeDigit, typePoint } from "../money.js";
import { Icon } from "./Icon.js";

const DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

export const draftAfterKey = (draft, key) => {
  if (/^\d$/.test(key)) return typeDigit(draft, key);
  if (key === "." || key === ",") return typePoint(draft);
  if (key === "Backspace") return eraseLast(draft);
  return draft;
};

export const Keypad = ({ onKey }) => {
  const digitKey = (digit) => html`<button key=${digit} onClick=${() => onKey(digit)}>${digit}</button>`;
  return html`
    <div class="keypad">
      ${DIGITS.map(digitKey)}
      <button onClick=${() => onKey(".")} aria-label="Decimal point">.</button>
      ${digitKey("0")}
      <button onClick=${() => onKey("Backspace")} aria-label="Erase last digit"><${Icon} name="erase" /></button>
    </div>
  `;
};
