import { describe, expect, it } from 'vitest';
import {
  type Account,
  type BalanceSnapshot,
  buildBalanceChartModel,
  buildBalanceTrend,
  buildPortfolioOverview,
  createSnapshot,
  formatBalancePeriod,
  leafAccounts,
  selectedBalancePeriod,
  setAccountArchiveState,
} from '../../src/lib/portfolio';

const accounts: Account[] = [
  { id: 'bank', name: 'Bank' },
  { id: 'cash', name: 'Cash', parentAccountId: 'bank' },
  { id: 'savings', name: 'Savings', parentAccountId: 'bank' },
  { id: 'investments', name: 'Investments' },
  { id: 'brokerage', name: 'Brokerage', parentAccountId: 'investments' },
];

const snapshots: BalanceSnapshot[] = [
  { accountId: 'cash', period: '2025-05', amount: 100 },
  { accountId: 'savings', period: '2025-05', amount: 200 },
  { accountId: 'brokerage', period: '2025-05', amount: 300 },
  { accountId: 'cash', period: '2025-06', amount: 110 },
  { accountId: 'savings', period: '2025-06', amount: 220 },
  { accountId: 'brokerage', period: '2025-06', amount: 330 },
  { accountId: 'cash', period: '2025-12', amount: 200 },
  { accountId: 'savings', period: '2025-12', amount: 300 },
  { accountId: 'brokerage', period: '2025-12', amount: 300 },
  { accountId: 'cash', period: '2024-12', amount: 100 },
  { accountId: 'savings', period: '2024-12', amount: 200 },
  { accountId: 'brokerage', period: '2024-12', amount: 300 },
];

