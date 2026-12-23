import type { DashboardData } from '../lib/dashboardModel';
import { formatCurrency, type ViewMode } from '../lib/finance';

function Change({ percent, favorable }: { percent: number; favorable: boolean }) {
  return (
    <span className={`change ${favorable ? 'positive' : 'negative'}`}>
      {percent >= 0 ? '↑' : '↓'} {Math.abs(percent).toFixed(1)}%
    </span>
  );
}

export function SummaryCards({ data, view }: { data: DashboardData; view: ViewMode }) {
  const cards = [
    {
      key: 'balance',
      title: 'NET BALANCE',
      value: data.totals.balance,
      change: data.changes.balance,
      className: 'balance-card',
    },
    { key: 'income', title: 'INCOME', value: data.totals.income, change: data.changes.income, className: '' },
    { key: 'expense', title: 'EXPENSES', value: data.totals.expense, change: data.changes.expense, className: '' },
  ] as const;
  return (
    <section className="stats-grid" aria-label="Financial summary">
      {cards.map((card) => (
        <article className={`stat-card ${card.className}`} key={card.key}>
          <div className="card-label">{card.title}</div>
          <div className="stat-value" id={`${card.key}Value`}>
            {formatCurrency(card.value)}
          </div>
          <div className="stat-foot">
            <Change {...card.change} />
            <span>vs. previous {view}</span>
          </div>
          {card.key === 'balance' ? (
            <div className="balance-spark" aria-hidden="true">
              <svg viewBox="0 0 170 44">
                <title>Decorative net balance trend</title>
                <path
                  d="M2 36 C16 31 19 24 31 29 S48 37 59 22 S75 17 84 23 S100 17 111 19 S130 7 141 13 S157 8 168 3"
                  fill="none"
                  stroke="#b7d2c2"
                  strokeWidth="2.5"
                />
              </svg>
            </div>
          ) : (
            <div className={`mini-bar ${card.key === 'expense' ? 'expense-bar' : ''}`}>
              <i style={{ width: `${Math.min(100, (card.value / (card.key === 'income' ? 6000 : 4000)) * 100)}%` }} />
            </div>
          )}
        </article>
      ))}
    </section>
  );
}
