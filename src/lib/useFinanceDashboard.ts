import { useEffect, useMemo, useState } from 'react';
import { buildDashboardData, createEntry, type EntryInput, type PeriodSelection } from './dashboardModel';
import type { ViewMode } from './finance';
import { useLocale } from './locale';
import type { FinanceRepository } from './persistence/FinanceRepository';
import { financeRepository } from './persistence/LocalStorageFinanceRepository';
import {
  type Account,
  type BalanceSnapshot,
  buildPortfolioOverview,
  createSnapshot,
  type FinanceStore,
  leafAccounts,
  setAccountArchiveState,
} from './portfolio';

export function useFinanceDashboard(repository: FinanceRepository = financeRepository) {
  const { locale, text } = useLocale();
  const [store, setStore] = useState<FinanceStore | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [period, setPeriod] = useState<PeriodSelection>(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth(), view: 'month' };
  });
  const [showAll, setShowAll] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [isAddingAccount, setIsAddingAccount] = useState(false);
  const [isAddingSnapshot, setIsAddingSnapshot] = useState(false);
  const data = useMemo(
    () => buildDashboardData(store?.entries ?? [], period, locale, text.comparedTo),
    [store?.entries, period, locale, text.comparedTo],
  );
  const portfolio = useMemo(
    () => buildPortfolioOverview(store?.accounts ?? [], store?.snapshots ?? [], period),
    [store?.accounts, store?.snapshots, period],
  );

  useEffect(() => {
    let active = true;
    repository
      .getData()
      .then((loadedData) => {
        if (active) setStore(loadedData);
      })
      .catch(() => {
        if (active) setLoadFailed(true);
      });
    return () => {
      active = false;
    };
  }, [repository]);

  const selectView = (view: ViewMode) => setPeriod((current) => ({ ...current, view }));
  const movePeriod = (direction: -1 | 1) =>
    setPeriod((current) => {
      const date = new Date(current.year, current.month + direction * (current.view === 'year' ? 12 : 1), 1);
      return { ...current, year: date.getFullYear(), month: date.getMonth() };
    });

  const save = async (next: FinanceStore): Promise<boolean> => {
    setSaveFailed(false);
    try {
      await repository.saveData(next);
      setStore(next);
      return true;
    } catch {
      setSaveFailed(true);
      return false;
    }
  };

  const addEntry = async (input: EntryInput): Promise<boolean> => {
    const entry = createEntry(input, crypto.randomUUID());
    if (!entry || !store) return false;
    if (!(await save({ ...store, entries: [entry, ...store.entries] }))) return false;
    const date = new Date(`${entry.date}T00:00:00`);
    setPeriod((current) => ({ ...current, year: date.getFullYear(), month: date.getMonth() }));
    setIsAdding(false);
    return true;
  };

  const addAccount = async (name: string, parentAccountId?: string): Promise<boolean> => {
    const normalizedName = name.trim();
    if (!store || !normalizedName) return false;
    if (parentAccountId) {
      const parent = store.accounts.find((account) => account.id === parentAccountId);
      const parentHasSnapshots = store.snapshots.some((snapshot) => snapshot.accountId === parentAccountId);
      if (!parent || parent.archivedFromPeriod || parentHasSnapshots) return false;
    }
    const account: Account = {
      id: crypto.randomUUID(),
      name: normalizedName,
      ...(parentAccountId ? { parentAccountId } : {}),
    };
    const saved = await save({ ...store, accounts: [...store.accounts, account] });
    if (saved) setIsAddingAccount(false);
    return saved;
  };

  const renameAccount = async (id: string, name: string): Promise<boolean> => {
    const normalizedName = name.trim();
    if (!store || !normalizedName || !store.accounts.some((account) => account.id === id)) return false;
    return save({
      ...store,
      accounts: store.accounts.map((account) => (account.id === id ? { ...account, name: normalizedName } : account)),
    });
  };

  const archiveAccount = async (id: string): Promise<boolean> => {
    if (!store) return false;
    const archivePeriod = `${period.year}-${String(period.month + 1).padStart(2, '0')}`;
    return save({ ...store, accounts: setAccountArchiveState(store.accounts, id, archivePeriod) });
  };

  const restoreAccount = async (id: string): Promise<boolean> => {
    if (!store) return false;
    return save({ ...store, accounts: setAccountArchiveState(store.accounts, id) });
  };

  const addSnapshots = async (snapshots: BalanceSnapshot[]): Promise<boolean> => {
    if (!store) return false;
    const leafIds = new Set(leafAccounts(store.accounts).map((account) => account.id));
    if (snapshots.some((snapshot) => !leafIds.has(snapshot.accountId))) return false;
    try {
      const nextSnapshots = snapshots.reduce((current, snapshot) => createSnapshot(current, snapshot), store.snapshots);
      const saved = await save({ ...store, snapshots: nextSnapshots });
      if (saved) setIsAddingSnapshot(false);
      return saved;
    } catch {
      setSaveFailed(true);
      return false;
    }
  };

  return {
    store,
    leafAccounts: store ? leafAccounts(store.accounts) : [],
    parentAccounts: store
      ? store.accounts.filter(
          (account) =>
            !account.archivedFromPeriod && !store.snapshots.some((snapshot) => snapshot.accountId === account.id),
        )
      : [],
    entries: store?.entries ?? [],
    ready: store !== null,
    loadFailed,
    saveFailed,
    locale,
    text,
    data,
    portfolio,
    period,
    view: period.view,
    showAll,
    isAdding,
    isAddingAccount,
    isAddingSnapshot,
    selectView,
    movePeriod,
    toggleShowAll: () => setShowAll((current) => !current),
    openAddEntry: () => setIsAdding(true),
    closeAddEntry: () => setIsAdding(false),
    openAddAccount: () => setIsAddingAccount(true),
    closeAddAccount: () => setIsAddingAccount(false),
    openAddSnapshot: () => setIsAddingSnapshot(true),
    closeAddSnapshot: () => setIsAddingSnapshot(false),
    addEntry,
    addAccount,
    renameAccount,
    archiveAccount,
    restoreAccount,
    addSnapshots,
  };
}
