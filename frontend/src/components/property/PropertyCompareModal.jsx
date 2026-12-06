import React from 'react';
import { useTranslation } from 'react-i18next';
import { X, Check } from 'lucide-react';
import { formatINR } from '../../constants/theme';
import { Link } from 'react-router-dom';
import { buildLocalizedPropertyHeadline, translateAvailability, translateFurnishing } from '../../i18n/propertyTranslator';

export function PropertyCompareModal({ isOpen, onClose, properties = [] }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  if (!isOpen || properties.length === 0) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-sm animate-fade-in"
    >
      <div className="bg-white w-full max-w-4xl rounded-heritage-xl border border-softstone shadow-modal overflow-hidden max-h-[92vh] flex flex-col">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-softstone flex items-center justify-between bg-ivory">
          <div>
            <span className="badge-burgundy text-[10px] mb-1">{t('search.compareSelected', { count: properties.length })}</span>
            <h3 id="compare-modal-title" className="font-serif font-bold text-lg sm:text-xl text-walnut">
              {t('modals.compareTitle')} ({properties.length}/3)
            </h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close comparison modal"
            className="p-2 text-charcoal hover:text-semantic-danger rounded-heritage transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Area: Responsive (Desktop Table / Mobile Stacked Cards) */}
        <div className="p-4 sm:p-6 overflow-y-auto">
          {/* Desktop Table View */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-softstone">
                  <th className="p-3 font-semibold text-charcoal-muted w-1/4">{t('common.filters')}</th>
                  {properties.map((item) => (
                    <th key={item.id} className="p-3 font-serif font-bold text-walnut text-sm">
                      <div className="space-y-1">
                        <span className="line-clamp-1">{buildLocalizedPropertyHeadline(item, lang)}</span>
                        <Link to={`/properties/${item.id}`} className="text-[11px] font-sans font-semibold text-burgundy hover:underline block">
                          {t('property.inspectHome')} &rarr;
                        </Link>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-softstone">
                <tr>
                  <td className="p-3 font-semibold text-charcoal-muted">{t('property.monthlyRent')}</td>
                  {properties.map((item) => (
                    <td key={item.id} className="p-3 font-bold text-burgundy text-sm tabular-nums">
                      {formatINR(item.monthlyRentRupees)}
                      <span className="text-[10px] font-normal text-charcoal-muted block">{t('property.perMonth')}</span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-charcoal-muted">{t('property.deposit')}</td>
                  {properties.map((item) => (
                    <td key={item.id} className="p-3 font-semibold text-charcoal tabular-nums">
                      {formatINR(item.securityDepositRupees)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-charcoal-muted">{t('property.bedrooms')} & {t('property.bathrooms')}</td>
                  {properties.map((item) => (
                    <td key={item.id} className="p-3 text-charcoal">
                      {item.bedrooms} {t('property.bhk')} • {item.bathrooms} {t('property.baths')}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-charcoal-muted">{t('property.carpetBuiltUpArea')}</td>
                  {properties.map((item) => (
                    <td key={item.id} className="p-3 text-charcoal tabular-nums">
                      {item.carpetAreaSqft ? `${item.carpetAreaSqft} ${t('property.carpetArea')}` : '—'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-charcoal-muted">{t('property.furnishing')}</td>
                  {properties.map((item) => (
                    <td key={item.id} className="p-3 text-charcoal">
                      {translateFurnishing(item.furnishing, lang)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-charcoal-muted">{t('search.localityLabel')}</td>
                  {properties.map((item) => (
                    <td key={item.id} className="p-3 text-charcoal">
                      {item.location?.locality}, {item.location?.city}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-charcoal-muted">{t('property.availability')}</td>
                  {properties.map((item) => (
                    <td key={item.id} className="p-3 text-charcoal">
                      {translateAvailability(item.availabilityStatus, lang)}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Card View */}
          <div className="sm:hidden space-y-4">
            {properties.map((item) => (
              <div key={item.id} className="p-4 rounded-heritage bg-ivory border border-softstone space-y-2.5">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-serif font-bold text-sm text-walnut">{item.title}</h4>
                    <p className="text-[11px] text-charcoal-muted">{item.location?.locality}, {item.location?.city}</p>
                  </div>
                  <span className="font-serif font-bold text-sm text-burgundy tabular-nums">
                    {formatINR(item.monthlyRentRupees)}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-softstone">
                  <div>
                    <span className="text-charcoal-muted text-[10px] block">Deposit</span>
                    <span className="font-semibold text-charcoal tabular-nums">{formatINR(item.securityDepositRupees)}</span>
                  </div>
                  <div>
                    <span className="text-charcoal-muted text-[10px] block">Configuration</span>
                    <span className="font-semibold text-charcoal">{item.bedrooms} BHK • {item.bathrooms} Bath</span>
                  </div>
                  <div>
                    <span className="text-charcoal-muted text-[10px] block">Carpet Area</span>
                    <span className="font-semibold text-charcoal">{item.carpetAreaSqft ? `${item.carpetAreaSqft} sq.ft.` : '—'}</span>
                  </div>
                  <div>
                    <span className="text-charcoal-muted text-[10px] block">Furnishing</span>
                    <span className="font-semibold text-charcoal capitalize">{item.furnishing?.replace('_', ' ').toLowerCase() || '—'}</span>
                  </div>
                </div>

                <Link
                  to={`/properties/${item.id}`}
                  className="btn-secondary btn-sm w-full text-center block mt-2 text-xs"
                >
                  View Full Details
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-3 sm:p-4 border-t border-softstone bg-ivory flex justify-end">
          <button onClick={onClose} className="btn-secondary btn-md text-xs">
            {t('common.close')}
          </button>
        </div>
      </div>
    </div>
  );
}

export default PropertyCompareModal;

