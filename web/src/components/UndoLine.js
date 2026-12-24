import { html } from "../../vendor/preact-htm.js";
import { Icon } from "./Icon.js";

export const UndoLine = ({ text, onUndo }) => html`
  <div class="undo-line" role="status">
    <${Icon} name="check" />
    <span>${text}</span>
    <button onClick=${onUndo}>Undo</button>
  </div>
`;
