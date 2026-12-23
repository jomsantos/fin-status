import { AddEntryDialog } from './components/AddEntryDialog';
import { CashFlowPanel } from './components/CashFlowPanel';
import { DashboardShell } from './components/DashboardShell';
import { RecentActivity } from './components/RecentActivity';
import { SpendingBreakdown } from './components/SpendingBreakdown';
import { SummaryCards } from './components/SummaryCards';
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
  return (
    <DashboardShell
      data={dashboard.data}
      view={dashboard.view}
      locale={dashboard.locale}
      onAdd={dashboard.openAddEntry}
      onMovePeriod={dashboard.movePeriod}
      onSelectView={dashboard.selectView}
    >
      <SummaryCards data={dashboard.data} view={dashboard.view} />
      <div className="content-grid">
        <CashFlowPanel
          entries={dashboard.entries}
          period={dashboard.period}
          locale={dashboard.locale}
          view={dashboard.view}
          onSelectView={dashboard.selectView}
        />
        <SpendingBreakdown
          categories={dashboard.data.categories}
          total={dashboard.data.totals.expense}
          showAll={dashboard.showAll}
          onToggle={dashboard.toggleShowAll}
        />
      </div>
      <RecentActivity entries={dashboard.data.entries} showAll={dashboard.showAll} onToggle={dashboard.toggleShowAll} />
      {dashboard.isAdding && (
        <AddEntryDialog period={dashboard.period} onClose={dashboard.closeAddEntry} onSubmit={dashboard.addEntry} />
      )}
    </DashboardShell>
  );
}
