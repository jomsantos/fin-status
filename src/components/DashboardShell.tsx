import type { ReactNode } from 'react';
import type { DashboardData } from '../lib/dashboardModel';
import type { ViewMode } from '../lib/finance';
import { PeriodControls } from './PeriodControls';

export function DashboardShell({
  data,
  view,
  onAdd,
  onMovePeriod,
  onSelectView,
  children,
}: {
  data: DashboardData;
  view: ViewMode;
  onAdd: () => void;
  onMovePeriod: (direction: -1 | 1) => void;
  onSelectView: (view: ViewMode) => void;
  children: ReactNode;
}) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#overview" aria-label="Ledger home">
          <span className="brand-mark">L</span>
          <span>
            ledger<span className="brand-dot">.</span>
          </span>
        </a>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          <a className="nav-item active" href="#overview">
            <span className="nav-icon">◫</span>Overview
          </a>
          <a className="nav-item" href="#transactions">
            <span className="nav-icon">↕</span>Transactions
          </a>
          <a className="nav-item" href="#categories">
            <span className="nav-icon">▦</span>Categories
          </a>
        </nav>
        <div className="sidebar-bottom">
          <div className="side-tip">
            <div className="tip-icon">✳</div>
            <strong>Small steps add up.</strong>
            <p>A clear view of your money makes every next step easier.</p>
          </div>
          <div className="profile">
            <span className="avatar">JS</span>
            <span>
              <b>Jamie Santos</b>
              <small>Personal account</small>
            </span>
            <span className="more">···</span>
          </div>
        </div>
      </aside>
      <main className="main-content" id="overview">
        <header className="topbar">
          <div className="breadcrumb">
            Your finances <span>/</span> <b>Overview</b>
          </div>
          <div className="top-actions">
            <span className="today-label">Personal dashboard</span>
            <button type="button" className="icon-button" aria-label="Notifications">
              ♧<i />
            </button>
          </div>
        </header>
        <section className="page-heading">
          <div>
            <div className="eyebrow">YOUR MONEY, IN PERSPECTIVE</div>
            <h1>Financial overview</h1>
            <p className="subtitle">A little more clarity, month by month.</p>
          </div>
          <button type="button" className="primary-button" onClick={onAdd}>
            <span>＋</span> Add entry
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
          Made for a clearer picture <span>✳</span> Your data stays in this browser.
        </footer>
      </main>
    </div>
  );
}
