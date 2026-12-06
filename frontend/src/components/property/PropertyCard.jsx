import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Heart, MapPin, Bed, Bath, Maximize2, ShieldCheck, ArrowRight, Clock } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { formatINR } from '../../constants/theme';
import {
  buildLocalizedPropertyHeadline,
  formatLocalizedDate,
  translateAvailability,
  translateCategory,
  translateFurnishing,
  translatePosterCategory,
  translateStateName,
  translateVerificationStatus,
} from '../../i18n/propertyTranslator';

const VERIFICATION_STYLES = {
  FULLY_VERIFIED: 'bg-forest text-ivory border border-brass',
  OWNER_VERIFIED: 'bg-white/95 text-forest border border-forest/25',
  PROPERTY_VERIFIED: 'bg-emerald/95 text-white border border-emerald',
  AVAILABILITY_CONFIRMED: 'bg-white/95 text-forest border border-emerald/40',
  SOURCE_CONFIRMED: 'bg-forest-deep/95 text-brass border border-brass/40',
  UNVERIFIED: 'bg-sand/95 text-walnut border border-sand',
};

export function PropertyCard({ property, onSaveToggle }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const { isAuthenticated } = useAuth();
  const [isSaved, setIsSaved] = useState(property.isSaved || false);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      alert(t('auth.login'));
      return;
    }
    setSaving(true);
    try {
      const res = await api.toggleSaveProperty(property.id);
      if (res.success) {
        setIsSaved(res.data.saved);
        if (onSaveToggle) onSaveToggle(property.id, res.data.saved);
      }
    } catch (err) {
      console.error('Failed to toggle save:', err);
    } finally {
      setSaving(false);
    }
  };

  const formattedRent = formatINR(property.monthlyRentRupees);
  const formattedDeposit = formatINR(property.securityDepositRupees);
  const verStatus = property.verificationStatus || 'UNVERIFIED';
  const verBadgeClass = VERIFICATION_STYLES[verStatus] || VERIFICATION_STYLES.UNVERIFIED;
  const verLabel = translateVerificationStatus(verStatus, lang);
  const availLabel = translateAvailability(property.availabilityStatus, lang);
  const furnLabel = translateFurnishing(property.furnishing, lang);
  const categoryLabel = translateCategory(property.category, lang);
  const displayHeadline = buildLocalizedPropertyHeadline(property, lang);

  const updatedDate = property.lastSyncedAt || property.updatedAt;
  const formattedUpdated = updatedDate
    ? formatLocalizedDate(updatedDate, lang, { day: '2-digit', month: 'short' })
    : t('property.lastUpdated');
  const verifiedDate = property.verifiedAt || property.updatedAt;
  const formattedVerifiedDate = verifiedDate
    ? formatLocalizedDate(verifiedDate, lang, { day: '2-digit', month: 'short', year: 'numeric' })
    : null;

  const evidenceLabel =
    property.verificationEvidenceStatus === 'EVIDENCE_ON_FILE'
      ? t('property.evidenceOnFileShort')
      : property.verificationEvidenceStatus === 'SOURCE_ATTESTED'
      ? t('property.sourceAttested')
      : t('property.awaitingEvidenceShort');

  const locParts = [
    property.location?.locality || property.location?.city || '',
    translateStateName(property.location?.state || '', lang),
  ].filter(Boolean);

  return (
    <article className="card-heritage overflow-hidden group flex flex-col h-full bg-white border border-sand hover:border-forest/40 transition-all duration-200">
      {/* Property Image & Badges */}
      <div className="relative aspect-[16/10] overflow-hidden bg-ivory">
        <img
          src={property.coverImage || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80'}
          alt={displayHeadline}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />

        {/* Category & Verification Badge */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10 max-w-[82%]">
          <span className="px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-forest/90 backdrop-blur-sm text-ivory border border-brass/40 shadow-sm">
            {categoryLabel}
          </span>
          <span className={`px-2 py-0.5 rounded-md shadow-sm text-[10px] font-bold tracking-wide inline-flex items-center gap-1 ${verBadgeClass}`}>
            <ShieldCheck className="w-3 h-3 shrink-0" />
            {verLabel}
          </span>
        </div>

        {/* Save to Favorites Button */}
        <button
          onClick={handleSave}
          disabled={saving}
          aria-label={isSaved ? t('property.savedShortlist') : t('property.saveProperty')}
          className={`absolute top-3 right-3 p-2.5 rounded-full shadow-md backdrop-blur-sm transition-all min-h-[44px] min-w-[44px] flex items-center justify-center z-10 cursor-pointer ${
            isSaved
              ? 'bg-rose-700 text-white hover:bg-rose-800'
              : 'bg-white/90 text-graphite hover:bg-white hover:text-rose-700'
          }`}
        >
          <Heart className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} />
        </button>

        {/* Bottom Price Ribbon */}
        <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-md px-3 py-1 rounded-heritage shadow-md border border-sand">
          <div className="flex items-baseline gap-1">
            <span className="font-sans text-lg font-extrabold text-forest tabular-nums">
              {formattedRent}
            </span>
            <span className="text-[11px] font-medium text-muted">{t('property.perMonth')}</span>
          </div>
        </div>
      </div>

      {/* Property Details Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Availability & Furnishing Line */}
          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-brass-text mb-1.5">
            <span className="flex items-center gap-1.5 truncate">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  property.availabilityStatus === 'OWNER_CONFIRMED'
                    ? 'bg-emerald'
                    : property.availabilityStatus === 'PARTNER_SUPPLIED'
                    ? 'bg-mint'
                    : property.availabilityStatus === 'EXPIRED'
                    ? 'bg-rose-600'
                    : 'bg-brass'
                }`}
              />
              <span className="truncate">{availLabel}</span>
            </span>
            <span className="text-muted capitalize font-medium shrink-0">
              {furnLabel}
            </span>
          </div>

          {/* Location (City & Locality preserved verbatim; State localized cleanly) */}
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted mb-1.5">
            <MapPin className="w-3.5 h-3.5 text-forest shrink-0" />
            <span className="truncate">{locParts.join(', ')}</span>
          </div>

          {/* Title */}
          <h3 className="font-serif font-bold text-base sm:text-lg text-walnut group-hover:text-forest transition-colors line-clamp-2 leading-snug">
            <Link to={`/properties/${property.id}`} className="focus-visible:outline-none focus-visible:underline">
              {displayHeadline}
            </Link>
          </h3>
        </div>

        {/* Specs Ribbon */}
        <div className="pt-4 mt-3 border-t border-sand">
          <div className="grid grid-cols-3 gap-2 text-xs text-muted mb-3">
            <div className="flex items-center gap-1.5">
              <Bed className="w-4 h-4 text-forest shrink-0" />
              <span className="text-graphite font-medium">{property.bedrooms || 1} {t('property.bhk')}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Bath className="w-4 h-4 text-forest shrink-0" />
              <span className="text-graphite font-medium">{property.bathrooms || 1} {t('property.baths')}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Maximize2 className="w-4 h-4 text-forest shrink-0" />
              <span className="text-graphite font-medium">{property.carpetAreaSqft || '—'} {t('property.carpetArea')}</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] text-muted mb-1">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3 h-3 text-brass" />
              {t('property.updatedPrefix')} {formattedUpdated}
            </span>
            <span>{translatePosterCategory(property.posterCategory, lang)}</span>
          </div>
          <div className="flex items-center justify-between text-[10px] mb-2.5">
            <span className="text-forest font-medium">{evidenceLabel}</span>
            {formattedVerifiedDate && (
              <span className="text-muted">{t('property.checkedPrefix')} {formattedVerifiedDate}</span>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between pt-2 border-t border-sand/60">
            <div>
              <p className="text-[11px] text-muted">{t('property.deposit')}</p>
              <p className="text-xs font-semibold text-walnut tabular-nums">{formattedDeposit}</p>
            </div>
            <Link
              to={`/properties/${property.id}`}
              className="btn-primary text-xs px-3.5 py-2 !min-h-[38px] cursor-pointer"
            >
              <span>{t('property.inspectHome')}</span>
              <ArrowRight className="w-3.5 h-3.5 text-brass" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export default PropertyCard;
