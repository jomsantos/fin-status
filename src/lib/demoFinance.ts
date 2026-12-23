import { createDemoEntries } from './finance';
import type { Account, BalanceSnapshot, FinanceStore } from './portfolio';

export function createDemoAccounts(): Account[] {
  return [
    { id: 'daily', name: 'Daily banking' },
    { id: 'daily-current', name: 'Current account', parentAccountId: 'daily' },
    { id: 'daily-savings', name: 'Savings account', parentAccountId: 'daily' },
    { id: 'investments', name: 'Investments' },
    { id: 'brokerage', name: 'Brokerage', parentAccountId: 'investments' },
    { id: 'funds', name: 'Investment funds', parentAccountId: 'investments' },
    { id: 'cash-reserve', name: 'Cash reserve' },
  ];
}

export function createDemoSnapshots(): BalanceSnapshot[] {
  const accounts = [
    { accountId: 'daily-current', initial: 1800, monthlyChange: 25 },
    { accountId: 'daily-savings', initial: 7000, monthlyChange: 120 },
    { accountId: 'brokerage', initial: 8200, monthlyChange: 85 },
    { accountId: 'funds', initial: 2500, monthlyChange: 35 },
    { accountId: 'cash-reserve', initial: 300, monthlyChange: 4 },
  ];
  return accounts.flatMap(({ accountId, initial, monthlyChange }) =>
    Array.from({ length: 12 }, (_, month) => ({
      accountId,
      period: `2025-${String(month + 1).padStart(2, '0')}`,
      amount: Math.round((initial + monthlyChange * month) * 100) / 100,
    })),
  );
}

export function createDemoFinanceStore(): FinanceStore {
  return { accounts: createDemoAccounts(), snapshots: createDemoSnapshots(), entries: createDemoEntries() };
}
