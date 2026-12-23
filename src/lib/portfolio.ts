import { intlLocale, type Locale } from '../locales/messages';

export interface Account {
  id: string;
  name: string;
  parentAccountId?: string;
  archivedFromPeriod?: string;
}

export interface BalanceSnapshot {
  accountId: string;
  period: string;
  amount: number;
}

export interface FinanceStore {
  accounts: Account[];
  snapshots: BalanceSnapshot[];
  entries: import('./finance').Entry[];
}

export interface AccountBalanceNode extends Account {
  children: AccountBalanceNode[];
  amount: number;
  recordedLeafCount: number;
  leafCount: number;
  complete: boolean;
  previousAmount: number | null;
  changeAmount: number | null;
  changePercent: number | null;
}

export interface PortfolioOverview {
  period: string;
  previousPeriod: string;
  accounts: AccountBalanceNode[];
  amount: number;
  previousAmount: number;
  recordedLeafCount: number;
  leafCount: number;
  complete: boolean;
  changeAmount: number | null;
  changePercent: number | null;
}

export interface BalanceTrendPoint {
  period: string;
  amount: number | null;
  recordedLeafCount: number;
  leafCount: number;
}

export interface BalanceChartPoint extends BalanceTrendPoint {
  x: number;
  y: number | null;
}

export interface BalanceChartModel {
  width: number;
  height: number;
  left: number;
  right: number;
  points: BalanceChartPoint[];
  grid: Array<{ value: number; y: number }>;
  segments: string[];
}

export interface MonthSelection {
  year: number;
  month: number;
  view: 'month' | 'year';
}

const monthPattern = /^\d{4}-(0[1-9]|1[0-2])$/;

export function isValidSnapshotPeriod(period: string): boolean {
  return monthPattern.test(period);
}

export function selectedBalancePeriod(selection: MonthSelection): string {
  const month = selection.view === 'year' ? 12 : selection.month + 1;
  return `${selection.year}-${String(month).padStart(2, '0')}`;
}

export function formatBalancePeriod(period: string, locale: Locale): string {
  if (!isValidSnapshotPeriod(period)) throw new RangeError(`Invalid snapshot period: ${period}`);
  const [year, month] = period.split('-').map(Number);
  return new Intl.DateTimeFormat(intlLocale(locale), { month: 'long', year: 'numeric' }).format(
    new Date(year, month - 1, 1),
  );
}

function previousBalancePeriod(period: string, view: MonthSelection['view']): string {
  const [yearText, monthText] = period.split('-');
  const year = Number(yearText);
  const month = Number(monthText);
  if (view === 'year') return `${year - 1}-12`;
  const previous = new Date(year, month - 2, 1);
  return `${previous.getFullYear()}-${String(previous.getMonth() + 1).padStart(2, '0')}`;
}

function snapshotMap(snapshots: BalanceSnapshot[], period: string): Map<string, number> {
  return new Map(
    snapshots.filter((snapshot) => snapshot.period === period).map((snapshot) => [snapshot.accountId, snapshot.amount]),
  );
}

