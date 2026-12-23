import { createDemoEntries, type Entry } from './finance';

const storageKey = 'ledger.entries.v1';

function isEntry(value: unknown): value is Entry {
  if (!value || typeof value !== 'object') return false;
  const entry = value as Partial<Entry>;
  return (
    typeof entry.name === 'string' &&
    typeof entry.category === 'string' &&
    typeof entry.amount === 'number' &&
    Number.isFinite(entry.amount) &&
    typeof entry.date === 'string' &&
    (entry.type === 'income' || entry.type === 'expense')
  );
}

export function loadEntries(): Entry[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
    if (Array.isArray(saved) && saved.every(isEntry)) {
      return saved.map((entry, index) => ({ ...entry, id: entry.id ?? `saved-${index}-${entry.date}-${entry.name}` }));
    }
  } catch {
    // Keep the dashboard usable if a saved browser entry cannot be read.
  }
  return createDemoEntries();
}

export function saveEntries(entries: Entry[]): void {
  localStorage.setItem(storageKey, JSON.stringify(entries));
}
