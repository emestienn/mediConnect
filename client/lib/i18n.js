import uz from './translations/uz';
import ru from './translations/ru';

export const LANGUAGES = {
  uz: { label: "O'zbek", flag: '🇺🇿', translations: uz },
  ru: { label: 'Русский', flag: '🇷🇺', translations: ru },
};

export const DEFAULT_LANG = 'uz';

export const getTranslations = (lang) => LANGUAGES[lang]?.translations ?? LANGUAGES[DEFAULT_LANG].translations;

export const getSavedLang = () => {
  if (typeof window === 'undefined') return DEFAULT_LANG;
  return localStorage.getItem('lang') || DEFAULT_LANG;
};

export const saveLang = (lang) => {
  if (typeof window !== 'undefined') localStorage.setItem('lang', lang);
};
