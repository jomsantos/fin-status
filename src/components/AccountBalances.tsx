import { formatCurrency } from '../lib/finance';
import { useLocale } from '../lib/locale';
import type { AccountBalanceNode } from '../lib/portfolio';

function changeTone(amount: number | null): string {
  if (amount === null) return '';
  return amount > 0 ? 'change-positive' : amount < 0 ? 'change-negative' : 'change-neutral';
}

function formatPercent(percent: number, locale: 'en-EN' | 'pt-PT'): string {
  return new Intl.NumberFormat(locale === 'pt-PT' ? 'pt-PT' : 'en-GB', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(Math.abs(percent));
}

function AccountChange({ account, locale }: { account: AccountBalanceNode; locale: 'en-EN' | 'pt-PT' }) {
  if (account.changeAmount === null || account.changePercent === null) return null;
  const arrow = account.changeAmount >= 0 ? '↑' : '↓';
  return (
    <small className={`change-indicator ${changeTone(account.changeAmount)}`}>
      {arrow} {formatCurrency(Math.abs(account.changeAmount), locale)} ({formatPercent(account.changePercent, locale)}%)
    </small>
  );
}

function AccountRow({
  account,
  locale,
  text,
  depth = 0,
}: {
  account: AccountBalanceNode;
  locale: 'en-EN' | 'pt-PT';
  text: ReturnType<typeof useLocale>['text'];
  depth?: number;
}) {
  const balance = account.recordedLeafCount === 0 ? text.noBalance : formatCurrency(account.amount, locale);
  const count = text.recordedCount
    .replace('{recorded}', String(account.recordedLeafCount))
    .replace('{total}', String(account.leafCount));
  return (
    <div className="account-tree-node">
      <div className={`account-balance-row ${depth > 0 ? 'account-child' : ''}`}>
        <div className="account-balance-name" style={{ paddingLeft: `${depth * 18}px` }}>
          <strong>{account.name}</strong>
          {account.children.length > 0 && <small>{count}</small>}
        </div>
        <div className="account-balance-amount">
          <strong>{balance}</strong>
          {!account.complete && account.recordedLeafCount > 0 && <small>{text.partialBalance}</small>}
          <AccountChange account={account} locale={locale} />
        </div>
      </div>
      {account.children.map((child) => (
        <AccountRow key={child.id} account={child} locale={locale} text={text} depth={depth + 1} />
      ))}
    </div>
  );
}

export function AccountBalances({ accounts }: { accounts: AccountBalanceNode[] }) {
  const { locale, text } = useLocale();
  return (
    <article className="panel account-balances-panel">
      <div className="panel-heading">
        <div>
          <h2>{text.accountBalances}</h2>
          <p>{text.accountBalancesSubtitle}</p>
        </div>
      </div>
      {accounts.length === 0 ? (
        <p className="empty-state">{text.noAccounts}</p>
      ) : (
        <div className="account-balances-list">
          {accounts.map((account) => (
            <AccountRow key={account.id} account={account} locale={locale} text={text} />
          ))}
        </div>
      )}
    </article>
  );
}
