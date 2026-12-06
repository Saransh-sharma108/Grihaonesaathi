import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import { ShieldCheck, MapPin, Building, Lock, ExternalLink } from 'lucide-react';
import { LAUNCH_REGIONS } from '../../constants/regions';
import { translateStateName } from '../../i18n/propertyTranslator';

export function Footer() {
  const { t, i18n } = useTranslation();
  const { isAuthenticated } = useAuth();
  const lang = i18n.language;
  return (
    <footer className="bg-forest-deep text-ivory pt-16 pb-12 border-t border-forest relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand & Purpose */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-heritage bg-forest border border-brass/40 flex items-center justify-center text-ivory shadow-sm">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M3 21h18" stroke="#C5A46D" strokeWidth="2" />
                  <path d="M5 21V11a7 7 0 0 1 14 0v10" stroke="#F6F2E9" strokeWidth="1.8" />
                  <path d="M9 21V13a3 3 0 0 1 6 0v8" stroke="#C5A46D" strokeWidth="1.6" />
                  <circle cx="12" cy="7" r="1.3" fill="#C5A46D" />
                </svg>
              </div>
              <div>
                <span className="font-serif font-bold text-2xl tracking-wider text-ivory">
                  {t('brand.name')}
                </span>
                <span className="block text-[10px] font-semibold text-brass tracking-widest uppercase">
                  {t('brand.devanagari')} • {t('brand.heritage')}
                </span>
              </div>
            </div>
            <p className="text-sm text-ivory/80 leading-relaxed pr-6 font-sans">
              {t('footer.description')}
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-forest text-brass border border-brass/30">
                <Lock className="w-3.5 h-3.5 text-brass" />
                {t('brand.dpdpCompliant')}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-forest text-ivory border border-brass/25">
                <ShieldCheck className="w-3.5 h-3.5 text-brass" />
                {t('brand.officialVerification')}
              </span>
            </div>
          </div>

          {/* Launch Regions */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-brass mb-4 flex items-center gap-2 font-sans">
              <MapPin className="w-4 h-4 text-brass" />
              {t('footer.launchRegions')}
            </h3>
            <ul className="space-y-2 text-sm text-ivory/80">
              {LAUNCH_REGIONS.map((r) => (
                <li key={r.code}>
                  <Link 
                    to={`/search?state=${encodeURIComponent(r.name)}`}
                    className="hover:text-brass transition-colors inline-block"
                  >
                    {translateStateName(r.name, lang)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Navigation & Services */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-brass mb-4 flex items-center gap-2 font-sans">
              <Building className="w-4 h-4 text-brass" />
              {t('footer.ecosystem')}
            </h3>
            <ul className="space-y-2 text-sm text-ivory/80">
              <li>
                <Link to="/search" className="hover:text-brass transition-colors">
                  {t('footer.findRentals')}
                </Link>
              </li>
              <li>
                <Link to="/map" className="hover:text-brass transition-colors">
                  {t('footer.interactiveMap')}
                </Link>
              </li>
              <li>
                <Link to="/renter/negotiations" className="hover:text-brass transition-colors">
                  {t('footer.transparentNegotiations')}
                </Link>
              </li>
              <li>
                <Link to="/renter/verification" className="hover:text-brass transition-colors">
                  {t('footer.policeVerification')}
                </Link>
              </li>
              <li>
                <Link to={isAuthenticated ? '/landlord/create-listing' : '/get-started#account-selection'} className="hover:text-brass transition-colors">
                  {t('footer.listPropertyFree')}
                </Link>
              </li>
              <li>
                <Link to="/help" className="hover:text-brass text-xs opacity-75 transition-colors">
                  {t('footer.helpSupport')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal Honesty & State Portals */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-brass mb-4 font-sans">
              {t('nav.verification')}
            </h3>
            <p className="text-xs text-ivory/60 mb-3">
              {t('verification.subtitle')}
            </p>
            <ul className="space-y-2 text-xs text-ivory/70">
              <li>
                <a
                  href="https://delhipolice.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-brass flex items-center gap-1.5 transition-colors"
                >
                  {translateStateName('Delhi (NCT)', lang)} — {t('nav.verification')}
                  <ExternalLink className="w-3 h-3 text-brass/70" />
                </a>
              </li>
              <li>
                <a
                  href="https://haryanapolice.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-brass flex items-center gap-1.5 transition-colors"
                >
                  {translateStateName('Haryana', lang)} (HarSamay)
                  <ExternalLink className="w-3 h-3 text-brass/70" />
                </a>
              </li>
              <li>
                <a
                  href="https://punjabpolice.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-brass flex items-center gap-1.5 transition-colors"
                >
                  {translateStateName('Punjab', lang)} (SAANJH)
                  <ExternalLink className="w-3 h-3 text-brass/70" />
                </a>
              </li>
              <li>
                <a
                  href="https://citizenportal-op.jkpolice.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-brass flex items-center gap-1.5 transition-colors"
                >
                  {translateStateName('Jammu & Kashmir', lang)} (CCTNS)
                  <ExternalLink className="w-3 h-3 text-brass/70" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Rule & Disclaimer */}
        <div className="mt-12 pt-8 border-t border-ivory/10 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-ivory/60">
          <p>{t('footer.copyright', { year: new Date().getFullYear() })}</p>
          <div className="flex items-center gap-6">
            <Link to="/help" className="hover:text-brass transition-colors">{t('footer.trustCompliance')}</Link>
            <Link to="/help" className="hover:text-brass transition-colors">{t('nav.help')}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
