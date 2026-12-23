import { type FormEvent, useState } from 'react';
import { useLocale } from '../lib/locale';
import type { Account } from '../lib/portfolio';

interface CategoryNode extends Account {
  children: CategoryNode[];
}

function categoryTree(accounts: Account[]): CategoryNode[] {
  const buildChildren = (parentAccountId?: string): CategoryNode[] =>
    accounts
      .filter((account) => account.parentAccountId === parentAccountId)
      .map((account) => ({ ...account, children: buildChildren(account.id) }));
  return buildChildren();
}

export function CategoryManager({
  accounts,
  error,
  onAdd,
  onRename,
  onArchive,
  onRestore,
}: {
  accounts: Account[];
  error?: string;
  onAdd: () => void;
  onRename: (id: string, name: string) => Promise<boolean>;
  onArchive: (id: string) => Promise<boolean>;
  onRestore: (id: string) => Promise<boolean>;
}) {
  const { text } = useLocale();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const tree = categoryTree(accounts);

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingId) return;
    setIsSaving(true);
    try {
      if (await onRename(editingId, name)) setEditingId(null);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="panel category-manager">
      <div className="panel-heading">
        <div>
          <h2>{text.manageCategories}</h2>
          <p>{text.manageCategoriesSubtitle}</p>
        </div>
        <button type="button" className="primary-button" onClick={onAdd}>
          {text.addAccount}
        </button>
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {accounts.length === 0 ? (
        <p className="empty-state">{text.noAccounts}</p>
      ) : (
        <ul className="category-manager-list">
          {tree.map((account) => (
            <CategoryRow
              key={account.id}
              account={account}
              editingId={editingId}
              name={name}
              isSaving={isSaving}
              setEditingId={setEditingId}
              setName={setName}
              setIsSaving={setIsSaving}
              onSave={save}
              onArchive={onArchive}
              onRestore={onRestore}
              parentArchived={false}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

function CategoryRow({
  account,
  editingId,
  name,
  isSaving,
  setEditingId,
  setName,
  setIsSaving,
  onSave,
  onArchive,
  onRestore,
  parentArchived,
}: {
  account: CategoryNode;
  editingId: string | null;
  name: string;
  isSaving: boolean;
  setEditingId: (id: string | null) => void;
  setName: (name: string) => void;
  setIsSaving: (saving: boolean) => void;
  onSave: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  onArchive: (id: string) => Promise<boolean>;
  onRestore: (id: string) => Promise<boolean>;
  parentArchived: boolean;
}) {
  const { text } = useLocale();
  return (
    <li className="category-manager-row">
      <div className="category-manager-entry">
        {editingId === account.id ? (
          <form className="category-edit-form" onSubmit={onSave}>
            <label className="visually-hidden" htmlFor={`category-${account.id}`}>
              {text.accountName}
            </label>
            <input
              id={`category-${account.id}`}
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={60}
              required
            />
            <button type="submit" className="quiet-button" disabled={isSaving}>
              {text.saveCategoryName}
            </button>
            <button type="button" className="quiet-button" onClick={() => setEditingId(null)}>
              {text.cancel}
            </button>
          </form>
        ) : (
          <>
            <span className="category-manager-name">
              {account.name}
              {account.archivedFromPeriod && <small className="archived-category-label">{text.archivedCategory}</small>}
            </span>
            {!parentArchived && (
              <span className="category-manager-actions">
                {!account.archivedFromPeriod && (
                  <button
                    type="button"
                    className="quiet-button"
                    onClick={() => {
                      setEditingId(account.id);
                      setName(account.name);
                    }}
                  >
                    {text.editCategory}
                  </button>
                )}
                <button
                  type="button"
                  className="quiet-button"
                  disabled={isSaving}
                  onClick={async () => {
                    setIsSaving(true);
                    try {
                      if (account.archivedFromPeriod) await onRestore(account.id);
                      else await onArchive(account.id);
                    } finally {
                      setIsSaving(false);
                    }
                  }}
                >
                  {account.archivedFromPeriod ? text.restoreCategory : text.deleteCategory}
                </button>
              </span>
            )}
          </>
        )}
      </div>
      {account.children.length > 0 && (
        <ul className="category-manager-list category-manager-children">
          {account.children.map((child) => (
            <CategoryRow
              key={child.id}
              account={child}
              editingId={editingId}
              name={name}
              isSaving={isSaving}
              setEditingId={setEditingId}
              setName={setName}
              setIsSaving={setIsSaving}
              onSave={onSave}
              onArchive={onArchive}
              onRestore={onRestore}
              parentArchived={parentArchived || Boolean(account.archivedFromPeriod)}
            />
          ))}
        </ul>
      )}
    </li>
  );
}
