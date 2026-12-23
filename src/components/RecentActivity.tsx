import { visibleTransactions } from '../lib/dashboardModel';
import { type Entry, formatCurrency } from '../lib/finance';
import { useLocale } from '../lib/locale';

function displayDate(date: string, locale: string): string {
  return new Date(`${date}T00:00:00`).toLocaleDateString(locale, { day: '2-digit', month: 'short' });
}

export function RecentActivity({
  entries,
  showAll,
  onToggle,
}: {
  entries: Entry[];
  showAll: boolean;
  onToggle: () => void;
}) {
  const { text, locale } = useLocale();
  return (
    <section className="panel transactions-panel" id="transactions">
      <div className="panel-heading transaction-heading">
        <div>
          <h2>{text.recentActivity}</h2>
          <p>{text.latestActivity}</p>
        </div>
        <button type="button" className="text-link" onClick={onToggle}>
          {showAll ? text.showLess : text.allTransactions} <span>{showAll ? '↑' : '→'}</span>
        </button>
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>{text.transaction}</th>
              <th>{text.category}</th>
              <th>{text.date}</th>
              <th className="amount-head">{text.amount}</th>
            </tr>
          </thead>
          <tbody>
            {visibleTransactions(entries, showAll).map((entry) => (
              <tr key={entry.id}>
                <td>
                  <div className="transaction-name">
                    <span className={`transaction-icon ${entry.type}`}>{entry.icon ?? '•'}</span>
                    <span>
                      {entry.name}
                      <small>
                        {entry.subcategory
                          ? `${text.categoryNames[entry.category] ?? entry.category} · ${entry.subcategory}`
                          : (text.categoryNames[entry.category] ?? entry.category)}
                      </small>
                    </span>
                  </div>
                </td>
                <td>
                  <span className="category-pill">{text.categoryNames[entry.category] ?? entry.category}</span>
                </td>
                <td>{displayDate(entry.date, locale === 'pt-PT' ? 'pt-PT' : 'en-GB')}</td>
                <td className={`amount-cell ${entry.type}`}>
                  {entry.type === 'income' ? '+' : '−'}
                  {formatCurrency(entry.amount, locale)}
                </td>
              </tr>
            ))}
            {entries.length === 0 && (
              <tr>
                <td className="empty-state" colSpan={4}>
                  {text.emptyPeriod}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
