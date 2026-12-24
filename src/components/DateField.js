import { html } from "../../vendor/preact-htm.js";
import { formatDay } from "../calendar.js";
import { Icon } from "./Icon.js";

/** The phone's own date picker behind a label that says "Today". */
export const DateField = ({ day, today, onChange }) => html`
  <label class=${`date-field card ${day === today ? "" : "date-field-picked"}`}>
    ${day === today && html`<${Icon} name="calendar" />`}
    <span>${formatDay(day, today)}</span>
    <input
      type="date"
      aria-label="Date"
      value=${day}
      max=${today}
      onClick=${(event) => event.currentTarget.showPicker?.()}
      onChange=${(event) => onChange(event.currentTarget.value || null)}
    />
  </label>
`;
