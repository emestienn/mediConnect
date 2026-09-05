'use client';
import { createContext, useContext, useState, useEffect } from 'react';
import { getSavedLang, saveLang, getTranslations, LANGUAGES, DEFAULT_LANG } from '../../lib/i18n';

const LangContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(DEFAULT_LANG);
  const [t, setT] = useState(getTranslations(DEFAULT_LANG));

  useEffect(() => {
    const saved = getSavedLang();
    setLangState(saved);
    setT(getTranslations(saved));
  }, []);

  const setLang = (newLang) => {
    saveLang(newLang);
    setLangState(newLang);
    setT(getTranslations(newLang));
  };

  return (
    <LangContext.Provider value={{ lang, setLang, t, languages: LANGUAGES }}>
      {children}
    </LangContext.Provider>
  );
}

export const useLang = () => {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error('useLang must be used inside LanguageProvider');
  return ctx;
};
