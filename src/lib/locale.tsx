import { createContext, type ReactNode, useContext, useState } from 'react';
import { type Locale, type Messages, messages } from '../locales/messages';

const storageKey = 'ledger.locale.v1';
const LocaleContext = createContext<{ locale: Locale; text: Messages; setLocale: (locale: Locale) => void } | null>(
  null,
);

function readLocale(): Locale {
  try {
    return localStorage.getItem(storageKey) === 'pt-PT' ? 'pt-PT' : 'en-EN';
  } catch {
    return 'en-EN';
  }
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setStoredLocale] = useState<Locale>(readLocale);
  const setLocale = (next: Locale) => {
    setStoredLocale(next);
    try {
      localStorage.setItem(storageKey, next);
    } catch {
      // The selected language still applies for this session if storage is unavailable.
    }
  };
  return (
    <LocaleContext.Provider value={{ locale, text: messages[locale], setLocale }}>{children}</LocaleContext.Provider>
  );
}

export function useLocale() {
  const value = useContext(LocaleContext);
  if (!value) throw new Error('useLocale must be used inside LocaleProvider');
  return value;
}
