import type { DashboardData } from '../lib/dashboardModel';
import { formatCurrency, type ViewMode } from '../lib/finance';
import { useLocale } from '../lib/locale';

function Change({ percent, favorable }: { percent: number; favorable: boolean }) {
  return (
    <span className={`change ${favorable ? 'positive' : 'negative'}`}>
      {percent >= 0 ? '↑' : '↓'} {Math.abs(percent).toFixed(1)}%
    </span>
  );
}

function CardDecoration({
  kind,
  value,
  title,
}: {
  kind: 'balance' | 'income' | 'expense';
  value: number;
  title: string;
}) {
  if (kind === 'balance') {
    return (
      <div className="balance-spark" aria-hidden="true">
        <svg viewBox="0 0 170 44">
          <title>{title}</title>
          <path
            d="M2 36 C16 31 19 24 31 29 S48 37 59 22 S75 17 84 23 S100 17 111 19 S130 7 141 13 S157 8 168 3"
            fill="none"
            stroke="#b7d2c2"
            strokeWidth="2.5"
          />
        </svg>
      </div>
    );
  }
  return (
    <div className={`mini-bar ${kind === 'expense' ? 'expense-bar' : ''}`}>
      <i style={{ width: `${Math.min(100, (value / (kind === 'income' ? 6000 : 4000)) * 100)}%` }} />
    </div>
  );
}

function SummaryCard({
  card,
  periodLabel,
  locale,
  decorativeTitle,
}: {
  card: {
    key: 'balance' | 'income' | 'expense';
    title: string;
    value: number;
    change: DashboardData['changes']['balance'];
    className: string;
  };
  periodLabel: string;
  locale: 'en-EN' | 'pt-PT';
  decorativeTitle: string;
}) {
  return (
    <article className={`stat-card ${card.className}`}>
      <div className="card-label">{card.title}</div>
      <div className="stat-value" id={`${card.key}Value`}>
        {formatCurrency(card.value, locale)}
      </div>
      <div className="stat-foot">
        <Change {...card.change} />
        <span>{periodLabel}</span>
      </div>
      <CardDecoration kind={card.key} value={card.value} title={decorativeTitle} />
    </article>
  );
}

export function SummaryCards({ data, view }: { data: DashboardData; view: ViewMode }) {
  const { text, locale } = useLocale();
  const periodLabel = text.versusPrevious.replace(
    '{period}',
    view === 'year' ? text.year.toLowerCase() : text.month.toLowerCase(),
  );
  const cards = [
    {
      key: 'balance',
      title: text.netBalance,
      value: data.totals.balance,
      change: data.changes.balance,
      className: 'balance-card',
    },
    { key: 'income', title: text.income, value: data.totals.income, change: data.changes.income, className: '' },
    { key: 'expense', title: text.expenses, value: data.totals.expense, change: data.changes.expense, className: '' },
  ] as const;
  return (
    <section className="stats-grid" aria-label={`${text.netBalance}, ${text.income}, ${text.expenses}`}>
      {cards.map((card) => (
        <SummaryCard
          key={card.key}
          card={card}
          periodLabel={periodLabel}
          locale={locale}
          decorativeTitle={text.decorativeTrend}
        />
      ))}
    </section>
  );
}