function accountTree(
  accounts: Account[],
  snapshots: BalanceSnapshot[],
  period: string,
  leafScope?: ReadonlySet<string>,
): AccountBalanceNode[] {
  if (leafScope) {
    const accountsById = new Map(accounts.map((account) => [account.id, account]));
    const scopedAccountIds = new Set<string>();
    for (const leafId of leafScope) {
      let account = accountsById.get(leafId);
      while (account && !scopedAccountIds.has(account.id)) {
        scopedAccountIds.add(account.id);
        account = account.parentAccountId ? accountsById.get(account.parentAccountId) : undefined;
      }
    }
    accounts = accounts.filter((account) => scopedAccountIds.has(account.id));
  }
  const values = snapshotMap(snapshots, period);
  const childrenByParent = new Map<string | undefined, Account[]>();
  for (const account of accounts) {
    const siblings = childrenByParent.get(account.parentAccountId) ?? [];
    siblings.push(account);
    childrenByParent.set(account.parentAccountId, siblings);
  }

  const build = (account: Account): AccountBalanceNode | null => {
    if (account.archivedFromPeriod && period > account.archivedFromPeriod) return null;
    const allChildren = childrenByParent.get(account.id) ?? [];
    const children = allChildren.map(build).filter((child): child is AccountBalanceNode => child !== null);
    if (allChildren.length > 0 && children.length === 0) return null;
    const leafCount = children.length ? children.reduce((count, child) => count + child.leafCount, 0) : 1;
    const recordedLeafCount = children.length
      ? children.reduce((count, child) => count + child.recordedLeafCount, 0)
      : values.has(account.id)
        ? 1
        : 0;
    const amount = children.length
      ? children.reduce((sum, child) => sum + child.amount, 0)
      : (values.get(account.id) ?? 0);
    return {
      ...account,
      children,
      amount,
      recordedLeafCount,
      leafCount,
      complete: recordedLeafCount === leafCount,
      previousAmount: null,
      changeAmount: null,
      changePercent: null,
    };
  };

  return (childrenByParent.get(undefined) ?? [])
    .map(build)
    .filter((account): account is AccountBalanceNode => account !== null);
}

function addAccountComparisons(current: AccountBalanceNode[], previous: AccountBalanceNode[]): AccountBalanceNode[] {
  const previousById = new Map(previous.map((account) => [account.id, account]));
  return current.map((account) => {
    const previousAccount = previousById.get(account.id);
    const children = addAccountComparisons(account.children, previousAccount?.children ?? []);
    const sameScope = previousAccount !== undefined && sameIds(leafIds([account]), leafIds([previousAccount]));
    const previousAmount = sameScope && previousAccount?.complete ? previousAccount.amount : null;
    const changeAmount = account.complete && previousAmount !== null ? account.amount - previousAmount : null;
    let changePercent: number | null = null;
    if (changeAmount !== null && previousAmount !== null) {
      changePercent = previousAmount === 0 ? 0 : (changeAmount / Math.abs(previousAmount)) * 100;
    }
    return {
      ...account,
      children,
      previousAmount,
      changeAmount,
      changePercent,
    };
  });
}

function treeTotals(accounts: AccountBalanceNode[]) {
  return accounts.reduce(
    (result, account) => ({
      amount: result.amount + account.amount,
      recordedLeafCount: result.recordedLeafCount + account.recordedLeafCount,
      leafCount: result.leafCount + account.leafCount,
    }),
    { amount: 0, recordedLeafCount: 0, leafCount: 0 },
  );
}

function leafIds(accounts: AccountBalanceNode[]): string[] {
  return accounts.flatMap((account) => (account.children.length ? leafIds(account.children) : [account.id]));
}

function sameIds(left: string[], right: string[]): boolean {
  return left.length === right.length && left.every((id) => right.includes(id));
}

export function buildPortfolioOverview(
  accounts: Account[],
  snapshots: BalanceSnapshot[],
  selection: MonthSelection,
): PortfolioOverview {
  const period = selectedBalancePeriod(selection);
  const previousPeriod = previousBalancePeriod(period, selection.view);
  const currentTree = accountTree(accounts, snapshots, period);
  const currentLeafScope = new Set(leafIds(currentTree));
  const previousTree = accountTree(accounts, snapshots, previousPeriod, currentLeafScope);
  const accountBalances = addAccountComparisons(currentTree, previousTree);
  const current = treeTotals(currentTree);
  const previous = treeTotals(previousTree);
  const complete = current.leafCount > 0 && current.recordedLeafCount === current.leafCount;
  const previousComplete = previous.leafCount > 0 && previous.recordedLeafCount === previous.leafCount;
  const comparable = complete && previousComplete;
  const changeAmount = comparable ? current.amount - previous.amount : null;
  return {
    period,
    previousPeriod,
    accounts: accountBalances,
    ...current,
    complete,
    changeAmount,
    changePercent:
      changeAmount === null ? null : previous.amount === 0 ? 0 : (changeAmount / Math.abs(previous.amount)) * 100,
    previousAmount: previous.amount,
  };
}

