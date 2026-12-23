import { describe, expect, it } from 'vitest';
import {
  buildChartModel,
  buildDashboardData,
  buildDonutBackground,
  categoryColor,
  createEntry,
  defaultEntryDate,
  entryInputFromForm,
  getPeriodHint,
  getPeriodLabel,
  type PeriodSelection,
  visibleCategories,
  visibleTransactions,
} from '../../src/lib/dashboardModel';
import type { CategorySummary, Entry } from '../../src/lib/finance';

const entries: Entry[] = [
  { id: 'salary', name: 'Salary', category: 'Income', type: 'income', amount: 1000, date: '2025-06-05' },
  { id: 'rent', name: 'Rent', category: 'Home', type: 'expense', amount: 200, date: '2025-06-10' },
  { id: 'groceries', name: 'Groceries', category: 'Food & dining', type: 'expense', amount: 50, date: '2025-05-12' },
];

describe('dashboard model', () => {
  it('formats month and year periods in the selected locale', () => {
    expect(getPeriodLabel({ year: 2025, month: 5, view: 'month' }, 'en-EN')).toBe('June 2025');
    expect(getPeriodLabel({ year: 2025, month: 5, view: 'month' }, 'pt-PT')).toBe('junho 2025');
    expect(getPeriodLabel({ year: 2025, month: 5, view: 'year' }, 'en-EN')).toBe('2025');
  });

  it('describes the matching previous month and calendar year', () => {
    expect(getPeriodHint({ year: 2025, month: 5, view: 'month' }, 'en-EN', 'Compared to {period}')).toBe(
      'Compared to May 2025',
    );
    expect(getPeriodHint({ year: 2025, month: 0, view: 'month' }, 'en-EN', 'Compared to {period}')).toBe(
      'Compared to December 2024',
    );
    expect(getPeriodHint({ year: 2025, month: 5, view: 'year' }, 'pt-PT', 'Comparado com {period}')).toBe(
      'Comparado com 2024',
    );
  });

  it('builds sorted month totals, comparisons, and category summaries', () => {
    const period: PeriodSelection = { year: 2025, month: 5, view: 'month' };
    const result = buildDashboardData(entries, period, 'en-EN', 'Compared to {period}');
    expect(result.entries.map((entry) => entry.id)).toEqual(['rent', 'salary']);
    expect(result.totals).toEqual({ income: 1000, expense: 200, balance: 800 });
    expect(result.previous).toEqual({ income: 0, expense: 50, balance: -50 });
    expect(result.changes.balance.percent).toBe(1700);
    expect(result.changes.balance.favorable).toBe(true);
    expect(result.changes.expense.percent).toBe(300);
    expect(result.changes.expense.favorable).toBe(false);
    expect(result.categories).toEqual([{ name: 'Home', amount: 200, share: 1 }]);
    expect(result.periodLabel).toBe('June 2025');

    const unchanged = buildDashboardData(
      [{ id: 'zero', name: 'No spend', category: 'Home', type: 'expense', amount: 0, date: '2025-06-02' }],
      period,
      'en-EN',
      'Compared to {period}',
    );
    expect(unchanged.changes.expense).toEqual({ percent: 0, favorable: true });
  });

  it('builds monthly and yearly chart points with localized month labels', () => {
    const monthly = buildChartModel(entries, { year: 2025, month: 5, view: 'month' }, 'en-EN');
    expect(monthly.points).toHaveLength(6);
    expect(monthly.points[0]?.label).toBe('Jan');
    expect(monthly.points[4]).toMatchObject({ key: '2025-4', label: 'May', income: 0, expense: 50 });
    expect(monthly.points[5]).toMatchObject({ key: '2025-5', label: 'Jun', income: 1000, expense: 200 });
    expect(monthly.incomeLine).toContain(',');
    expect(monthly.expenseLine).toContain(',');

    const yearly = buildChartModel(entries, { year: 2025, month: 5, view: 'year' }, 'pt-PT');
    expect(yearly.points).toHaveLength(12);
    expect(yearly.points[5]).toMatchObject({ label: 'jun.', income: 1000, expense: 200 });

    const scaled = buildChartModel(
      [
        { name: 'Large salary', category: 'Income', type: 'income', amount: 9000, date: '2025-06-01' },
        { name: 'Large expense', category: 'Home', type: 'expense', amount: 6000, date: '2025-06-02' },
      ],
      { year: 2025, month: 5, view: 'month' },
      'en-EN',
    );
    expect(scaled.points[5]?.incomeY).toBeCloseTo(22.39, 1);
    expect(scaled.points[5]?.expenseY).toBeCloseTo(59.6, 1);
    expect(scaled.grid[3]?.value).toBeCloseTo(10080, 5);
  });

  it('creates category chart colors and an empty fallback', () => {
    const summary: CategorySummary[] = [
      { name: 'Home', amount: 200, share: 0.8 },
      { name: 'Food & dining', amount: 50, share: 0.2 },
    ];
    expect(categoryColor(0)).toBe('#4e8660');
    expect(categoryColor(5)).toBe('#4e8660');
    expect(buildDonutBackground([])).toBe('#e8ece7');
    expect(buildDonutBackground(summary)).toBe('conic-gradient(#4e8660 0% 80%,#91b49b 80% 100%)');
  });

  it('limits visible categories and transactions until expanded', () => {
    const categories: CategorySummary[] = Array.from({ length: 5 }, (_, index) => ({
      name: `Category ${index}`,
      amount: index,
      share: 0.2,
    }));
    const transactions = Array.from({ length: 6 }, (_, index) => ({
      id: String(index),
      name: `Entry ${index}`,
      category: 'Home',
      type: 'expense' as const,
      amount: index + 1,
      date: '2025-06-01',
    }));
    expect(visibleCategories(categories, false)).toHaveLength(4);
    expect(visibleCategories(categories, true)).toHaveLength(5);
    expect(visibleTransactions(transactions, false)).toHaveLength(5);
    expect(visibleTransactions(transactions, true)).toHaveLength(6);
  });

  it('uses the selected month and a safe day for the default entry date', () => {
    expect(defaultEntryDate({ year: 2025, month: 0, view: 'month' }, new Date(2025, 0, 31))).toBe('2025-01-28');
    expect(defaultEntryDate({ year: 2025, month: 11, view: 'year' }, new Date(2025, 6, 12))).toBe('2025-12-12');
  });

  it('creates valid normalized entries and rejects unusable input', () => {
    expect(
      createEntry(
        {
          name: '  Pay  ',
          type: 'income',
          amount: 125.5,
          category: 'Home',
          subcategory: 'ignored',
          date: '2025-06-01',
        },
        'new-id',
      ),
    ).toEqual({
      id: 'new-id',
      name: 'Pay',
      category: 'Income',
      type: 'income',
      amount: 125.5,
      date: '2025-06-01',
      subcategory: 'ignored',
      icon: '↗',
    });
    expect(
      createEntry(
        { name: '  Food  ', type: 'expense', amount: 12, category: 'Home', subcategory: ' ', date: '2025-06-01' },
        'expense-id',
      ),
    ).toEqual({
      id: 'expense-id',
      name: 'Food',
      category: 'Home',
      type: 'expense',
      amount: 12,
      date: '2025-06-01',
      icon: '•',
    });
    expect(
      createEntry(
        { name: ' ', type: 'expense', amount: 12, category: 'Home', subcategory: '', date: '2025-06-01' },
        'bad-name',
      ),
    ).toBeNull();
    expect(
      createEntry(
        { name: 'Bad amount', type: 'expense', amount: 0, category: 'Home', subcategory: '', date: '2025-06-01' },
        'bad-amount',
      ),
    ).toBeNull();
    expect(() =>
      createEntry(
        { name: 'Bad date', type: 'expense', amount: 12, category: 'Home', subcategory: '', date: '2025-02-30' },
        'bad-date',
      ),
    ).toThrow(RangeError);
  });

  it('parses entry form values and applies defaults for absent fields', () => {
    const form = new FormData();
    form.set('name', 'Rent');
    form.set('type', 'expense');
    form.set('amount', '800');
    form.set('category', 'Home');
    form.set('subcategory', 'Monthly');
    form.set('date', '2025-06-01');
    expect(entryInputFromForm(form)).toEqual({
      name: 'Rent',
      type: 'expense',
      amount: 800,
      category: 'Home',
      subcategory: 'Monthly',
      date: '2025-06-01',
    });
    expect(entryInputFromForm(new FormData())).toEqual({
      name: '',
      type: 'expense',
      amount: 0,
      category: '',
      subcategory: '',
      date: '',
    });
    const incomeForm = new FormData();
    incomeForm.set('type', 'income');
    expect(entryInputFromForm(incomeForm).type).toBe('income');
  });
});
