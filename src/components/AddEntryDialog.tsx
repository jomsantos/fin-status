import type { FormEvent } from 'react';
import { defaultEntryDate, entryInputFromForm, type PeriodSelection } from '../lib/dashboardModel';
import { categories } from '../lib/finance';

export function AddEntryDialog({
  period,
  onClose,
  onSubmit,
}: {
  period: PeriodSelection;
  onClose: () => void;
  onSubmit: (input: ReturnType<typeof entryInputFromForm>) => boolean;
}) {
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (onSubmit(entryInputFromForm(new FormData(event.currentTarget)))) event.currentTarget.reset();
  };
  return (
    <div className="modal-backdrop">
      <form className="modal" onSubmit={submit}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
          ×
        </button>
        <div className="eyebrow">KEEP YOUR PICTURE CURRENT</div>
        <h2>Add an entry</h2>
        <p className="modal-subtitle">Record income or an expense for this month.</p>
        <label>
          Entry name
          <input name="name" placeholder="e.g. Grocery shop" required maxLength={60} />
        </label>
        <div className="form-row">
          <label>
            Type
            <select name="type">
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </label>
          <label>
            Amount (€)
            <input name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required />
          </label>
        </div>
        <div className="form-row">
          <label>
            Category
            <select name="category">
              {categories.map((category) => (
                <option key={category.name}>{category.name}</option>
              ))}
            </select>
          </label>
          <label>
            Subcategory
            <input name="subcategory" placeholder="Optional" />
          </label>
        </div>
        <label>
          Date
          <input name="date" type="date" defaultValue={defaultEntryDate(period)} required />
        </label>
        <button className="primary-button submit-button" type="submit">
          Save entry <span>→</span>
        </button>
      </form>
    </div>
  );
}
