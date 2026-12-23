import type { ReactNode } from 'react';
import type { DashboardData } from '../lib/dashboardModel';
import { useLocale } from '../lib/locale';
import type { Locale } from '../locales/messages';
import { PeriodControls } from './PeriodControls';

type DashboardPage = 'overview' | 'categories';

function LocaleControl({
  locale,
  onChange,
  label,
  english,
  portuguese,
}: {
  locale: Locale;
  onChange: (locale: Locale) => void;
  label: string;
  english: string;
  portuguese: string;
}) {
  return (
    <label className="locale-control">
      {label}
      <select aria-label={label} value={locale} onChange={(event) => onChange(event.target.value as Locale)}>
        <option value="en-EN">{english}</option>
        <option value="pt-PT">{portuguese}</option>
      </select>
    </label>
  );
}

function PageNavigation({
  page,
  onSelect,
  overviewLabel,
  categoriesLabel,
  ariaLabel,
}: {
  page: DashboardPage;
  onSelect: (page: DashboardPage) => void;
  overviewLabel: string;
  categoriesLabel: string;
  ariaLabel: string;
}) {
  return (
    <nav className="simple-nav" aria-label={ariaLabel}>
      <button type="button" className={page === 'overview' ? 'selected' : ''} onClick={() => onSelect('overview')}>
        {overviewLabel}
      </button>
      <button type="button" className={page === 'categories' ? 'selected' : ''} onClick={() => onSelect('categories')}>
        {categoriesLabel}
      </button>
    </nav>
  );
}

function PageHeading({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <>
      <h1>{title}</h1>
      <p className="subtitle">{subtitle}</p>
    </>
  );
}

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
  page: DashboardPage;
  onSelectPage: (page: DashboardPage) => void;
  children: ReactNode;
}) {
  const { text, setLocale } = useLocale();
  const isOverview = page === 'overview';
  const title = isOverview ? text.portfolioOverview : text.manageCategories;
  const subtitle = isOverview ? text.pageSubtitle : text.manageCategoriesSubtitle;

  return (
    <main className="main-content simple-dashboard" id="overview">
      <header className="topbar">
        <a className="brand" href="#overview">
          <span className="brand-mark">L</span>
          <span>
            ledger<span className="brand-dot">.</span>
          </span>
        </a>
        <LocaleControl
          locale={locale}
          onChange={setLocale}
          label={text.language}
          english={text.english}
          portuguese={text.portuguese}
        />
      </header>
      <section className="page-heading">
        <div>
          <PageNavigation
            page={page}
            onSelect={onSelectPage}
            overviewLabel={text.portfolioOverview}
            categoriesLabel={text.manageCategories}
            ariaLabel={text.navigation}
          />
          <PageHeading title={title} subtitle={subtitle} />
        </div>
        {isOverview && (
          <div className="heading-actions">
            <button type="button" className="primary-button" onClick={onAddBalance} disabled={!canAddBalance}>
              {text.addBalance}
            </button>
          </div>
        )}
      </section>
      {isOverview && (
        <PeriodControls periodLabel={data.periodLabel} periodHint={data.periodHint} onMove={onMovePeriod} />
      )}
      {children}
      <footer>{text.localData}</footer>
    </main>
  );
}
