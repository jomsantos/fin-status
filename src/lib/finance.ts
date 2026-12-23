export type EntryType = 'income' | 'expense';
export type ViewMode = 'month' | 'year';

export interface Entry {
  id?: string;
  name: string;
  subcategory?: string;
  category: string;
  type: EntryType;
  amount: number;
  date: string;
  icon?: string;
}

export interface Totals {
  income: number;
  expense: number;
  balance: number;
}

export interface CategorySummary {
  name: string;
  amount: number;
  share: number;
}

export const categories = [
  { name: 'Home', color: '#4e8660', subcategories: ['Rent', 'Utilities', 'Home supplies'] },
  { name: 'Food & dining', color: '#91b49b', subcategories: ['Groceries', 'Restaurants', 'Coffee'] },
  { name: 'Transport', color: '#d1a47d', subcategories: ['Public transport', 'Fuel', 'Ride share'] },
  { name: 'Lifestyle', color: '#d8ddd5', subcategories: ['Shopping', 'Wellness', 'Entertainment'] },
  { name: 'Other', color: '#e8ece7', subcategories: ['Gifts', 'Fees', 'Miscellaneous'] },
] as const;

export const monthNames = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export function entriesForPeriod(entries: Entry[], year: number, month: number, view: ViewMode): Entry[] {
  return entries.filter((entry) => {
    const date = parseDate(entry.date);
    return date.getFullYear() === year && (view === 'year' || date.getMonth() === month);
  });
}

export function calculateTotals(entries: Entry[]): Totals {
  const result = entries.reduce(
    (totals, entry) => {
      totals[entry.type] += entry.amount;
      return totals;
    },
    { income: 0, expense: 0 },
  );
  return { ...result, balance: result.income - result.expense };
}

export function percentChange(current: number, previous: number): number {
  return previous === 0 ? 0 : ((current - previous) / Math.abs(previous)) * 100;
}

export function comparePeriod(entries: Entry[], year: number, month: number, view: ViewMode): Totals {
  return view === 'year'
    ? calculateTotals(entriesForPeriod(entries, year - 1, month, 'year'))
    : calculateTotals(entriesForPeriod(entries, month === 0 ? year - 1 : year, (month + 11) % 12, 'month'));
}

export function categoryBreakdown(entries: Entry[]): CategorySummary[] {
  const byCategory = new Map<string, number>();
  for (const entry of entries) {
    if (entry.type === 'expense') byCategory.set(entry.category, (byCategory.get(entry.category) ?? 0) + entry.amount);
  }
  const total = [...byCategory.values()].reduce((sum, amount) => sum + amount, 0);
  return [...byCategory].map(([name, amount]) => ({ name, amount, share: total === 0 ? 0 : amount / total }));
}

export function formatCurrency(amount: number, locale: 'en-EN' | 'pt-PT' = 'en-EN'): string {
  return new Intl.NumberFormat(locale === 'pt-PT' ? 'pt-PT' : 'en-GB', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function parseDate(value: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) throw new RangeError(`Invalid date: ${value}`);
  const [, year, month, day] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  if (date.getFullYear() !== Number(year) || date.getMonth() !== Number(month) - 1 || date.getDate() !== Number(day)) {
    throw new RangeError(`Invalid date: ${value}`);
  }
  return date;
}

export function createDemoEntries(): Entry[] {
  const demo: Entry[] = [
    {
      name: 'Monthly salary',
      subcategory: 'Acme Studio',
      category: 'Income',
      type: 'income',
      amount: 4500,
      date: '2025-06-01',
      icon: '↗',
    },
    {
      name: 'Apartment rent',
      subcategory: 'Rent',
      category: 'Home',
      type: 'expense',
      amount: 1120,
      date: '2025-06-02',
      icon: '⌂',
    },
    {
      name: 'Market & Co.',
      subcategory: 'Groceries',
      category: 'Food & dining',
      type: 'expense',
      amount: 86.4,
      date: '2025-06-04',
      icon: '⌑',
    },
    {
      name: 'Freelance project',
      subcategory: 'Side income',
      category: 'Income',
      type: 'income',
      amount: 320,
      date: '2025-06-06',
      icon: '↗',
    },
    {
      name: 'Metro pass',
      subcategory: 'Public transport',
      category: 'Transport',
      type: 'expense',
      amount: 40,
      date: '2025-06-08',
      icon: '↗',
    },
    {
      name: 'Sunday brunch',
      subcategory: 'Restaurants',
      category: 'Food & dining',
      type: 'expense',
      amount: 32.5,
      date: '2025-06-09',
      icon: '◒',
    },
    {
      name: 'Home electricity',
      subcategory: 'Utilities',
      category: 'Home',
      type: 'expense',
      amount: 74.8,
      date: '2025-06-11',
      icon: 'ϟ',
    },
    {
      name: 'Bookshop',
      subcategory: 'Shopping',
      category: 'Lifestyle',
      type: 'expense',
      amount: 28.9,
      date: '2025-06-12',
      icon: '▤',
    },
  ];
  for (const year of [2024, 2025])
    for (let month = 0; month < 12; month += 1) {
      if (year === 2025 && month >= 5) continue;
      const season = 1 + Math.sin(((month + 1) / 12) * Math.PI * 2) * 0.035;
      const date = `${year}-${String(month + 1).padStart(2, '0')}`;
      demo.push({
        name: 'Monthly salary',
        subcategory: 'Acme Studio',
        category: 'Income',
        type: 'income',
        amount: Math.round(4500 * season * 100) / 100,
        date: `${date}-01`,
        icon: '↗',
      });
      demo.push({
        name: 'Monthly spending',
        subcategory: 'Monthly category total',
        category: 'Home',
        type: 'expense',
        amount: Math.round((1900 + (month % 3) * 55) * season * 100) / 100,
        date: `${date}-15`,
        icon: '•',
      });
    }
  return demo.map((entry, index) => ({ ...entry, id: `demo-${index}` }));
}
