import { buildChartModel, type PeriodSelection } from '../lib/dashboardModel';
import type { Entry, ViewMode } from '../lib/finance';
import { useLocale } from '../lib/locale';
import type { Locale } from '../locales/messages';

function CashFlowChart({ chart, label }: { chart: ReturnType<typeof buildChartModel>; label: string }) {
  return (
    <div className="chart-wrap">
      <svg viewBox={`0 0 ${chart.width} ${chart.height}`} role="img" aria-label={label}>
        {chart.grid.map((line) => (
          <g key={line.key}>
            <line className="chart-grid" x1={chart.left} x2={chart.width - chart.right} y1={line.y} y2={line.y} />
            <text className="chart-label" x="0" y={line.y + 3}>
              {line.label}
            </text>
          </g>
        ))}
        <polyline
          points={chart.incomeLine}
          fill="none"
          stroke="#4b805b"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polyline
          points={chart.expenseLine}
          fill="none"
          stroke="#e1a47e"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {chart.points.map((point) => (
          <g key={point.key}>
            {point.income > 0 && (
              <circle cx={point.x} cy={point.incomeY} r="3" fill="#4b805b" stroke="white" strokeWidth="2" />
            )}
            {point.expense > 0 && (
              <circle cx={point.x} cy={point.expenseY} r="3" fill="#e1a47e" stroke="white" strokeWidth="2" />
            )}
            <text className="chart-label" textAnchor="middle" x={point.x} y={chart.height - 3}>
              {point.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function CashFlowLegend({ income, expenses }: { income: string; expenses: string }) {
  return (
    <div className="legend">
      <span>
        <i className="legend-income" />
        {income}
      </span>
      <span>
        <i className="legend-expense" />
        {expenses}
      </span>
    </div>
  );
}

export function CashFlowPanel({
  entries,
  period,
  locale,
  view,
  onSelectView,
}: {
  entries: Entry[];
  period: PeriodSelection;
  locale: Locale;
  view: ViewMode;
  onSelectView: (view: ViewMode) => void;
}) {
  const { text } = useLocale();
  const chart = buildChartModel(entries, period, locale);
  const toggleView = () => onSelectView(view === 'year' ? 'month' : 'year');

  return (
    <article className="panel trend-panel">
      <div className="panel-heading">
        <div>
          <h2>{text.cashFlow}</h2>
          <p>{text.cashFlowSubtitle}</p>
        </div>
        <button type="button" className="quiet-button" onClick={toggleView}>
          {view === 'year' ? text.yearly : text.monthly} <span>⌄</span>
        </button>
      </div>
      <CashFlowLegend income={text.income} expenses={text.expenses} />
      <CashFlowChart chart={chart} label={text.chartLabel} />
    </article>
  );
}
