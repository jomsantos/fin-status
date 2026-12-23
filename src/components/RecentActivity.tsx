import { visibleTransactions } from '../lib/dashboardModel';
import { type Entry, formatCurrency } from '../lib/finance';
import { useLocale } from '../lib/locale';

function displayDate(date: string, locale: string): string {
  return new Date(`${date}T00:00:00`).toLocaleDateString(locale, { day: '2-digit', month: 'short' });
}

function EntryRow({
  entry,
  locale,
  text,
}: {
  entry: Entry;
  locale: 'en-EN' | 'pt-PT';
  text: ReturnType<typeof useLocale>['text'];
}) {
  const category = text.categoryNames[entry.category] ?? entry.category;
  const description = entry.subcategory ? `${category} · ${entry.subcategory}` : category;
  return (
    <tr>
      <td>
        <div className="transaction-name">
          <span className={`transaction-icon ${entry.type}`}>{entry.icon ?? '•'}</span>
          <span>
            {entry.name}
            <small>{description}</small>
          </span>
        </div>
      </td>
      <td>
        <span className="category-pill">{category}</span>
      </td>
      <td>{displayDate(entry.date, locale === 'pt-PT' ? 'pt-PT' : 'en-GB')}</td>
      <td className={`amount-cell ${entry.type}`}>
        {entry.type === 'income' ? '+' : '−'}
        {formatCurrency(entry.amount, locale)}
      </td>
    </tr>
  );
}

function ActivityTable({ entries, showAll }: { entries: Entry[]; showAll: boolean }) {
  const { text, locale } = useLocale();
  const displayedEntries = visibleTransactions(entries, showAll);
  return (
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
          {displayedEntries.map((entry) => (
            <EntryRow key={entry.id} entry={entry} locale={locale} text={text} />
          ))}
          {!entries.length && (
            <tr>
              <td className="empty-state" colSpan={4}>
                {text.emptyPeriod}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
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
  const { text } = useLocale();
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
      <ActivityTable entries={entries} showAll={showAll} />
    </section>
  );
}
