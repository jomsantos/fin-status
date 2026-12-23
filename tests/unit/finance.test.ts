import { describe, expect, it } from 'vitest';
import {
  calculateTotals,
  categoryBreakdown,
  comparePeriod,
  type Entry,
  entriesForPeriod,
  formatCurrency,
  parseDate,
  percentChange,
} from '../../src/lib/finance';

const entry = (overrides: Partial<Entry> = {}): Entry => ({
  name: 'Example',
  category: 'Home',
  type: 'expense',
  amount: 100,
  date: '2025-06-10',
  ...overrides,
});

describe('financial calculations', () => {
  it('calculates income, expenses, and balance', () => {
    expect(calculateTotals([entry({ type: 'income', amount: 800 }), entry({ amount: 125.5 })])).toEqual({
      income: 800,
      expense: 125.5,
      balance: 674.5,
    });
  });

  it('returns zero percentage change when the previous value is zero', () => {
    expect(percentChange(50, 0)).toBe(0);
  });

  it('calculates positive and negative percentage change', () => {
    expect(percentChange(120, 100)).toBe(20);
    expect(percentChange(75, 100)).toBe(-25);
  });

  it('formats euro amounts in the selected locale with two decimal places', () => {
    expect(formatCurrency(1234.5)).toBe('€1,234.50');
    expect(formatCurrency(1234.5, 'en-EN')).toBe('€1,234.50');
    expect(formatCurrency(1234.5, 'pt-PT')).toBe('1234,50 €');
  });

  it('filters periods without leaking adjacent months or years', () => {
    const records = [entry(), entry({ date: '2025-05-31' }), entry({ date: '2024-06-10' })];
    expect(entriesForPeriod(records, 2025, 5, 'month')).toEqual([records[0]]);
    expect(entriesForPeriod(records, 2025, 5, 'year')).toEqual(records.slice(0, 2));
  });

  it('compares January with December in the previous calendar year', () => {
    const records = [entry({ date: '2024-12-10', amount: 75 }), entry({ date: '2025-01-10', amount: 90 })];
    expect(comparePeriod(records, 2025, 0, 'month').expense).toBe(75);
  });

  it('compares a year with the prior calendar year', () => {
    const records = [entry({ date: '2024-02-01', amount: 50 }), entry({ date: '2025-02-01', amount: 80 })];
    expect(comparePeriod(records, 2025, 0, 'year').expense).toBe(50);
  });

  it('aggregates expense categories and excludes income', () => {
    const result = categoryBreakdown([
      entry({ amount: 25 }),
      entry({ amount: 75 }),
      entry({ category: 'Food', amount: 100 }),
      entry({ type: 'income', amount: 900 }),
    ]);
    expect(result).toEqual([
      { name: 'Home', amount: 100, share: 0.5 },
      { name: 'Food', amount: 100, share: 0.5 },
    ]);
  });

  it('handles no expenses in category aggregation', () => {
    expect(categoryBreakdown([entry({ type: 'income' })])).toEqual([]);
    expect(categoryBreakdown([entry({ amount: 0 })])).toEqual([{ name: 'Home', amount: 0, share: 0 }]);
  });

  it('rejects invalid calendar dates', () => {
    expect(() => parseDate('2025-02-29')).toThrow(RangeError);
    expect(() => parseDate('2025-2-29')).toThrow(RangeError);
    expect(parseDate('2024-02-29').getDate()).toBe(29);
  });
});