export function buildBalanceTrend(
  accounts: Account[],
  snapshots: BalanceSnapshot[],
  selection: MonthSelection,
): BalanceTrendPoint[] {
  const count = selection.view === 'year' ? 12 : 6;
  const endDate = new Date(selection.year, selection.view === 'year' ? 11 : selection.month, 1);
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(endDate.getFullYear(), endDate.getMonth() - (count - index - 1), 1);
    const period = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const totals = treeTotals(accountTree(accounts, snapshots, period));
    return {
      period,
      amount: totals.recordedLeafCount > 0 ? totals.amount : null,
      recordedLeafCount: totals.recordedLeafCount,
      leafCount: totals.leafCount,
    };
  });
}

export function buildBalanceChartModel(
  accounts: Account[],
  snapshots: BalanceSnapshot[],
  selection: MonthSelection,
): BalanceChartModel {
  const trend = buildBalanceTrend(accounts, snapshots, selection);
  const width = 560;
  const height = 172;
  const left = 34;
  const right = 8;
  const top = 8;
  const bottom = 24;
  const max = Math.max(1000, ...trend.map((point) => point.amount ?? 0)) * 1.08;
  const plotHeight = height - top - bottom;
  const x = (index: number) => left + (index * (width - left - right)) / Math.max(1, trend.length - 1);
  const y = (value: number) => top + plotHeight - (value / max) * plotHeight;
  const points = trend.map((point, index) => ({
    ...point,
    x: x(index),
    y: point.amount === null ? null : y(point.amount),
  }));
  const segments: string[] = [];
  let segment: string[] = [];
  for (const point of points) {
    if (point.y === null) {
      if (segment.length > 1) segments.push(segment.join(' '));
      segment = [];
    } else {
      segment.push(`${point.x},${point.y}`);
    }
  }
  if (segment.length > 1) segments.push(segment.join(' '));
  return {
    width,
    height,
    left,
    right,
    points,
    grid: [0, 0.33, 0.66, 1].map((fraction) => {
      const value = max * fraction;
      return { value, y: y(value) };
    }),
    segments,
  };
}

export function leafAccounts(accounts: Account[]): Account[] {
  const parentIds = new Set(accounts.flatMap((account) => (account.parentAccountId ? [account.parentAccountId] : [])));
  return accounts.filter((account) => !parentIds.has(account.id) && !account.archivedFromPeriod);
}

export function setAccountArchiveState(accounts: Account[], accountId: string, archivedFromPeriod?: string): Account[] {
  const descendants = new Set<string>([accountId]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const account of accounts) {
      if (account.parentAccountId && descendants.has(account.parentAccountId) && !descendants.has(account.id)) {
        descendants.add(account.id);
        changed = true;
      }
    }
  }
  return accounts.map((account) => {
    if (!descendants.has(account.id)) return account;
    const updatedAccount = { ...account };
    if (archivedFromPeriod) updatedAccount.archivedFromPeriod = archivedFromPeriod;
    else delete updatedAccount.archivedFromPeriod;
    return updatedAccount;
  });
}

export function createSnapshot(snapshots: BalanceSnapshot[], next: BalanceSnapshot): BalanceSnapshot[] {
  if (!isValidSnapshotPeriod(next.period)) throw new RangeError(`Invalid snapshot period: ${next.period}`);
  if (!Number.isFinite(next.amount)) throw new RangeError('Snapshot amount must be a finite number.');
  return [
    ...snapshots.filter((snapshot) => snapshot.accountId !== next.accountId || snapshot.period !== next.period),
    next,
  ];
}
