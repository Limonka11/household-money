import { html } from "../../vendor/preact-htm.js";
import { categoryNamed } from "../categories.js";
import { DayList } from "../components/DayList.js";
import { Icon } from "../components/Icon.js";
import { MonthPicker } from "../components/MonthPicker.js";
import { ShareButton } from "../components/ShareButton.js";
import { UndoLine } from "../components/UndoLine.js";
import { formatCents } from "../money.js";
import { summarizeMonth } from "../monthSummary.js";

const CategoryTotals = ({ totals, onOpenCategory }) => html`
  <section class="tray">
    <h2>Categories</h2>
    <ul class="card">
      ${totals.map(({ name, cents }) => {
        const { icon, hue } = categoryNamed(name);
        const style = { "--hue": hue, "--share": cents / totals[0].cents };
        return html`
          <li key=${name}>
            <button class="category-total category-icon" style=${style} onClick=${() => onOpenCategory(name)}>
              <${Icon} name=${icon} />
              <span>${name}</span>
              <strong>${formatCents(cents)}</strong>
              <${Icon} name="right" />
              <div class="share"></div>
            </button>
          </li>
        `;
      })}
    </ul>
  </section>
`;

const PersonTotal = ({ name, cents }) => html`
  <li>
    <i class="avatar round" aria-hidden="true">${name.charAt(0).toUpperCase()}</i>
    ${name || "No name"} <b>${formatCents(cents)}</b>
  </li>
`;

export const MonthScreen = (props) => {
  const { entries, month, today, person, sheetLink, syncNotice, lastAction, onBack, onChangeMonth, onOpenCategory, onEdit } = props;
  const { spentCents, receivedCents, byCategory, byPerson, days } = summarizeMonth(entries, month);

  return html`
    <main class="month-screen">
      <header class="month-header">
        <button class="text-button" onClick=${onBack}><${Icon} name="left" />Add</button>
        <${MonthPicker} entries=${entries} month=${month} today=${today} onChangeMonth=${onChangeMonth} />
      </header>

      ${syncNotice && html`<p class="sync-notice" role="status">${syncNotice}</p>`}
      ${lastAction && html`<${UndoLine} ...${lastAction} />`}

      <section class="totals">
        <p class="spent">${formatCents(spentCents)}</p>
        <p class="spent-label">
          spent${receivedCents > 0 && html`<span>, ${formatCents(receivedCents)} received</span>`}
        </p>
        <ul class="people">
          ${byPerson.map(({ name, cents }) => html`<${PersonTotal} key=${name} name=${name} cents=${cents} />`)}
        </ul>
      </section>

      ${days.length === 0 && html`<p class="empty">Nothing here yet.</p>`}
      ${byCategory.length > 0 && html`<${CategoryTotals} totals=${byCategory} onOpenCategory=${onOpenCategory} />`}

      <${DayList} days=${days} today=${today} onEdit=${onEdit} />

      <footer>
        <${ShareButton} sheetLink=${sheetLink} />
        <p>Saving as ${person}</p>
      </footer>
    </main>
  `;
};
