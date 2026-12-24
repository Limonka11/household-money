import { html, useEffect, useState } from "../../vendor/preact-htm.js";
import { formatMonthName, monthOf } from "../calendar.js";
import { CategoryGrid } from "../components/CategoryGrid.js";
import { DateField } from "../components/DateField.js";
import { Icon } from "../components/Icon.js";
import { draftAfterKey, Keypad } from "../components/Keypad.js";
import { UndoLine } from "../components/UndoLine.js";
import { centsFromDraft, currencySymbol, draftFromCents, EMPTY_DRAFT, formatCents, formatDraft } from "../money.js";

const startingValues = (entry) => {
  if (!entry) return { draft: EMPTY_DRAFT, pickedDay: null, note: "" };
  return { draft: draftFromCents(entry.amountCents), pickedDay: entry.date, note: entry.note };
};

const NewEntryHeader = ({ today, spentCents, onOpenMonth }) => html`
  <header class="entry-header">
    <button class="month-pill" onClick=${onOpenMonth}>
      <span>${formatMonthName(monthOf(today))}</span>
      <strong>${formatCents(spentCents)}</strong>
      <${Icon} name="right" />
    </button>
  </header>
`;

const EditHeader = ({ onCancel, onDelete }) => html`
  <header class="entry-header entry-header-edit">
    <button class="text-button" onClick=${onCancel}>Cancel</button>
    <button class="text-button danger" onClick=${onDelete}>Delete</button>
  </header>
`;

const Hint = ({ hasAmount }) => {
  if (hasAmount) return html`<p class="hint hint-ready">Tap a category to save</p>`;
  return html`<p class="hint">Type an amount, or open a category</p>`;
};

const DOUBLE_TAP_MS = 500;

/** One screen for adding and editing. Picking a category saves, so there is no save button. */
export const EntryScreen = (props) => {
  const { entry, today, spentCents, lastAction, onOpenMonth, onOpenCategory, onCancel, onSave, onDelete } = props;
  const [shownAt] = useState(() => performance.now());
  const [values, setValues] = useState(() => startingValues(entry));
  const day = values.pickedDay ?? today;
  const amountCents = centsFromDraft(values.draft);
  const hasAmount = amountCents > 0;
  const showsLastAction = lastAction && values.draft === EMPTY_DRAFT;

  const change = (patch) => setValues((current) => ({ ...current, ...patch }));
  const pressKey = (key) =>
    setValues((current) => ({ ...current, draft: draftAfterKey(current.draft, key) }));

  useEffect(() => {
    const pressPhysicalKey = (event) => {
      if (event.target.tagName !== "INPUT") pressKey(event.key);
    };
    addEventListener("keydown", pressPhysicalKey);
    return () => removeEventListener("keydown", pressPhysicalKey);
  }, []);

  const save = (category) =>
    onSave({ category, amountCents, date: day, note: values.note.trim() });

  const pick = (category) => {
    if (hasAmount) return save(category);
    // The second tap of a double tap on "save" lands on a fresh, empty screen.
    if (performance.now() - shownAt > DOUBLE_TAP_MS) onOpenCategory(category);
  };

  return html`
    <main class="entry-screen">
      ${entry && html`<${EditHeader} onCancel=${onCancel} onDelete=${() => onDelete(entry)} />`}
      ${!entry && html`<${NewEntryHeader} today=${today} spentCents=${spentCents} onOpenMonth=${onOpenMonth} />`}

      <section class="amount-area">
        <output class=${`amount ${hasAmount ? "" : "amount-empty"}`}>
          <span>${currencySymbol}</span>${formatDraft(values.draft)}
        </output>
        ${showsLastAction && html`<${UndoLine} ...${lastAction} />`}
        ${!showsLastAction && html`<${Hint} hasAmount=${hasAmount} />`}
      </section>

      <section class=${`tray entry-tray ${hasAmount ? "entry-tray-ready" : ""}`}>
        <div class="details">
          <${DateField} day=${day} today=${today} onChange=${(pickedDay) => change({ pickedDay })} />
          <input
            class="note"
            placeholder="Note"
            aria-label="Note"
            maxlength="200"
            enterkeyhint="done"
            value=${values.note}
            onInput=${(event) => change({ note: event.currentTarget.value })}
            onKeyDown=${(event) => event.key === "Enter" && event.currentTarget.blur()}
          />
        </div>
        <${CategoryGrid} selectedName=${entry?.category} disabled=${entry && !hasAmount} onPick=${pick} />
      </section>
      <${Keypad} onKey=${pressKey} />
    </main>
  `;
};
