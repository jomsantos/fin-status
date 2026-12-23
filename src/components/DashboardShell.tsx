import type { ReactNode } from 'react';
import type { DashboardData } from '../lib/dashboardModel';
import type { ViewMode } from '../lib/finance';
import { useLocale } from '../lib/locale';
import type { Locale } from '../locales/messages';
import { PeriodControls } from './PeriodControls';

export function DashboardShell({
  data,
  view,
  locale,
  onAdd,
  onMovePeriod,
  onSelectView,
  children,
}: {
  data: DashboardData;
  view: ViewMode;
  locale: Locale;
  onAdd: () => void;
  onMovePeriod: (direction: -1 | 1) => void;
  onSelectView: (view: ViewMode) => void;
  children: ReactNode;
}) {
  const { text, setLocale } = useLocale();
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#overview" aria-label={text.home}>
          <span className="brand-mark">L</span>
          <span>
            ledger<span className="brand-dot">.</span>
          </span>
        </a>
        <div className="workspace-label">{text.workspace}</div>
        <nav className="main-nav" aria-label={text.navigation}>
          <a className="nav-item active" href="#overview">
            <span className="nav-icon">◫</span>
            {text.overview}
          </a>
          <a className="nav-item" href="#transactions">
            <span className="nav-icon">↕</span>
            {text.transactions}
          </a>
          <a className="nav-item" href="#categories">
            <span className="nav-icon">▦</span>
            {text.categories}
          </a>
        </nav>
        <div className="sidebar-bottom">
          <div className="side-tip">
            <div className="tip-icon">✳</div>
            <strong>{text.tipTitle}</strong>
            <p>{text.tipBody}</p>
          </div>
          <div className="profile">
            <span className="avatar">JS</span>
            <span>
              <b>Jamie Santos</b>
              <small>{text.account}</small>
            </span>
            <span className="more">···</span>
          </div>
        </div>
      </aside>
      <main className="main-content" id="overview">
        <header className="topbar">
          <div className="breadcrumb">
            {text.finances} <span>/</span> <b>{text.overview}</b>
          </div>
          <div className="top-actions">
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
            <span className="today-label">{text.personalDashboard}</span>
            <button type="button" className="icon-button" aria-label={text.notifications}>
              ♧<i />
            </button>
          </div>
        </header>
        <section className="page-heading">
          <div>
            <div className="eyebrow">{text.eyebrow}</div>
            <h1>{text.pageTitle}</h1>
            <p className="subtitle">{text.pageSubtitle}</p>
          </div>
          <button type="button" className="primary-button" onClick={onAdd}>
            <span>＋</span> {text.addEntry}
          </button>
        </section>
        <PeriodControls
          periodLabel={data.periodLabel}
          periodHint={data.periodHint}
          view={view}
          onMove={onMovePeriod}
          onSelectView={onSelectView}
        />
        {children}
        <footer>
          {text.footer} <span>✳</span> {text.localData}
        </footer>
      </main>
    </div>
  );
}
