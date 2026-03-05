import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Language } from '@/lib/types';
import { TranslationKey, getTranslation } from '@/lib/i18n';
import { loadSettings, saveSettings } from '@/lib/storage';

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  language: 'en',
  setLanguage: () => {},
  t: (key) => key,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');

  useEffect(() => {
    loadSettings().then((s) => setLanguageState(s.language));
  }, []);

  const setLanguage = useCallback(async (lang: Language) => {
    setLanguageState(lang);
    const settings = await loadSettings();
    await saveSettings({ ...settings, language: lang });
  }, []);

  const t = useCallback(
    (key: TranslationKey) => getTranslation(language, key),
    [language]
  );

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
