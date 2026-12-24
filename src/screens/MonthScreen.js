import { html } from "../../vendor/preact-htm.js";
import { formatDay, formatMonth, monthOf, shiftMonth } from "../calendar.js";
import { categoryNamed, INCOME } from "../categories.js";
import { Icon } from "../components/Icon.js";
import { ShareButton } from "../components/ShareButton.js";
import { UndoLine } from "../components/UndoLine.js";
import { formatCents } from "../money.js";
import { firstMonthOf, summarizeMonth } from "../monthSummary.js";

const CategoryBars = ({ totals }) => html`
  <ul class="bars">
    ${totals.map(({ name, cents }) => {
      const { icon, hue } = categoryNamed(name);
      return html`
        <li key=${name} style=${{ "--hue": hue, "--share": cents / totals[0].cents }}>
          <${Icon} name=${icon} />
          <span>${name}</span>
          <strong>${formatCents(cents)}</strong>
        </li>
      `;
    })}
  </ul>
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
      <button class="entry-row" style=${{ "--hue": hue }} onClick=${() => onEdit(entry)}>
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
          ${byPerson.map(({ name, cents }) => html`<li key=${name}>${name || "No name"} <b>${formatCents(cents)}</b></li>`)}
        </ul>
      </section>

      ${days.length === 0 && html`<p class="empty">Nothing here yet.</p>`}
      <${CategoryBars} totals=${byCategory} />

      ${days.map(
        ({ date, entries: dayEntries }) => html`
          <section class="day" key=${date}>
            <h2>${formatDay(date, today)}</h2>
            <ul>${dayEntries.map((entry) => html`<${EntryRow} key=${entry.id} entry=${entry} onEdit=${onEdit} />`)}</ul>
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
