import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { resources } from './translations';

const SUPPORTED_LANGS = ['en', 'hi', 'pa', 'haryanvi'];

function getInitialLang() {
  try {
    const raw = localStorage.getItem('gs_lang') || 'en';
    return SUPPORTED_LANGS.includes(raw) ? raw : 'en';
  } catch {
    return 'en';
  }
}

const savedLang = getInitialLang();
if (typeof document !== 'undefined') {
  document.documentElement.lang = savedLang === 'haryanvi' ? 'hi' : savedLang;
}

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: savedLang,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });

export const changeLanguage = (lng) => {
  const next = SUPPORTED_LANGS.includes(lng) ? lng : 'en';
  i18n.changeLanguage(next);
  try {
    localStorage.setItem('gs_lang', next);
  } catch {
    // Ignore storage quota / privacy mode errors
  }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = next === 'haryanvi' ? 'hi' : next;
  }
};

export default i18n;
