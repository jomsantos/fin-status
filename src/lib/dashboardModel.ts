import { intlLocale, type Locale } from '../locales/messages';
import {
  type CategorySummary,
  calculateTotals,
  categories,
  categoryBreakdown,
  comparePeriod,
  type Entry,
  type EntryType,
  entriesForPeriod,
  parseDate,
  percentChange,
  type Totals,
  type ViewMode,
} from './finance';

export interface PeriodSelection {
  year: number;
  month: number;
  view: ViewMode;
}

export interface ChangeMetric {
  percent: number;
  favorable: boolean;
}

export interface DashboardData {
  entries: Entry[];
  totals: Totals;
  previous: Totals;
  changes: {
    balance: ChangeMetric;
    income: ChangeMetric;
    expense: ChangeMetric;
  };
  categories: CategorySummary[];
  periodLabel: string;
  periodHint: string;
}

export interface ChartPoint {
  key: string;
  label: string;
  income: number;
  expense: number;
}

export interface ChartGridLine {
  key: number;
  value: number;
  y: number;
  label: string;
}

export interface ChartModel {
  width: number;
  height: number;
  left: number;
  right: number;
  points: Array<ChartPoint & { x: number; incomeY: number; expenseY: number }>;
  grid: ChartGridLine[];
  incomeLine: string;
  expenseLine: string;
}

export interface EntryInput {
  name: string;
  type: EntryType;
  amount: number;
  category: string;
  subcategory: string;
  date: string;
}

export function getPeriodLabel({ year, month, view }: PeriodSelection, locale: Locale): string {
  const monthName = new Intl.DateTimeFormat(intlLocale(locale), { month: 'long' }).format(new Date(year, month, 1));
  return view === 'year' ? String(year) : `${monthName} ${year}`;
}

export function getPeriodHint({ year, month, view }: PeriodSelection, locale: Locale, comparedTo: string): string {
  if (view === 'year') return comparedTo.replace('{period}', String(year - 1));
  const previousMonth = (month + 11) % 12;
  const previousYear = month === 0 ? year - 1 : year;
  const monthName = new Intl.DateTimeFormat(intlLocale(locale), { month: 'long' }).format(
    new Date(previousYear, previousMonth, 1),
  );
  return comparedTo.replace('{period}', `${monthName} ${previousYear}`);
}

function changeMetric(current: number, previous: number, inverse = false): ChangeMetric {
  const percent = percentChange(current, previous);
  return { percent, favorable: inverse ? percent <= 0 : percent >= 0 };
}

export function buildDashboardData(
  entries: Entry[],
  period: PeriodSelection,
  locale: Locale,
  comparedTo: string,
): DashboardData {
  const selectedEntries = entriesForPeriod(entries, period.year, period.month, period.view);
  const totals = calculateTotals(selectedEntries);
  const previous = comparePeriod(entries, period.year, period.month, period.view);
  return {
    entries: [...selectedEntries].sort((a, b) => b.date.localeCompare(a.date)),
    totals,
    previous,
    changes: {
      balance: changeMetric(totals.balance, previous.balance),
      income: changeMetric(totals.income, previous.income),
      expense: changeMetric(totals.expense, previous.expense, true),
    },
    categories: categoryBreakdown(selectedEntries),
    periodLabel: getPeriodLabel(period, locale),
    periodHint: getPeriodHint(period, locale, comparedTo),
  };
}

export function buildChartModel(entries: Entry[], period: PeriodSelection, locale: Locale): ChartModel {
  const dates =
    period.view === 'year'
      ? Array.from({ length: 12 }, (_, month) => new Date(period.year, month, 1))
      : Array.from({ length: 6 }, (_, index) => new Date(period.year, period.month - 5 + index, 1));
  const data = dates.map((date) => {
    const totals = calculateTotals(entriesForPeriod(entries, date.getFullYear(), date.getMonth(), 'month'));
    return {
      key: `${date.getFullYear()}-${date.getMonth()}`,
      label: new Intl.DateTimeFormat(intlLocale(locale), { month: 'short' }).format(date),
      income: totals.income,
      expense: totals.expense,
    };
  });
  const width = 560;
  const height = 156;
  const left = 27;
  const right = 8;
  const top = 9;
  const bottom = 22;
  const max = Math.max(5000, ...data.map((point) => point.income), ...data.map((point) => point.expense)) * 1.12;
  const y = (value: number): number => top + (height - top - bottom) - (value / max) * (height - top - bottom);
  const points = data.map((point, index) => ({
    ...point,
    x: left + (index * (width - left - right)) / (data.length - 1),
    incomeY: y(point.income),
    expenseY: y(point.expense),
  }));
  const scale = [0, 0.33, 0.66, 1].map((fraction, index) => {
    const value = max * fraction;
    return {
      key: index,
      value,
      y: y(value),
      label: value === 0 ? '0' : `${(value / 1000).toFixed(value < 1000 ? 1 : 0)}k`,
    };
  });
  return {
    width,
    height,
    left,
    right,
    points,
    grid: scale,
    incomeLine: points.map((point) => `${point.x},${point.incomeY}`).join(' '),
    expenseLine: points.map((point) => `${point.x},${point.expenseY}`).join(' '),
  };
}

export function buildDonutBackground(breakdown: CategorySummary[]): string {
  if (breakdown.length === 0) return '#e8ece7';
  let start = 0;
  const stops = breakdown.map((item, index) => {
    const end = start + item.share * 100;
    const color = categories[index % categories.length].color;
    const segment = `${color} ${start}% ${end}%`;
    start = end;
    return segment;
  });
  return `conic-gradient(${stops.join(',')})`;
}

export function categoryColor(index: number): string {
  return categories[index % categories.length].color;
}

export function visibleCategories(items: CategorySummary[], showAll: boolean): CategorySummary[] {
  return showAll ? items : items.slice(0, 4);
}

export function visibleTransactions(items: Entry[], showAll: boolean): Entry[] {
  return showAll ? items : items.slice(0, 5);
}

export function defaultEntryDate(period: PeriodSelection, today = new Date()): string {
  return `${period.year}-${String(period.month + 1).padStart(2, '0')}-${String(Math.min(today.getDate(), 28)).padStart(2, '0')}`;
}

export function createEntry(input: EntryInput, id: string): Entry | null {
  const name = input.name.trim();
  const amount = Number(input.amount);
  if (!name || !Number.isFinite(amount) || amount <= 0) return null;
  parseDate(input.date);
  return {
    id,
    name,
    category: input.type === 'income' ? 'Income' : input.category,
    type: input.type,
    amount,
    date: input.date,
    ...(input.subcategory.trim() ? { subcategory: input.subcategory.trim() } : {}),
    icon: input.type === 'income' ? '↗' : '•',
  };
}

export function entryInputFromForm(data: FormData): EntryInput {
  return {
    name: String(data.get('name') ?? ''),
    type: data.get('type') === 'income' ? 'income' : 'expense',
    amount: Number(data.get('amount')),
    category: String(data.get('category') ?? ''),
    subcategory: String(data.get('subcategory') ?? ''),
    date: String(data.get('date') ?? ''),
  };
}
