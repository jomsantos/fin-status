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

export default function App() {
  return (
    <LocaleProvider>
      <Dashboard />
    </LocaleProvider>
  );
}

function Dashboard() {
  const dashboard = useFinanceDashboard();
  const [page, setPage] = useState<'overview' | 'categories'>('overview');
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
      {page === 'overview' ? (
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
      ) : (
        <CategoryManager
          accounts={dashboard.store?.accounts ?? []}
          error={dashboard.saveFailed ? dashboard.text.saveFinanceDataError : undefined}
          onAdd={dashboard.openAddAccount}
          onRename={dashboard.renameAccount}
          onArchive={dashboard.archiveAccount}
          onRestore={dashboard.restoreAccount}
        />
      )}
      {dashboard.isAddingAccount && (
        <AddAccountDialog
          parentAccounts={dashboard.parentAccounts}
          error={dashboard.saveFailed ? dashboard.text.saveFinanceDataError : undefined}
          onClose={dashboard.closeAddAccount}
          onSubmit={dashboard.addAccount}
        />
      )}
      {dashboard.isAddingSnapshot && (
        <AddBalanceDialog
          accounts={dashboard.leafAccounts}
          snapshots={dashboard.store?.snapshots ?? []}
          period={dashboard.period}
          error={dashboard.saveFailed ? dashboard.text.saveFinanceDataError : undefined}
          onClose={dashboard.closeAddSnapshot}
          onSubmit={dashboard.addSnapshots}
        />
      )}
    </DashboardShell>
  );
}
