import { useLocale } from '../lib/locale';
import { type Account, type BalanceSnapshot, buildBalanceChartModel, type MonthSelection } from '../lib/portfolio';
import type { Locale } from '../locales/messages';

function formatAxisValue(value: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === 'pt-PT' ? 'pt-PT' : 'en-GB', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(value);
}

function TrendChart({
  chart,
  locale,
  label,
}: {
  chart: ReturnType<typeof buildBalanceChartModel>;
  locale: Locale;
  label: string;
}) {
  return (
    <svg viewBox={`0 0 ${chart.width} ${chart.height}`} role="img" aria-label={label}>
      {chart.grid.map((line) => (
        <g key={line.value}>
          <line className="chart-grid" x1={chart.left} x2={chart.width - chart.right} y1={line.y} y2={line.y} />
          <text className="chart-label" x="0" y={line.y + 3}>
            {formatAxisValue(line.value, locale)}
          </text>
        </g>
      ))}
      {chart.segments.map((segment) => (
        <polyline
          key={segment}
          points={segment}
          fill="none"
          stroke="#4b805b"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
      {chart.points.map((point) => (
        <g key={point.period}>
          {point.y !== null && (
            <circle
              cx={point.x}
              cy={point.y}
              r="3"
              fill={point.recordedLeafCount === point.leafCount ? '#4b805b' : '#d9986a'}
              stroke="white"
              strokeWidth="2"
            />
          )}
          <text className="chart-label" textAnchor="middle" x={point.x} y={chart.height - 3}>
            {new Intl.DateTimeFormat(locale === 'pt-PT' ? 'pt-PT' : 'en-GB', { month: 'short' }).format(
              new Date(`${point.period}-01T00:00:00`),
            )}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function BalanceTrendPanel({
  accounts,
  snapshots,
  period,
}: {
  accounts: Account[];
  snapshots: BalanceSnapshot[];
  period: MonthSelection;
}) {
  const { locale, text } = useLocale();
  const chart = buildBalanceChartModel(accounts, snapshots, period);
  const hasHistory = chart.points.some((point) => point.amount !== null);

  return (
    <article className="panel trend-panel">
      <div className="panel-heading">
        <div>
          <h2>{text.balanceTrend}</h2>
          <p>{text.balanceTrendSubtitle}</p>
        </div>
      </div>
      <div className="chart-wrap">
        <TrendChart chart={chart} locale={locale} label={text.balanceTrend} />
      </div>
      {!hasHistory && <p className="empty-state">{text.noBalanceHistory}</p>}
    </article>
  );
}
