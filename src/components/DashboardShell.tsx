import type { ReactNode } from 'react';
import type { DashboardData } from '../lib/dashboardModel';
import { useLocale } from '../lib/locale';
import type { Locale } from '../locales/messages';
import { PeriodControls } from './PeriodControls';

export function DashboardShell({
  data,
  locale,
  canAddBalance,
  onAddBalance,
  onMovePeriod,
  page,
  onSelectPage,
  children,
}: {
  data: DashboardData;
  locale: Locale;
  canAddBalance: boolean;
  onAddBalance: () => void;
  onMovePeriod: (direction: -1 | 1) => void;
  page: 'overview' | 'categories';
  onSelectPage: (page: 'overview' | 'categories') => void;
  children: ReactNode;
}) {
  const { text, setLocale } = useLocale();
  return (
    <main className="main-content simple-dashboard" id="overview">
      <header className="topbar">
        <a className="brand" href="#overview">
          <span className="brand-mark">L</span>
          <span>
            ledger<span className="brand-dot">.</span>
          </span>
        </a>
        <label className="locale-control">
          {text.language}
          <select
            aria-label={text.language}
            value={locale}
            onChange={(event) => setLocale(event.target.value as Locale)}
          >
            <option value="en-EN">{text.english}</option>
            <option value="pt-PT">{text.portuguese}</option>
          </select>
        </label>
      </header>
      <section className="page-heading">
        <div>
          <nav className="simple-nav" aria-label={text.navigation}>
            <button
              type="button"
              className={page === 'overview' ? 'selected' : ''}
              onClick={() => onSelectPage('overview')}
            >
              {text.portfolioOverview}
            </button>
            <button
              type="button"
              className={page === 'categories' ? 'selected' : ''}
              onClick={() => onSelectPage('categories')}
            >
              {text.manageCategories}
            </button>
          </nav>
          <h1>{page === 'overview' ? text.portfolioOverview : text.manageCategories}</h1>
          <p className="subtitle">{page === 'overview' ? text.pageSubtitle : text.manageCategoriesSubtitle}</p>
        </div>
        {page === 'overview' && (
          <div className="heading-actions">
            <button type="button" className="primary-button" onClick={onAddBalance} disabled={!canAddBalance}>
              {text.addBalance}
            </button>
          </div>
        )}
      </section>
      {page === 'overview' && (
        <PeriodControls periodLabel={data.periodLabel} periodHint={data.periodHint} onMove={onMovePeriod} />
      )}
      {children}
      <footer>{text.localData}</footer>
    </main>
  );
}
