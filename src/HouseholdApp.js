import { html, useEffect, useState } from "../vendor/preact-htm.js";
import { dayOf, formatMonthName, monthOf } from "./calendar.js";
import { deleteChange, saveChange } from "./ledger.js";
import { formatCents } from "./money.js";
import { summarizeMonth } from "./monthSummary.js";
import { CategoryScreen } from "./screens/CategoryScreen.js";
import { EntryScreen } from "./screens/EntryScreen.js";
import { MonthScreen } from "./screens/MonthScreen.js";
import { NameScreen } from "./screens/NameScreen.js";
import { useView } from "./useView.js";

const describe = ({ amountCents, category }) => `${formatCents(amountCents)} ${category}`;

const syncNoticeFor = (ledger) => {
  if (ledger.status() !== "failed") return null;
  if (ledger.pendingCount() === 0) return "Offline. Showing the last saved numbers.";
  return `${ledger.pendingCount()} saved on this phone. Will reach the sheet when you're online.`;
};

const useLedgerUpdates = (ledger) => {
  const [, redraw] = useState(0);
  useEffect(() => {
    const syncWhenVisible = () => document.visibilityState === "visible" && ledger.sync();
    const unsubscribe = ledger.subscribe(() => redraw((count) => count + 1));
    ledger.sync();
    addEventListener("online", ledger.sync);
    document.addEventListener("visibilitychange", syncWhenVisible);
    return () => {
      unsubscribe();
      removeEventListener("online", ledger.sync);
      document.removeEventListener("visibilitychange", syncWhenVisible);
    };
  }, [ledger]);
};

export const HouseholdApp = ({ ledger, sheetLink, person, onChoosePerson }) => {
  useLedgerUpdates(ledger);
  const { view, open, replace, back } = useView();
  const [lastAction, setLastAction] = useState(null);
  const [savedCount, setSavedCount] = useState(0);

  const today = dayOf(new Date());
  const entries = ledger.entries();

  const recordWithUndo = (text, change, undoChange) => {
    ledger.record(change);
    navigator.vibrate?.(10);
    const onUndo = () => {
      ledger.record(undoChange);
      setLastAction(null);
    };
    setLastAction({ text, onUndo });
  };

  const add = (values) => {
    const entry = { ...values, id: crypto.randomUUID(), person };
    recordWithUndo(describe(entry), saveChange(entry), deleteChange(entry.id));
    setSavedCount(savedCount + 1);
  };

  const edit = (values) => {
    const entry = { ...view.entry, ...values };
    recordWithUndo(`Changed to ${describe(entry)}`, saveChange(entry), saveChange(view.entry));
    back();
  };

  const remove = (entry) => {
    recordWithUndo(`Deleted ${describe(entry)}`, deleteChange(entry.id), saveChange(entry));
    back();
  };

  const openFresh = (nextView) => {
    setLastAction(null);
    open(nextView);
  };
  const backFresh = () => {
    setLastAction(null);
    back();
  };

  if (!person) {
    const knownNames = [...new Set(entries.map((entry) => entry.person).filter(Boolean))];
    return html`<${NameScreen} knownNames=${knownNames} onChoose=${onChoosePerson} />`;
  }

  switch (view.screen) {
    case "add":
      return html`<${EntryScreen}
        key=${savedCount}
        today=${today}
        spentCents=${summarizeMonth(entries, monthOf(today)).spentCents}
        lastAction=${lastAction}
        onOpenMonth=${() => openFresh({ screen: "month", month: monthOf(today) })}
        onOpenCategory=${(name) => openFresh({ screen: "category", name, month: monthOf(today), backLabel: "Add" })}
        onSave=${add}
      />`;
    case "edit":
      return html`<${EntryScreen}
        key=${view.entry.id}
        entry=${view.entry}
        today=${today}
        onCancel=${backFresh}
        onSave=${edit}
        onDelete=${remove}
      />`;
    case "month":
      return html`<${MonthScreen}
        entries=${entries}
        month=${view.month}
        today=${today}
        person=${person}
        sheetLink=${sheetLink}
        syncNotice=${syncNoticeFor(ledger)}
        lastAction=${lastAction}
        onBack=${backFresh}
        onChangeMonth=${(month) => replace({ screen: "month", month })}
        onOpenCategory=${(name) =>
          openFresh({ screen: "category", name, month: view.month, backLabel: formatMonthName(view.month) })}
        onEdit=${(entry) => openFresh({ screen: "edit", entry })}
      />`;
    case "category":
      return html`<${CategoryScreen}
        entries=${entries}
        name=${view.name}
        month=${view.month}
        today=${today}
        backLabel=${view.backLabel}
        lastAction=${lastAction}
        onBack=${backFresh}
        onChangeMonth=${(month) => replace({ ...view, month })}
        onEdit=${(entry) => openFresh({ screen: "edit", entry })}
      />`;
    default:
      throw new Error(`Unknown screen: ${view.screen}`);
  }
};
