import { type FormEvent, useState } from 'react';
import { useLocale } from '../lib/locale';
import { type Account, type BalanceSnapshot, type MonthSelection, selectedBalancePeriod } from '../lib/portfolio';
import { FormDialog } from './FormDialog';

function amountFields(accounts: Account[], snapshots: BalanceSnapshot[], period: string): Record<string, string> {
  return Object.fromEntries(
    accounts.map((account) => {
      const saved = snapshots.find((item) => item.accountId === account.id && item.period === period);
      return [account.id, saved ? String(saved.amount) : ''];
    }),
  );
}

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
  const selectedPeriod = selectedBalancePeriod(period);
  const [month, setMonth] = useState(selectedPeriod);
  const [amounts, setAmounts] = useState(() => amountFields(accounts, snapshots, selectedPeriod));
  const [isSaving, setIsSaving] = useState(false);

  const setPeriod = (nextPeriod: string) => {
    setMonth(nextPeriod);
    setAmounts(amountFields(accounts, snapshots, nextPeriod));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const periodValue = String(values.get('period') ?? '');
    const nextSnapshots = accounts.flatMap((account) => {
      const value = String(values.get(account.id) ?? '').trim();
      return value ? [{ accountId: account.id, period: periodValue, amount: Number(value) }] : [];
    });
    setIsSaving(true);
    try {
      await onSubmit(nextSnapshots);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <FormDialog
      eyebrow={text.accountBalances}
      title={text.addBalanceTitle}
      description={text.addBalanceHelp}
      submitLabel={text.saveBalance}
      isSaving={isSaving}
      disabled={!accounts.length}
      error={error}
      onClose={onClose}
      onSubmit={submit}
    >
      <label>
        {text.snapshotMonth}
        <input name="period" type="month" value={month} onChange={(event) => setPeriod(event.target.value)} required />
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
    </FormDialog>
  );
}
