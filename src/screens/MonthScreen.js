import { html } from "../../vendor/preact-htm.js";
import { formatDay, formatMonth, monthOf, shiftMonth } from "../calendar.js";
import { categoryNamed, INCOME } from "../categories.js";
import { Icon } from "../components/Icon.js";
import { ShareButton } from "../components/ShareButton.js";
import { UndoLine } from "../components/UndoLine.js";
import { formatCents } from "../money.js";
import { firstMonthOf, summarizeMonth } from "../monthSummary.js";

const CategoryTotals = ({ totals }) => html`
  <section class="tray">
    <h2>Categories</h2>
    <ul class="card">
      ${totals.map(({ name, cents }) => {
        const { icon, hue } = categoryNamed(name);
        const style = { "--hue": hue, "--share": cents / totals[0].cents };
        return html`
          <li key=${name} class="category-total category-icon" style=${style}>
            <${Icon} name=${icon} />
            <span>${name}</span>
            <strong>${formatCents(cents)}</strong>
            <div class="share"></div>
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

const amountLabel = (entry) => {
  if (entry.category === INCOME) return `+${formatCents(entry.amountCents)}`;
  return formatCents(entry.amountCents);
};

const EntryRow = ({ entry, onEdit }) => {
  const { icon, hue } = categoryNamed(entry.category);
  const details = [entry.note && entry.category, entry.person].filter(Boolean).join(", ");
  return html`
    <li>
      <button class="entry-row category-icon" style=${{ "--hue": hue }} onClick=${() => onEdit(entry)}>
        <${Icon} name=${icon} />
        <span class="entry-text"><b>${entry.note || entry.category}</b><small>${details}</small></span>
        <strong>${amountLabel(entry)}</strong>
      </button>
    </li>
  `;
};

export const MonthScreen = (props) => {
  const { entries, month, today, person, sheetLink, syncNotice, lastAction, onBack, onChangeMonth, onEdit } = props;
  const currentMonth = monthOf(today);
  const { spentCents, receivedCents, byCategory, byPerson, days } = summarizeMonth(entries, month);

  return html`
    <main class="month-screen">
      <header class="month-header">
        <button class="text-button" onClick=${onBack}><${Icon} name="left" />Add</button>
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
      ${byCategory.length > 0 && html`<${CategoryTotals} totals=${byCategory} />`}

      ${days.map(
        ({ date, entries: dayEntries }) => html`
          <section class="tray" key=${date}>
            <h2>${formatDay(date, today)}</h2>
            <ul class="card">${dayEntries.map((entry) => html`<${EntryRow} key=${entry.id} entry=${entry} onEdit=${onEdit} />`)}</ul>
          </section>
        `,
      )}

      <footer>
        <${ShareButton} sheetLink=${sheetLink} />
        <p>Saving as ${person}</p>
      </footer>
    </main>
  `;
};
