import { type FormEvent, useState } from 'react';
import { useLocale } from '../lib/locale';
import { type Account, type BalanceSnapshot, type MonthSelection, selectedBalancePeriod } from '../lib/portfolio';

export function AddBalanceDialog({
  accounts,
  snapshots,
  period,
  error,
  onClose,
  onSubmit,
}: {
  accounts: Account[];
  snapshots: BalanceSnapshot[];
  period: MonthSelection;
  error?: string;
  onClose: () => void;
  onSubmit: (snapshots: BalanceSnapshot[]) => Promise<boolean>;
}) {
  const { text } = useLocale();
  const [isSaving, setIsSaving] = useState(false);
  const selectedPeriod = selectedBalancePeriod(period);
  const [month, setMonth] = useState(selectedPeriod);
  const [amounts, setAmounts] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      accounts.map((account) => {
        const snapshot = snapshots.find((item) => item.accountId === account.id && item.period === selectedPeriod);
        return [account.id, snapshot ? String(snapshot.amount) : ''];
      }),
    ),
  );
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setIsSaving(true);
    try {
      const periodValue = String(values.get('period') ?? '');
      const nextSnapshots = accounts.flatMap((account) => {
        const value = String(values.get(account.id) ?? '').trim();
        return value === '' ? [] : [{ accountId: account.id, period: periodValue, amount: Number(value) }];
      });
      const saved = await onSubmit(nextSnapshots);
      if (saved) form.reset();
    } finally {
      setIsSaving(false);
    }
  };
  return (
    <div className="modal-backdrop">
      <form className="modal" onSubmit={submit}>
        <button type="button" className="modal-close" onClick={onClose} aria-label={text.close}>
          ×
        </button>
        <div className="eyebrow">{text.accountBalances}</div>
        <h2>{text.addBalanceTitle}</h2>
        <p className="modal-subtitle">{text.addBalanceHelp}</p>
        <label>
          {text.snapshotMonth}
          <input
            name="period"
            type="month"
            value={month}
            onChange={(event) => {
              setMonth(event.target.value);
              setAmounts(
                Object.fromEntries(
                  accounts.map((account) => {
                    const saved = snapshots.find(
                      (snapshot) => snapshot.accountId === account.id && snapshot.period === event.target.value,
                    );
                    return [account.id, saved ? String(saved.amount) : ''];
                  }),
                ),
              );
            }}
            required
          />
        </label>
        {accounts.map((account) => (
          <label key={account.id}>
            {account.name}
            <input
              name={account.id}
              type="number"
              step="0.01"
              value={amounts[account.id] ?? ''}
              onChange={(event) => setAmounts((current) => ({ ...current, [account.id]: event.target.value }))}
              placeholder="0.00"
            />
          </label>
        ))}
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button className="primary-button submit-button" type="submit" disabled={isSaving || accounts.length === 0}>
          {text.saveBalance} <span>→</span>
        </button>
      </form>
    </div>
  );
}
