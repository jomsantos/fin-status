import { type FormEvent, useState } from 'react';
import { defaultEntryDate, entryInputFromForm, type PeriodSelection } from '../lib/dashboardModel';
import { categories } from '../lib/finance';
import { useLocale } from '../lib/locale';
import { FormDialog } from './FormDialog';

export function AddEntryDialog({
  period,
  error,
  onClose,
  onSubmit,
}: {
  period: PeriodSelection;
  error?: string;
  onClose: () => void;
  onSubmit: (input: ReturnType<typeof entryInputFromForm>) => Promise<boolean>;
}) {
  const { text } = useLocale();
  const [isSaving, setIsSaving] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      await onSubmit(entryInputFromForm(new FormData(event.currentTarget)));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <FormDialog
      eyebrow={text.keepCurrent}
      title={text.addEntryTitle}
      description={text.addEntryHelp}
      submitLabel={text.saveEntry}
      isSaving={isSaving}
      error={error}
      onClose={onClose}
      onSubmit={submit}
    >
      <label>
        {text.entryName}
        <input name="name" placeholder={text.entryNamePlaceholder} required maxLength={60} />
      </label>
      <div className="form-row">
        <label>
          {text.type}
          <select name="type">
            <option value="expense">{text.expense}</option>
            <option value="income">{text.income}</option>
          </select>
        </label>
        <label>
          {text.amountEuro}
          <input name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required />
        </label>
      </div>
      <div className="form-row">
        <label>
          {text.categoryLabel}
          <select name="category">
            {categories.map((category) => (
              <option key={category.name} value={category.name}>
                {text.categoryNames[category.name] ?? category.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          {text.subcategory}
          <input name="subcategory" placeholder={text.optional} />
        </label>
      </div>
      <label>
        {text.entryDate}
        <input name="date" type="date" defaultValue={defaultEntryDate(period)} required />
      </label>
    </FormDialog>
  );
}
