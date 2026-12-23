import { visibleTransactions } from '../lib/dashboardModel';
import { type Entry, formatCurrency } from '../lib/finance';

function displayDate(date: string): string {
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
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
  return (
    <section className="panel transactions-panel" id="transactions">
      <div className="panel-heading transaction-heading">
        <div>
          <h2>Recent activity</h2>
          <p>Your latest income and expenses</p>
        </div>
        <button type="button" className="text-link" onClick={onToggle}>
          {showAll ? 'Show less' : 'All transactions'} <span>{showAll ? '↑' : '→'}</span>
        </button>
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>TRANSACTION</th>
              <th>CATEGORY</th>
              <th>DATE</th>
              <th className="amount-head">AMOUNT</th>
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
                      <small>{entry.subcategory ? `${entry.category} · ${entry.subcategory}` : entry.category}</small>
                    </span>
                  </div>
                </td>
                <td>
                  <span className="category-pill">{entry.category}</span>
                </td>
                <td>{displayDate(entry.date)}</td>
                <td className={`amount-cell ${entry.type}`}>
                  {entry.type === 'income' ? '+' : '−'}
                  {formatCurrency(entry.amount)}
                </td>
              </tr>
            ))}
            {entries.length === 0 && (
              <tr>
                <td className="empty-state" colSpan={4}>
                  No entries for this period yet. Add one to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
