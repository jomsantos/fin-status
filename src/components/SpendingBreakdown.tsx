import { buildDonutBackground, categoryColor, visibleCategories } from '../lib/dashboardModel';
import type { CategorySummary } from '../lib/finance';

export function SpendingBreakdown({
  categories,
  total,
  showAll,
  onToggle,
}: {
  categories: CategorySummary[];
  total: number;
  showAll: boolean;
  onToggle: () => void;
}) {
  const displayed = visibleCategories(categories, showAll);
  return (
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
        <div className="donut" style={{ background: buildDonutBackground(categories) }}>
          <div className="donut-center">
            <strong>{`€${Math.round(total).toLocaleString('en-IE')}`}</strong>
            <span>spent</span>
          </div>
        </div>
        <div className="donut-legend">
          {displayed.map((item, index) => (
            <div className="legend-row" key={item.name}>
              <i style={{ background: categoryColor(index) }} />
              {item.name}
              <b>{Math.round(item.share * 100)}%</b>
            </div>
          ))}
          {categories.length === 0 && <span className="empty-state">No expenses yet</span>}
        </div>
      </div>
      <button type="button" className="text-link" onClick={onToggle}>
        {showAll ? 'Show less' : 'View all categories'} <span>{showAll ? '↑' : '→'}</span>
      </button>
    </article>
  );
}
