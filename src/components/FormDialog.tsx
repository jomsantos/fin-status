import type { FormEvent, ReactNode } from 'react';
import { useLocale } from '../lib/locale';

export function FormDialog({
  eyebrow,
  title,
  description,
  submitLabel,
  isSaving,
  error,
  onClose,
  onSubmit,
  children,
  disabled = false,
}: {
  eyebrow: string;
  title: string;
  description: string;
  submitLabel: string;
  isSaving: boolean;
  error?: string;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  children: ReactNode;
  disabled?: boolean;
}) {
  const { text } = useLocale();
  return (
    <div className="modal-backdrop">
      <form className="modal" onSubmit={onSubmit}>
        <button type="button" className="modal-close" onClick={onClose} aria-label={text.close}>
          ×
        </button>
        <div className="eyebrow">{eyebrow}</div>
        <h2>{title}</h2>
        <p className="modal-subtitle">{description}</p>
        {children}
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button className="primary-button submit-button" type="submit" disabled={isSaving || disabled}>
          {submitLabel} <span>→</span>
        </button>
      </form>
    </div>
  );
}
