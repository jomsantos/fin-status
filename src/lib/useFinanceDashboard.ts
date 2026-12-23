import { useMemo, useState } from 'react';
import { buildDashboardData, createEntry, type EntryInput, type PeriodSelection } from './dashboardModel';
import type { Entry, ViewMode } from './finance';
import { useLocale } from './locale';
import { loadEntries, saveEntries } from './storage';

export function useFinanceDashboard() {
  const { locale, text } = useLocale();
  const [entries, setEntries] = useState<Entry[]>(loadEntries);
  const [period, setPeriod] = useState<PeriodSelection>({ year: 2025, month: 5, view: 'month' });
  const [showAll, setShowAll] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const data = useMemo(
    () => buildDashboardData(entries, period, locale, text.comparedTo),
    [entries, period, locale, text.comparedTo],
  );

  const selectView = (view: ViewMode) => setPeriod((current) => ({ ...current, view }));
  const movePeriod = (direction: -1 | 1) =>
    setPeriod((current) => {
      const date = new Date(current.year, current.month + direction * (current.view === 'year' ? 12 : 1), 1);
      return { ...current, year: date.getFullYear(), month: date.getMonth() };
    });
  const addEntry = (input: EntryInput): boolean => {
    const entry = createEntry(input, crypto.randomUUID());
    if (!entry) return false;
    const nextEntries = [entry, ...entries];
    setEntries(nextEntries);
    saveEntries(nextEntries);
    const date = new Date(`${entry.date}T00:00:00`);
    setPeriod((current) => ({ ...current, year: date.getFullYear(), month: date.getMonth() }));
    setIsAdding(false);
    return true;
  };

  return {
    entries,
    locale,
    text,
    data,
    period,
    view: period.view,
    showAll,
    isAdding,
    selectView,
    movePeriod,
    toggleShowAll: () => setShowAll((current) => !current),
    openAddEntry: () => setIsAdding(true),
    closeAddEntry: () => setIsAdding(false),
    addEntry,
  };
}
