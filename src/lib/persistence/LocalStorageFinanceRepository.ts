import { type Entry, parseDate } from '../finance';
import type { Account, BalanceSnapshot, FinanceStore } from '../portfolio';
import { isValidSnapshotPeriod } from '../portfolio';
import type { FinanceRepository } from './FinanceRepository';

const storageKey = 'ledger.finance.v1';
const legacyEntriesKey = 'ledger.entries.v1';

type StoragePort = Pick<Storage, 'getItem' | 'setItem'>;

function isEntry(value: unknown): value is Entry {
  if (!value || typeof value !== 'object') return false;
  const entry = value as Partial<Entry>;
  if (
    typeof entry.name !== 'string' ||
    typeof entry.category !== 'string' ||
    typeof entry.amount !== 'number' ||
    !Number.isFinite(entry.amount) ||
    typeof entry.date !== 'string' ||
    (entry.type !== 'income' && entry.type !== 'expense')
  ) {
    return false;
  }
  try {
    parseDate(entry.date);
    return true;
  } catch {
    return false;
  }
}

function isAccount(value: unknown): value is Account {
  if (!value || typeof value !== 'object') return false;
  const account = value as Partial<Account>;
  return (
    typeof account.id === 'string' &&
    account.id.length > 0 &&
    typeof account.name === 'string' &&
    account.name.trim().length > 0 &&
    (account.parentAccountId === undefined || typeof account.parentAccountId === 'string') &&
    (account.archivedFromPeriod === undefined ||
      (typeof account.archivedFromPeriod === 'string' && isValidSnapshotPeriod(account.archivedFromPeriod)))
  );
}

function isSnapshot(value: unknown): value is BalanceSnapshot {
  if (!value || typeof value !== 'object') return false;
  const snapshot = value as Partial<BalanceSnapshot>;
  return (
    typeof snapshot.accountId === 'string' &&
    typeof snapshot.period === 'string' &&
    isValidSnapshotPeriod(snapshot.period) &&
    typeof snapshot.amount === 'number' &&
    Number.isFinite(snapshot.amount)
  );
}

function isFinanceStore(value: unknown): value is FinanceStore {
  if (!value || typeof value !== 'object') return false;
  const data = value as Partial<FinanceStore>;
  if (
    !Array.isArray(data.accounts) ||
    !data.accounts.every(isAccount) ||
    !Array.isArray(data.snapshots) ||
    !data.snapshots.every(isSnapshot) ||
    !Array.isArray(data.entries) ||
    !data.entries.every(isEntry)
  ) {
    return false;
  }

  const ids = new Set(data.accounts.map((account) => account.id));
  if (ids.size !== data.accounts.length) return false;
  const childIds = new Set(
    data.accounts.flatMap((account) => (account.parentAccountId ? [account.parentAccountId] : [])),
  );
  if (data.accounts.some((account) => account.parentAccountId && !ids.has(account.parentAccountId))) return false;

  for (const account of data.accounts) {
    const visited = new Set<string>([account.id]);
    let parentId = account.parentAccountId;
    while (parentId) {
      if (visited.has(parentId)) return false;
      visited.add(parentId);
      parentId = data.accounts.find((candidate) => candidate.id === parentId)?.parentAccountId;
    }
  }

  const snapshotKeys = new Set<string>();
  for (const snapshot of data.snapshots) {
    const key = `${snapshot.accountId}:${snapshot.period}`;
    if (!ids.has(snapshot.accountId) || childIds.has(snapshot.accountId) || snapshotKeys.has(key)) return false;
    snapshotKeys.add(key);
  }
  return true;
}

function normalizeEntries(entries: Entry[]): Entry[] {
  return entries.map((entry, index) => ({ ...entry, id: entry.id ?? `saved-${index}-${entry.date}-${entry.name}` }));
}

export class LocalStorageFinanceRepository implements FinanceRepository {
  constructor(private readonly getStorage: () => StoragePort = () => globalThis.localStorage) {}

  async getData(): Promise<FinanceStore> {
    const storage = this.getStorage();
    const saved = storage.getItem(storageKey);
    if (saved !== null) {
      const parsed: unknown = JSON.parse(saved);
      if (!isFinanceStore(parsed)) throw new TypeError('Saved financial data has an invalid format.');
      return { ...parsed, entries: normalizeEntries(parsed.entries) };
    }

    const legacyEntries = storage.getItem(legacyEntriesKey);
    if (legacyEntries !== null) {
      const parsed: unknown = JSON.parse(legacyEntries);
      if (!Array.isArray(parsed) || !parsed.every(isEntry)) {
        throw new TypeError('Saved transaction data has an invalid format.');
      }
      return { accounts: [], snapshots: [], entries: normalizeEntries(parsed) };
    }

    return { accounts: [], snapshots: [], entries: [] };
  }

  async saveData(data: FinanceStore): Promise<void> {
    if (!isFinanceStore(data)) throw new TypeError('Financial data has an invalid format.');
    this.getStorage().setItem(storageKey, JSON.stringify(data));
  }
}

export const financeRepository: FinanceRepository = new LocalStorageFinanceRepository();
