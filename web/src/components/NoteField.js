import { html } from "../../vendor/preact-htm.js";
import { Icon } from "./Icon.js";

export const NoteField = ({ note, onChange }) => html`
  <label class="note-field card">
    <${Icon} name="pencil" />
    <input
      class="note"
      placeholder="Add a note"
      aria-label="Note"
      maxlength="200"
      enterkeyhint="done"
      value=${note}
      onInput=${(event) => onChange(event.currentTarget.value)}
      onKeyDown=${(event) => event.key === "Enter" && event.currentTarget.blur()}
    />
  </label>
`;
