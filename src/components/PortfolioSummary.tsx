import { formatCurrency } from '../lib/finance';
import { useLocale } from '../lib/locale';
import { formatBalancePeriod, type PortfolioOverview } from '../lib/portfolio';

export function PortfolioSummary({ overview }: { overview: PortfolioOverview }) {
  const { locale, text } = useLocale();
  const formattedCount = text.recordedCount
    .replace('{recorded}', String(overview.recordedLeafCount))
    .replace('{total}', String(overview.leafCount));
  const changeLabel = text.changeFrom.replace('{period}', formatBalancePeriod(overview.previousPeriod, locale));
  const percent =
    overview.changePercent === null
      ? text.noChangeAvailable
      : `${overview.changePercent >= 0 ? '↑' : '↓'} ${new Intl.NumberFormat(locale === 'pt-PT' ? 'pt-PT' : 'en-GB', {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        }).format(Math.abs(overview.changePercent))}%`;
  return (
    <section className="stats-grid portfolio-stats" aria-label={text.portfolioOverview}>
      <article className="stat-card balance-card">
        <div className="card-label">{text.totalBalance}</div>
        <div className="stat-value" id="portfolioValue">
          {overview.recordedLeafCount ? formatCurrency(overview.amount, locale) : '—'}
        </div>
        <div className="stat-foot">
          <span>{formattedCount}</span>
        </div>
      </article>
      <article className="stat-card">
        <div className="card-label">{changeLabel}</div>
        <div className="stat-value" id="portfolioChange">
          {overview.changeAmount === null ? '—' : formatCurrency(overview.changeAmount, locale)}
        </div>
        <div className="stat-foot">
          <span>{percent}</span>
        </div>
      </article>
      <article className="stat-card">
        <div className="card-label">{text.accountsRecorded}</div>
        <div className="stat-value">
          {overview.recordedLeafCount} / {overview.leafCount}
        </div>
        <div className="stat-foot">
          <span>{overview.complete ? text.allBalancesRecorded : text.partialBalance}</span>
        </div>
      </article>
    </section>
  );
}
