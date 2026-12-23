import { describe, expect, it } from 'vitest';
import type { Entry } from '../../src/lib/finance';
import { LocalStorageFinanceRepository } from '../../src/lib/persistence/LocalStorageFinanceRepository';
import type { FinanceStore } from '../../src/lib/portfolio';

function createStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    values,
  };
}

const sampleData: FinanceStore = {
  accounts: [
    { id: 'bank', name: 'Bank' },
    { id: 'savings', name: 'Savings', parentAccountId: 'bank', archivedFromPeriod: '2025-06' },
  ],
  snapshots: [{ accountId: 'savings', period: '2025-06', amount: 1200 }],
  entries: [{ id: 'salary', name: 'Salary', category: 'Income', type: 'income', amount: 3000, date: '2025-06-02' }],
};

describe('local storage finance repository', () => {
  it('starts a new browser ledger empty', async () => {
    const repository = new LocalStorageFinanceRepository(() => createStorage());
    const data = await repository.getData();
    expect(data).toEqual({ accounts: [], snapshots: [], entries: [] });
  });

  it('saves and reloads the full finance store', async () => {
    const storage = createStorage();
    const repository = new LocalStorageFinanceRepository(() => storage);
    await repository.saveData(sampleData);
    await expect(repository.getData()).resolves.toEqual(sampleData);
    expect(storage.values.has('ledger.finance.v1')).toBe(true);
  });

  it('migrates saved legacy transactions without altering or dropping them', async () => {
    const legacyEntries: Entry[] = [
      { id: 'existing-id', name: 'Rent', category: 'Home', type: 'expense', amount: 800, date: '2025-06-01' },
      { name: 'Salary', category: 'Income', type: 'income', amount: 3000, date: '2025-06-02' },
    ];
    const storage = createStorage({ 'ledger.entries.v1': JSON.stringify(legacyEntries) });
    const repository = new LocalStorageFinanceRepository(() => storage);
    await expect(repository.getData()).resolves.toEqual({
      accounts: [],
      snapshots: [],
      entries: [legacyEntries[0], { ...legacyEntries[1], id: 'saved-1-2025-06-02-Salary' }],
    });
    await repository.saveData({ accounts: [], snapshots: [], entries: legacyEntries });
    expect(storage.values.has('ledger.entries.v1')).toBe(true);
    expect(storage.values.has('ledger.finance.v1')).toBe(true);
  });

  it('rejects malformed saved data rather than replacing it with demo records', async () => {
    const storage = createStorage({ 'ledger.finance.v1': '{broken json' });
    const repository = new LocalStorageFinanceRepository(() => storage);
    await expect(repository.getData()).rejects.toThrow(SyntaxError);
    expect(storage.values.get('ledger.finance.v1')).toBe('{broken json');
  });

  it('rejects incomplete or invalid snapshot data', async () => {
    const invalid = { ...sampleData, snapshots: [{ accountId: 'savings', period: '2025-13', amount: 100 }] };
    const storage = createStorage({ 'ledger.finance.v1': JSON.stringify(invalid) });
    const repository = new LocalStorageFinanceRepository(() => storage);
    await expect(repository.getData()).rejects.toThrow('Saved financial data has an invalid format.');
  });

  it('rejects categories with an invalid archive period', async () => {
    const invalid = {
      ...sampleData,
      accounts: [{ id: 'bank', name: 'Bank', archivedFromPeriod: '2025-13' }],
      snapshots: [],
    };
    const repository = new LocalStorageFinanceRepository(() =>
      createStorage({ 'ledger.finance.v1': JSON.stringify(invalid) }),
    );
    await expect(repository.getData()).rejects.toThrow('Saved financial data has an invalid format.');
  });

  it('propagates browser storage write failures to the caller', async () => {
    const repository = new LocalStorageFinanceRepository(() => ({
      getItem: () => null,
      setItem: () => {
        throw new DOMException('Storage is full.', 'QuotaExceededError');
      },
    }));
    await expect(repository.saveData(sampleData)).rejects.toThrow('Storage is full.');
  });
});
