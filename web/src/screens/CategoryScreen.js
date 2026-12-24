import { html } from "../../vendor/preact-htm.js";
import { categoryNamed } from "../categories.js";
import { DayList } from "../components/DayList.js";
import { Icon } from "../components/Icon.js";
import { MonthPicker } from "../components/MonthPicker.js";
import { UndoLine } from "../components/UndoLine.js";
import { formatCents } from "../money.js";
import { summarizeMonth } from "../monthSummary.js";

/** Every transaction of one category in one month. */
export const CategoryScreen = (props) => {
  const { entries, name, month, today, backLabel, lastAction, onBack, onChangeMonth, onEdit } = props;
  const { icon, hue } = categoryNamed(name);
  const categoryEntries = entries.filter((entry) => entry.category === name);
  const { spentCents, receivedCents, days } = summarizeMonth(categoryEntries, month);

  return html`
    <main class="month-screen">
      <header class="month-header">
        <button class="text-button" onClick=${onBack}><${Icon} name="left" />${backLabel}</button>
        <${MonthPicker} entries=${categoryEntries} month=${month} today=${today} onChangeMonth=${onChangeMonth} />
      </header>

      ${lastAction && html`<${UndoLine} ...${lastAction} />`}

      <section class="totals">
        <p class="category-name category-icon" style=${{ "--hue": hue }}><${Icon} name=${icon} />${name}</p>
        <p class="spent">${formatCents(spentCents + receivedCents)}</p>
      </section>

      ${days.length === 0 && html`<p class="empty">Nothing in ${name} this month.</p>`}
      <${DayList} days=${days} today=${today} isOneCategory onEdit=${onEdit} />
    </main>
  `;
};
