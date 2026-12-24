import { html } from "../../vendor/preact-htm.js";
import { formatDay } from "../calendar.js";
import { categoryNamed, INCOME } from "../categories.js";
import { formatCents } from "../money.js";
import { Icon } from "./Icon.js";

const amountLabel = (entry) => {
  if (entry.category === INCOME) return `+${formatCents(entry.amountCents)}`;
  return formatCents(entry.amountCents);
};

/** The first label that says something goes on top. Inside a category, its name would only repeat. */
const labelsOf = ({ note, category, person }, isOneCategory) =>
  [note, !isOneCategory && category, person].filter(Boolean);

const EntryRow = ({ entry, isOneCategory, onEdit }) => {
  const { icon, hue } = categoryNamed(entry.category);
  const [title, ...details] = labelsOf(entry, isOneCategory);
  return html`
    <li>
      <button class="entry-row category-icon" style=${{ "--hue": hue }} onClick=${() => onEdit(entry)}>
        <${Icon} name=${icon} />
        <span class="entry-text"><b>${title}</b><small>${details.join(", ")}</small></span>
        <strong>${amountLabel(entry)}</strong>
      </button>
    </li>
  `;
};

export const DayList = ({ days, today, isOneCategory, onEdit }) =>
  days.map(
    ({ date, entries }) => html`
      <section class="tray" key=${date}>
        <h2>${formatDay(date, today)}</h2>
        <ul class="card">
          ${entries.map(
            (entry) =>
              html`<${EntryRow} key=${entry.id} entry=${entry} isOneCategory=${isOneCategory} onEdit=${onEdit} />`,
          )}
        </ul>
      </section>
    `,
  );
