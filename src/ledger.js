const applyChange = (entries, change) => {
  switch (change.kind) {
    case "save":
      if (!entries.some((entry) => entry.id === change.entry.id)) return [...entries, change.entry];
      return entries.map((entry) => (entry.id === change.entry.id ? change.entry : entry));
    case "delete":
      return entries.filter((entry) => entry.id !== change.entryId);
    default:
      throw new Error(`Unknown change: ${change.kind}`);
  }
};

export const saveChange = (entry) => ({ changeId: crypto.randomUUID(), kind: "save", entry });
export const deleteChange = (entryId) => ({ changeId: crypto.randomUUID(), kind: "delete", entryId });

/**
 * Keeps the last copy of the sheet plus the changes it has not confirmed yet.
 * The screen reads both from the phone, so saving never waits for the network.
 */
export const createLedger = ({ load, store, sendChanges }) => {
  let state = { sheetEntries: [], pending: [], status: "idle", ...load() };
  let running = null;
  const listeners = new Set();

  const update = (patch) => {
    state = { ...state, ...patch };
    store({ sheetEntries: state.sheetEntries, pending: state.pending });
    listeners.forEach((listener) => listener());
  };

  const syncOnce = async () => {
    const sent = state.pending;
    const sheetEntries = await sendChanges(sent);
    const sentIds = new Set(sent.map((change) => change.changeId));
    update({ sheetEntries, pending: state.pending.filter((change) => !sentIds.has(change.changeId)) });
  };

  const syncUntilSent = async () => {
    try {
      do await syncOnce();
      while (state.pending.length > 0);
      update({ status: "synced" });
    } catch (error) {
      console.warn("Sync failed, changes stay on this phone", error);
      update({ status: "failed" });
    }
  };

  const sync = () => {
    running ??= syncUntilSent().finally(() => {
      running = null;
    });
    return running;
  };

  return {
    entries: () => state.pending.reduce(applyChange, state.sheetEntries),
    pendingCount: () => state.pending.length,
    status: () => state.status,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    record: (change) => {
      update({ pending: [...state.pending, change] });
      return sync();
    },
    sync,
  };
};
