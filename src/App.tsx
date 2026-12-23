import { type FormEvent, useMemo, useState } from 'react';
import {
  calculateTotals,
  categories,
  categoryBreakdown,
  comparePeriod,
  createDemoEntries,
  type Entry,
  entriesForPeriod,
  formatCurrency,
  monthNames,
  percentChange,
  type ViewMode,
} from './finance';

const storageKey = 'ledger.entries.v1';

function isEntry(value: unknown): value is Entry {
  if (!value || typeof value !== 'object') return false;
  const entry = value as Partial<Entry>;
  return (
    typeof entry.name === 'string' &&
    typeof entry.category === 'string' &&
    typeof entry.amount === 'number' &&
    Number.isFinite(entry.amount) &&
    typeof entry.date === 'string' &&
    (entry.type === 'income' || entry.type === 'expense')
  );
}

function loadEntries(): Entry[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
    if (Array.isArray(saved) && saved.every(isEntry)) {
      return saved.map((entry, index) => ({ ...entry, id: entry.id ?? `saved-${index}-${entry.date}-${entry.name}` }));
    }
  } catch {
    // Fall back to the demo data if a saved browser entry cannot be read.
  }
  return createDemoEntries();
}

function CurrencyChange({
  current,
  previous,
  inverse = false,
}: {
  current: number;
  previous: number;
  inverse?: boolean;
}) {
  const change = percentChange(current, previous);
  const positive = inverse ? change <= 0 : change >= 0;
  return (
    <span className={`change ${positive ? 'positive' : 'negative'}`}>
      {change >= 0 ? '↑' : '↓'} {Math.abs(change).toFixed(1)}%
    </span>
  );
}

function CashFlowChart({
  entries,
  year,
  view,
  month,
}: {
  entries: Entry[];
  year: number;
  month: number;
  view: ViewMode;
}) {
  const points =
    view === 'year'
      ? Array.from({ length: 12 }, (_, index) => new Date(year, index, 1))
      : Array.from({ length: 6 }, (_, index) => new Date(year, month - 5 + index, 1));
  const chartPoints = points.map((point) => {
    const pointTotals = calculateTotals(entriesForPeriod(entries, point.getFullYear(), point.getMonth(), 'month'));
    return {
      key: `${point.getFullYear()}-${point.getMonth()}`,
      label: monthNames[point.getMonth()].slice(0, 3),
      income: pointTotals.income,
      expense: pointTotals.expense,
    };
  });
  const labels = chartPoints.map((point) => point.label);
  const income = chartPoints.map((point) => point.income);
  const expenses = chartPoints.map((point) => point.expense);
  const width = 560;
  const height = 156;
  const left = 27;
  const right = 8;
  const top = 9;
  const bottom = 22;
  const max = Math.max(5000, ...income, ...expenses) * 1.12;
  const x = (index: number) => left + (index * (width - left - right)) / (labels.length - 1);
  const y = (value: number) => top + (height - top - bottom) - (value / max) * (height - top - bottom);
  const makeLine = (values: number[]) => values.map((value, index) => `${x(index)},${y(value)}`).join(' ');

  return (
    <div className="chart-wrap">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Income and expenses cash flow chart">
        {[0, 0.33, 0.66, 1].map((fraction) => {
          const value = max * fraction;
          return (
            <g key={fraction}>
              <line className="chart-grid" x1={left} x2={width - right} y1={y(value)} y2={y(value)} />
              <text className="chart-label" x="0" y={y(value) + 3}>
                {value === 0 ? '0' : `${(value / 1000).toFixed(value < 1000 ? 1 : 0)}k`}
              </text>
            </g>
          );
        })}
        <polyline
          points={makeLine(income)}
          fill="none"
          stroke="#4b805b"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polyline
          points={makeLine(expenses)}
          fill="none"
          stroke="#e1a47e"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {chartPoints.map(
          (point, index) =>
            point.income > 0 && (
              <circle
                key={`income-${point.key}`}
                cx={x(index)}
                cy={y(point.income)}
                r="3"
                fill="#4b805b"
                stroke="white"
                strokeWidth="2"
              />
            ),
        )}
        {chartPoints.map(
          (point, index) =>
            point.expense > 0 && (
              <circle
                key={`expense-${point.key}`}
                cx={x(index)}
                cy={y(point.expense)}
                r="3"
                fill="#e1a47e"
                stroke="white"
                strokeWidth="2"
              />
            ),
        )}
        {chartPoints.map((point, index) => (
          <text key={point.key} className="chart-label" textAnchor="middle" x={x(index)} y={height - 3}>
            {point.label}
          </text>
        ))}
      </svg>
    </div>
  );
}

