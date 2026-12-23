import { type FormEvent, useState } from 'react';
import { useLocale } from '../lib/locale';
import type { Account } from '../lib/portfolio';
import { FormDialog } from './FormDialog';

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
    <FormDialog
      eyebrow={text.accountBalances}
      title={text.addAccountTitle}
      description={text.addAccountHelp}
      submitLabel={text.saveAccount}
      isSaving={isSaving}
      error={error}
      onClose={onClose}
      onSubmit={submit}
    >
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
    </FormDialog>
  );
}
