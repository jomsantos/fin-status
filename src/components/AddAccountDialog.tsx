import { type FormEvent, useState } from 'react';
import { useLocale } from '../lib/locale';
import type { Account } from '../lib/portfolio';

export function AddAccountDialog({
  parentAccounts,
  error,
  onClose,
  onSubmit,
}: {
  parentAccounts: Account[];
  error?: string;
  onClose: () => void;
  onSubmit: (name: string, parentAccountId?: string) => Promise<boolean>;
}) {
  const { text } = useLocale();
  const [isSaving, setIsSaving] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setIsSaving(true);
    try {
      if (await onSubmit(String(values.get('name') ?? ''), String(values.get('parentAccountId') ?? '') || undefined)) {
        form.reset();
      }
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
        <h2>{text.addAccountTitle}</h2>
        <p className="modal-subtitle">{text.addAccountHelp}</p>
        <label>
          {text.accountName}
          <input name="name" placeholder={text.accountNamePlaceholder} required maxLength={60} />
        </label>
        <label>
          {text.parentAccount}
          <select name="parentAccountId" defaultValue="">
            <option value="">{text.noParentAccount}</option>
            {parentAccounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.name}
              </option>
            ))}
          </select>
        </label>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button className="primary-button submit-button" type="submit" disabled={isSaving}>
          {text.saveAccount} <span>→</span>
        </button>
      </form>
    </div>
  );
}
