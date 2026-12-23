import type { ReactNode } from 'react';
import { formatCurrency } from '../lib/finance';
import { useLocale } from '../lib/locale';
import { formatBalancePeriod, type PortfolioOverview } from '../lib/portfolio';
import type { Locale } from '../locales/messages';

function changeTone(amount: number | null): string {
  if (amount === null) return '';
  return amount > 0 ? 'change-positive' : amount < 0 ? 'change-negative' : 'change-neutral';
}

function formatChangePercent(percent: number | null, locale: Locale, fallback: string): string {
  if (percent === null) return fallback;
  const formatted = new Intl.NumberFormat(locale === 'pt-PT' ? 'pt-PT' : 'en-GB', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(Math.abs(percent));
  return `${percent >= 0 ? '↑' : '↓'} ${formatted}%`;
}

function SummaryCard({
  label,
  value,
  detail,
  id,
  className = '',
  valueClassName = '',
}: {
  label: string;
  value: ReactNode;
  detail: ReactNode;
  id?: string;
  className?: string;
  valueClassName?: string;
}) {
  return (
    <article className={`stat-card ${className}`}>
      <div className="card-label">{label}</div>
      <div className={`stat-value ${valueClassName}`} id={id}>
        {value}
      </div>
      <div className="stat-foot">
        <span>{detail}</span>
      </div>
    </article>
  );
}

export function PortfolioSummary({ overview }: { overview: PortfolioOverview }) {
  const { locale, text } = useLocale();
  const count = text.recordedCount
    .replace('{recorded}', String(overview.recordedLeafCount))
    .replace('{total}', String(overview.leafCount));
  const changeToneClass = changeTone(overview.changeAmount);
  const comparisonLabel = text.changeFrom.replace('{period}', formatBalancePeriod(overview.previousPeriod, locale));
  const comparisonPercent = formatChangePercent(overview.changePercent, locale, text.noChangeAvailable);

  return (
    <section className="stats-grid portfolio-stats" aria-label={text.portfolioOverview}>
      <SummaryCard
        className="balance-card"
        label={text.totalBalance}
        value={overview.recordedLeafCount ? formatCurrency(overview.amount, locale) : '—'}
        detail={count}
        id="portfolioValue"
      />
      <SummaryCard
        label={comparisonLabel}
        value={overview.changeAmount === null ? '—' : formatCurrency(overview.changeAmount, locale)}
        detail={
          <span className={overview.changeAmount === null ? '' : `change-indicator ${changeToneClass}`}>
            {comparisonPercent}
          </span>
        }
        id="portfolioChange"
        valueClassName={changeToneClass}
      />
      <SummaryCard
        label={text.accountsRecorded}
        value={`${overview.recordedLeafCount} / ${overview.leafCount}`}
        detail={overview.complete ? text.allBalancesRecorded : text.partialBalance}
      />
    </section>
  );
}
