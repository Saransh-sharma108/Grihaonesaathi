import React from 'react';
import { useTranslation } from 'react-i18next';
import { changeLanguage } from '../../i18n';
import { Languages } from 'lucide-react';

export function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const currentLang = i18n.language || 'en';

  const toggleLanguage = () => {
    const next = currentLang === 'en' ? 'hi' : 'en';
    changeLanguage(next);
  };

  return (
    <button
      onClick={toggleLanguage}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-ivory text-forest border border-softgrey-border hover:bg-softgrey transition-colors focus-visible:ring-2 focus-visible:ring-emerald min-h-[44px]"
      aria-label={`Switch language to ${currentLang === 'en' ? 'Hindi' : 'English'}`}
      title="Switch Language / भाषा बदलें"
    >
      <Languages className="w-4 h-4 text-emerald" />
      <span>{currentLang === 'en' ? 'हिन्दी' : 'English'}</span>
    </button>
  );
}

export default LanguageSwitcher;

