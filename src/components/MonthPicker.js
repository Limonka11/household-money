import { html } from "../../vendor/preact-htm.js";
import { formatMonth, monthOf, shiftMonth } from "../calendar.js";
import { firstMonthOf } from "../monthSummary.js";
import { Icon } from "./Icon.js";

export const MonthPicker = ({ entries, month, today, onChangeMonth }) => {
  const currentMonth = monthOf(today);
  return html`
    <nav aria-label="Month">
      <button
        class="round-button"
        aria-label="Previous month"
        disabled=${month <= firstMonthOf(entries, currentMonth)}
        onClick=${() => onChangeMonth(shiftMonth(month, -1))}
      >
        <${Icon} name="left" />
      </button>
      <h1>${formatMonth(month)}</h1>
      <button
        class="round-button"
        aria-label="Next month"
        disabled=${month >= currentMonth}
        onClick=${() => onChangeMonth(shiftMonth(month, 1))}
      >
        <${Icon} name="right" />
      </button>
    </nav>
  `;
};
