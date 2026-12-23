import { buildChartModel, type PeriodSelection } from '../lib/dashboardModel';
import type { Entry, ViewMode } from '../lib/finance';

export function CashFlowPanel({
  entries,
  period,
  view,
  onSelectView,
}: {
  entries: Entry[];
  period: PeriodSelection;
  view: ViewMode;
  onSelectView: (view: ViewMode) => void;
}) {
  const chart = buildChartModel(entries, period);
  return (
    <article className="panel trend-panel">
      <div className="panel-heading">
        <div>
          <h2>Cash flow</h2>
          <p>Income and expenses over time</p>
        </div>
        <button type="button" className="quiet-button" onClick={() => onSelectView(view === 'year' ? 'month' : 'year')}>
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
      <div className="chart-wrap">
        <svg viewBox={`0 0 ${chart.width} ${chart.height}`} role="img" aria-label="Income and expenses cash flow chart">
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
    </article>
  );
}
