import { useState } from 'react';
import { AccountBalances } from './components/AccountBalances';
import { AddAccountDialog } from './components/AddAccountDialog';
import { AddBalanceDialog } from './components/AddBalanceDialog';
import { BalanceTrendPanel } from './components/BalanceTrendPanel';
import { CategoryManager } from './components/CategoryManager';
import { DashboardShell } from './components/DashboardShell';
import { PortfolioSummary } from './components/PortfolioSummary';
import { LocaleProvider } from './lib/locale';
import { useFinanceDashboard } from './lib/useFinanceDashboard';

type DashboardState = ReturnType<typeof useFinanceDashboard>;
type DashboardPage = 'overview' | 'categories';

export default function App() {
  return (
    <LocaleProvider>
      <Dashboard />
    </LocaleProvider>
  );
}

function Dashboard() {
  const dashboard = useFinanceDashboard();
  const [page, setPage] = useState<DashboardPage>('overview');
  if (dashboard.loadFailed) return <p role="alert">{dashboard.text.loadError}</p>;
  if (!dashboard.ready) return <p role="status">{dashboard.text.loading}</p>;

  return (
    <DashboardShell
      data={dashboard.data}
      locale={dashboard.locale}
      canAddBalance={dashboard.leafAccounts.length > 0}
      onAddBalance={dashboard.openAddSnapshot}
      onMovePeriod={dashboard.movePeriod}
      page={page}
      onSelectPage={setPage}
    >
      <DashboardView dashboard={dashboard} page={page} />
      <DashboardDialogs dashboard={dashboard} />
    </DashboardShell>
  );
}

function DashboardView({ dashboard, page }: { dashboard: DashboardState; page: DashboardPage }) {
  if (page === 'categories') {
    return (
      <CategoryManager
        accounts={dashboard.store?.accounts ?? []}
        error={dashboard.saveFailed ? dashboard.text.saveFinanceDataError : undefined}
        onAdd={dashboard.openAddAccount}
        onRename={dashboard.renameAccount}
        onArchive={dashboard.archiveAccount}
        onRestore={dashboard.restoreAccount}
      />
    );
  }
  return (
    <>
      <PortfolioSummary overview={dashboard.portfolio} />
      <div className="content-grid portfolio-grid">
        <BalanceTrendPanel
          accounts={dashboard.store?.accounts ?? []}
          snapshots={dashboard.store?.snapshots ?? []}
          period={dashboard.period}
        />
        <AccountBalances accounts={dashboard.portfolio.accounts} />
      </div>
    </>
  );
}

function DashboardDialogs({ dashboard }: { dashboard: DashboardState }) {
  const error = dashboard.saveFailed ? dashboard.text.saveFinanceDataError : undefined;
  return (
    <>
      {dashboard.isAddingAccount && (
        <AddAccountDialog
          parentAccounts={dashboard.parentAccounts}
          error={error}
          onClose={dashboard.closeAddAccount}
          onSubmit={dashboard.addAccount}
        />
      )}
      {dashboard.isAddingSnapshot && (
        <AddBalanceDialog
          accounts={dashboard.leafAccounts}
          snapshots={dashboard.store?.snapshots ?? []}
          period={dashboard.period}
          error={error}
          onClose={dashboard.closeAddSnapshot}
          onSubmit={dashboard.addSnapshots}
        />
      )}
    </>
  );
}