export default function App() {
  const [entries, setEntries] = useState<Entry[]>(loadEntries);
  const [period, setPeriod] = useState(new Date(2025, 5, 1));
  const [view, setView] = useState<ViewMode>('month');
  const [showAll, setShowAll] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const selectedEntries = useMemo(
    () => entriesForPeriod(entries, period.getFullYear(), period.getMonth(), view),
    [entries, period, view],
  );
  const totals = calculateTotals(selectedEntries);
  const previous = comparePeriod(entries, period.getFullYear(), period.getMonth(), view);
  const breakdown = categoryBreakdown(selectedEntries);
  const periodLabel =
    view === 'year' ? String(period.getFullYear()) : `${monthNames[period.getMonth()]} ${period.getFullYear()}`;
  const periodHint =
    view === 'year'
      ? `Compared to ${period.getFullYear() - 1}`
      : `Compared to ${monthNames[(period.getMonth() + 11) % 12]} ${period.getMonth() === 0 ? period.getFullYear() - 1 : period.getFullYear()}`;
  const persist = (next: Entry[]) => {
    setEntries(next);
    localStorage.setItem(storageKey, JSON.stringify(next));
  };
  const movePeriod = (direction: -1 | 1) =>
    setPeriod(
      (current) => new Date(current.getFullYear(), current.getMonth() + direction * (view === 'year' ? 12 : 1), 1),
    );
  const submitEntry = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const type = formData.get('type') === 'income' ? 'income' : 'expense';
    const date = String(formData.get('date'));
    const entry: Entry = {
      id: crypto.randomUUID(),
      name: String(formData.get('name')).trim(),
      category: type === 'income' ? 'Income' : String(formData.get('category')),
      type,
      amount: Number(formData.get('amount')),
      date,
      ...(String(formData.get('subcategory')).trim()
        ? { subcategory: String(formData.get('subcategory')).trim() }
        : {}),
      icon: type === 'income' ? '↗' : '•',
    };
    if (!entry.name || !Number.isFinite(entry.amount) || entry.amount <= 0) return;
    persist([entry, ...entries]);
    const parsedDate = new Date(`${date}T00:00:00`);
    setPeriod(new Date(parsedDate.getFullYear(), parsedDate.getMonth(), 1));
    setIsAdding(false);
    event.currentTarget.reset();
  };
  const sortedEntries = [...selectedEntries].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#overview" aria-label="Ledger home">
          <span className="brand-mark">L</span>
          <span>
            ledger<span className="brand-dot">.</span>
          </span>
        </a>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          <a className="nav-item active" href="#overview">
            <span className="nav-icon">◫</span>Overview
          </a>
          <a className="nav-item" href="#transactions">
            <span className="nav-icon">↕</span>Transactions
          </a>
          <a className="nav-item" href="#categories">
            <span className="nav-icon">▦</span>Categories
          </a>
        </nav>
        <div className="sidebar-bottom">
          <div className="side-tip">
            <div className="tip-icon">✳</div>
            <strong>Small steps add up.</strong>
            <p>A clear view of your money makes every next step easier.</p>
          </div>
          <div className="profile">
            <span className="avatar">JS</span>
            <span>
              <b>Jamie Santos</b>
              <small>Personal account</small>
            </span>
            <span className="more">···</span>
          </div>
        </div>
      </aside>
      <main className="main-content" id="overview">
        <header className="topbar">
          <div className="breadcrumb">
            Your finances <span>/</span> <b>Overview</b>
          </div>
          <div className="top-actions">
            <span className="today-label">Personal dashboard</span>
            <button type="button" className="icon-button" aria-label="Notifications">
              ♧<i />
            </button>
          </div>
        </header>
        <section className="page-heading">
          <div>
            <div className="eyebrow">YOUR MONEY, IN PERSPECTIVE</div>
            <h1>Financial overview</h1>
            <p className="subtitle">A little more clarity, month by month.</p>
          </div>
          <button type="button" className="primary-button" onClick={() => setIsAdding(true)}>
            <span>＋</span> Add entry
          </button>
        </section>
        <section className="controls-row">
          <div className="period-control">
            <button type="button" aria-label="Previous period" onClick={() => movePeriod(-1)}>
              ‹
            </button>
            <strong id="periodLabel">{periodLabel}</strong>
            <button type="button" aria-label="Next period" onClick={() => movePeriod(1)}>
              ›
            </button>
          </div>
          <fieldset className="view-switch">
            <legend className="visually-hidden">Comparison view</legend>
            <button type="button" className={view === 'month' ? 'selected' : ''} onClick={() => setView('month')}>
              Month
            </button>
            <button type="button" className={view === 'year' ? 'selected' : ''} onClick={() => setView('year')}>
              Year
            </button>
          </fieldset>
          <span className="period-hint" id="periodHint">
            {periodHint}
          </span>
        </section>
        <section className="stats-grid" aria-label="Financial summary">
          <article className="stat-card balance-card">
            <div className="card-label">
              NET BALANCE <span className="info">i</span>
            </div>
            <div className="stat-value" id="balanceValue">
              {formatCurrency(totals.balance)}
            </div>
            <div className="stat-foot">
              <CurrencyChange current={totals.balance} previous={previous.balance} />
              <span>vs. previous {view}</span>
            </div>
            <div className="balance-spark" aria-hidden="true">
              <svg viewBox="0 0 170 44">
                <title>Decorative net balance trend</title>
                <path
                  d="M2 36 C16 31 19 24 31 29 S48 37 59 22 S75 17 84 23 S100 17 111 19 S130 7 141 13 S157 8 168 3"
                  fill="none"
                  stroke="#b7d2c2"
                  strokeWidth="2.5"
                />
                <path
                  d="M2 36 C16 31 19 24 31 29 S48 37 59 22 S75 17 84 23 S100 17 111 19 S130 7 141 13 S157 8 168 3 L168 44 L2 44Z"
                  fill="#d9e8dd"
                  opacity=".55"
                />
              </svg>
            </div>
          </article>
          <article className="stat-card">
            <div className="card-label">
              INCOME <span className="metric-icon income-icon">↗</span>
            </div>
            <div className="stat-value" id="incomeValue">
              {formatCurrency(totals.income)}
            </div>
            <div className="stat-foot">
              <CurrencyChange current={totals.income} previous={previous.income} />
              <span>vs. previous {view}</span>
            </div>
            <div className="mini-bar">
              <i style={{ width: `${Math.min(100, (totals.income / 6000) * 100)}%` }} />
            </div>
          </article>
          <article className="stat-card">
            <div className="card-label">
              EXPENSES <span className="metric-icon expense-icon">↘</span>
            </div>
            <div className="stat-value" id="expenseValue">
              {formatCurrency(totals.expense)}
            </div>
            <div className="stat-foot">
              <CurrencyChange current={totals.expense} previous={previous.expense} inverse />
              <span>vs. previous {view}</span>
            </div>
            <div className="mini-bar expense-bar">
              <i style={{ width: `${Math.min(100, (totals.expense / 4000) * 100)}%` }} />
            </div>
          </article>
        </section>
        <section className="content-grid">
          <article className="panel trend-panel">
            <div className="panel-heading">
              <div>
                <h2>Cash flow</h2>
                <p>Income and expenses over time</p>
              </div>
              <button
                type="button"
                className="quiet-button"
                onClick={() => setView(view === 'year' ? 'month' : 'year')}
              >
                {view === 'year' ? 'Yearly' : 'Monthly'} <span>⌄</span>
              </button>
            </div>
            <div className="legend">
              <span>
                <i className="legend-income" />
                Income
              </span>
              <span>
                <i className="legend-expense" />
                Expenses
              </span>
            </div>
            <CashFlowChart entries={entries} year={period.getFullYear()} month={period.getMonth()} view={view} />
          </article>
          <article className="panel category-panel" id="categories">
            <div className="panel-heading">
              <div>
                <h2>Spending breakdown</h2>
                <p>Where your money went</p>
              </div>
              <button type="button" className="dots-button" aria-label="More options">
                ···
              </button>
            </div>
            <div className="donut-row">
              <div
                className="donut"
                style={{
                  background: breakdown.length
                    ? `conic-gradient(${breakdown
                        .map((item, index, all) => {
                          const start = all.slice(0, index).reduce((sum, category) => sum + category.share * 100, 0);
                          return `${categories[index % categories.length].color} ${start}% ${start + item.share * 100}%`;
                        })
                        .join(',')})`
                    : '#e8ece7',
                }}
              >
                <div className="donut-center">
                  <strong>{`€${Math.round(totals.expense).toLocaleString('en-IE')}`}</strong>
                  <span>spent</span>
                </div>
              </div>
              <div className="donut-legend">
                {breakdown.slice(0, showAll ? undefined : 4).map((item, index) => (
                  <div className="legend-row" key={item.name}>
                    <i style={{ background: categories[index % categories.length].color }} />
                    {item.name}
                    <b>{Math.round(item.share * 100)}%</b>
                  </div>
                ))}
                {breakdown.length === 0 && <span className="empty-state">No expenses yet</span>}
              </div>
            </div>
            <button type="button" className="text-link" onClick={() => setShowAll(!showAll)}>
              {showAll ? 'Show less' : 'View all categories'} <span>{showAll ? '↑' : '→'}</span>
            </button>
          </article>
        </section>
        <section className="panel transactions-panel" id="transactions">
          <div className="panel-heading transaction-heading">
            <div>
              <h2>Recent activity</h2>
              <p>Your latest income and expenses</p>
            </div>
            <button type="button" className="text-link" onClick={() => setShowAll(!showAll)}>
              {showAll ? 'Show less' : 'All transactions'} <span>{showAll ? '↑' : '→'}</span>
            </button>
          </div>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>TRANSACTION</th>
                  <th>CATEGORY</th>
                  <th>DATE</th>
                  <th className="amount-head">AMOUNT</th>
                </tr>
              </thead>
              <tbody>
                {sortedEntries.length ? (
                  (showAll ? sortedEntries : sortedEntries.slice(0, 5)).map((entry) => (
                    <tr key={entry.id}>
                      <td>
                        <div className="transaction-name">
                          <span className={`transaction-icon ${entry.type}`}>{entry.icon ?? '•'}</span>
                          <span>
                            {entry.name}
                            <small>
                              {entry.subcategory ? `${entry.category} · ${entry.subcategory}` : entry.category}
                            </small>
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className="category-pill">{entry.category}</span>
                      </td>
                      <td>
                        {new Date(`${entry.date}T00:00:00`).toLocaleDateString('en-GB', {
                          day: '2-digit',
                          month: 'short',
                        })}
                      </td>
                      <td className={`amount-cell ${entry.type}`}>
                        {entry.type === 'income' ? '+' : '−'}
                        {formatCurrency(entry.amount)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="empty-state" colSpan={4}>
                      No entries for this period yet. Add one to get started.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
        <footer>
          Made for a clearer picture <span>✳</span> Your data stays in this browser.
        </footer>
      </main>
      {isAdding && (
        <div className="modal-backdrop">
          <form className="modal" onSubmit={submitEntry}>
            <button type="button" className="modal-close" onClick={() => setIsAdding(false)} aria-label="Close">
              ×
            </button>
            <div className="eyebrow">KEEP YOUR PICTURE CURRENT</div>
            <h2>Add an entry</h2>
            <p className="modal-subtitle">Record income or an expense for this month.</p>
            <label>
              Entry name
              <input name="name" placeholder="e.g. Grocery shop" required maxLength={60} />
            </label>
            <div className="form-row">
              <label>
                Type
                <select name="type">
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </label>
              <label>
                Amount (€)
                <input name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required />
              </label>
            </div>
            <div className="form-row">
              <label>
                Category
                <select name="category">
                  {categories.map((category) => (
                    <option key={category.name}>{category.name}</option>
                  ))}
                </select>
              </label>
              <label>
                Subcategory
                <input name="subcategory" placeholder="Optional" />
              </label>
            </div>
            <label>
              Date
              <input
                name="date"
                type="date"
                defaultValue={`${period.getFullYear()}-${String(period.getMonth() + 1).padStart(2, '0')}-${String(Math.min(new Date().getDate(), 28)).padStart(2, '0')}`}
                required
              />
            </label>
            <button className="primary-button submit-button" type="submit">
              Save entry <span>→</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
