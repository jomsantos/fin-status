import { buildDonutBackground, categoryColor, visibleCategories } from '../lib/dashboardModel';
import type { CategorySummary } from '../lib/finance';
import { useLocale } from '../lib/locale';

function formatTotal(total: number, locale: 'en-EN' | 'pt-PT'): string {
  return new Intl.NumberFormat(locale === 'pt-PT' ? 'pt-PT' : 'en-GB', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(total);
}

function DonutLegend({ categories, showAll }: { categories: CategorySummary[]; showAll: boolean }) {
  const { text } = useLocale();
  return (
    <div className="donut-legend">
      {visibleCategories(categories, showAll).map((item, index) => (
        <div className="legend-row" key={item.name}>
          <i style={{ background: categoryColor(index) }} />
          {text.categoryNames[item.name] ?? item.name}
          <b>{Math.round(item.share * 100)}%</b>
        </div>
      ))}
      {!categories.length && <span className="empty-state">{text.noExpenses}</span>}
    </div>
  );
}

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
  const { text, locale } = useLocale();
  return (
    <article className="panel category-panel" id="categories">
      <div className="panel-heading">
        <div>
          <h2>{text.spendingBreakdown}</h2>
          <p>{text.whereMoneyWent}</p>
        </div>
        <button type="button" className="dots-button" aria-label={text.moreOptions}>
          ···
        </button>
      </div>
      <div className="donut-row">
        <div className="donut" style={{ background: buildDonutBackground(categories) }}>
          <div className="donut-center">
            <strong>{formatTotal(total, locale)}</strong>
            <span>{text.spent}</span>
          </div>
        </div>
        <DonutLegend categories={categories} showAll={showAll} />
      </div>
      <button type="button" className="text-link" onClick={onToggle}>
        {showAll ? text.showLess : text.viewAllCategories} <span>{showAll ? '↑' : '→'}</span>
      </button>
    </article>
  );
}
