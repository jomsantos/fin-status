import { formatCurrency } from '../lib/finance';
import { useLocale } from '../lib/locale';
import type { AccountBalanceNode } from '../lib/portfolio';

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
  const percent =
    account.changePercent === null
      ? null
      : new Intl.NumberFormat(locale === 'pt-PT' ? 'pt-PT' : 'en-GB', {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        }).format(Math.abs(account.changePercent));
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
          {account.changeAmount !== null && percent !== null && (
            <small className={account.changeAmount >= 0 ? 'balance-change-positive' : 'balance-change-negative'}>
              {account.changeAmount >= 0 ? '↑' : '↓'} {formatCurrency(Math.abs(account.changeAmount), locale)} (
              {percent}%)
            </small>
          )}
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
