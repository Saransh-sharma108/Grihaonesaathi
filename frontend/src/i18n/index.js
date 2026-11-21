import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { resources } from './translations';

const savedLang = localStorage.getItem('gs_lang') || 'en';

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
  i18n.changeLanguage(lng);
  localStorage.setItem('gs_lang', lng);
};

export default i18n;