describe('portfolio balances', () => {
  it('selects a month or year-end balance period', () => {
    expect(selectedBalancePeriod({ year: 2025, month: 5, view: 'month' })).toBe('2025-06');
    expect(selectedBalancePeriod({ year: 2025, month: 5, view: 'year' })).toBe('2025-12');
  });

  it('formats comparison periods in the selected locale', () => {
    expect(formatBalancePeriod('2025-05', 'en-EN')).toBe('May 2025');
    expect(formatBalancePeriod('2025-05', 'pt-PT')).toContain('maio');
  });

  it('aggregates children into parent and portfolio totals without double counting', () => {
    const report = buildPortfolioOverview(accounts, snapshots, { year: 2025, month: 5, view: 'month' });
    expect(report.accounts.map(({ name, amount }) => ({ name, amount }))).toEqual([
      { name: 'Bank', amount: 330 },
      { name: 'Investments', amount: 330 },
    ]);
    expect(report.amount).toBe(660);
    expect(report.recordedLeafCount).toBe(3);
    expect(report.leafCount).toBe(3);
    expect(report.complete).toBe(true);
  });

  it('compares a monthly snapshot with the immediately previous month', () => {
    const report = buildPortfolioOverview(accounts, snapshots, { year: 2025, month: 5, view: 'month' });
    expect(report.period).toBe('2025-06');
    expect(report.previousPeriod).toBe('2025-05');
    expect(report.changeAmount).toBe(60);
    expect(report.changePercent).toBe(10);
  });

  it('compares the year-end balance with the previous year-end', () => {
    const report = buildPortfolioOverview(accounts, snapshots, { year: 2025, month: 5, view: 'year' });
    expect(report.period).toBe('2025-12');
    expect(report.previousPeriod).toBe('2024-12');
    expect(report.amount).toBe(800);
    expect(report.changeAmount).toBe(200);
    expect(report.changePercent).toBeCloseTo(100 / 3);
  });

  it('keeps missing leaf balances visible and disables comparison for partial totals', () => {
    const partial = snapshots.filter((snapshot) => snapshot.period === '2025-06' && snapshot.accountId === 'cash');
    const report = buildPortfolioOverview(accounts, partial, { year: 2025, month: 5, view: 'month' });
    expect(report.amount).toBe(110);
    expect(report.recordedLeafCount).toBe(1);
    expect(report.leafCount).toBe(3);
    expect(report.complete).toBe(false);
    expect(report.changeAmount).toBeNull();
    expect(report.accounts[0]).toMatchObject({
      name: 'Bank',
      amount: 110,
      recordedLeafCount: 1,
      leafCount: 2,
      complete: false,
    });
  });

  it('returns gaps for months without snapshots and a chart line for adjacent recorded months', () => {
    const trend = buildBalanceTrend(accounts, snapshots, { year: 2025, month: 5, view: 'month' });
    expect(trend.map(({ period, amount }) => [period, amount])).toEqual([
      ['2025-01', null],
      ['2025-02', null],
      ['2025-03', null],
      ['2025-04', null],
      ['2025-05', 600],
      ['2025-06', 660],
    ]);
    const chart = buildBalanceChartModel(accounts, snapshots, { year: 2025, month: 5, view: 'month' });
    expect(chart.points).toHaveLength(6);
    expect(chart.segments).toHaveLength(1);
    expect(chart.points[3]?.y).toBeNull();
    expect(chart.points[4]?.y).not.toBeNull();
  });

  it('identifies leaf accounts and upserts snapshots by account and month', () => {
    expect(leafAccounts(accounts).map((account) => account.id)).toEqual(['cash', 'savings', 'brokerage']);
    const updated = createSnapshot(snapshots, { accountId: 'cash', period: '2025-06', amount: 125 });
    expect(updated).toHaveLength(snapshots.length);
    expect(updated.find((snapshot) => snapshot.accountId === 'cash' && snapshot.period === '2025-06')?.amount).toBe(
      125,
    );
  });

  it('keeps archived values in history and compares only categories active in the selected month', () => {
    const archivedAccounts = setAccountArchiveState(accounts, 'cash', '2025-06');
    const history = [
      ...snapshots,
      { accountId: 'savings', period: '2025-07', amount: 240 },
      { accountId: 'brokerage', period: '2025-07', amount: 360 },
    ];
    const past = buildPortfolioOverview(archivedAccounts, history, { year: 2025, month: 4, view: 'month' });
    const future = buildPortfolioOverview(archivedAccounts, history, { year: 2025, month: 6, view: 'month' });
    expect(past.accounts[0]?.children.map((account) => account.id)).toContain('cash');
    expect(future.accounts[0]?.children.map((account) => account.id)).not.toContain('cash');
    expect(future.leafCount).toBe(2);
    expect(future.previousAmount).toBe(550);
    expect(future.changeAmount).toBe(50);
    expect(future.changePercent).toBeCloseTo((50 / 550) * 100);
    expect(leafAccounts(archivedAccounts).map((account) => account.id)).not.toContain('cash');
  });

  it('archives and restores a full category subtree without touching its snapshots', () => {
    const nestedAccounts: Account[] = [
      { id: 'grandchild', name: 'Grandchild', parentAccountId: 'child' },
      { id: 'child', name: 'Child', parentAccountId: 'root' },
      { id: 'root', name: 'Root' },
    ];
    const archived = setAccountArchiveState(nestedAccounts, 'root', '2025-06');
    expect(archived.filter((account) => account.archivedFromPeriod)).toHaveLength(3);
    const restoredSubtree = setAccountArchiveState(archived, 'root');
    expect(restoredSubtree.every((account) => account.archivedFromPeriod === undefined)).toBe(true);
    expect(snapshots.find((snapshot) => snapshot.accountId === 'cash' && snapshot.period === '2025-06')?.amount).toBe(
      110,
    );
  });

  it('rejects invalid snapshot periods and non-finite amounts', () => {
    expect(() => createSnapshot([], { accountId: 'cash', period: '2025-13', amount: 2 })).toThrow(RangeError);
    expect(() => createSnapshot([], { accountId: 'cash', period: '2025-06', amount: Number.NaN })).toThrow(RangeError);
  });
});
