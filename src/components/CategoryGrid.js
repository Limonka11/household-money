import { html } from "../../vendor/preact-htm.js";
import { CATEGORIES } from "../categories.js";
import { Icon } from "./Icon.js";

export const CategoryGrid = ({ selectedName, disabled, onPick }) => html`
  <div class="categories">
    ${CATEGORIES.map(
      ({ name, icon, hue }) => html`
        <button
          key=${name}
          class="category category-icon card"
          style=${{ "--hue": hue }}
          aria-pressed=${name === selectedName}
          disabled=${disabled}
          onClick=${() => onPick(name)}
        >
          <${Icon} name=${icon} />
          ${name}
        </button>
      `,
    )}
  </div>
`;
