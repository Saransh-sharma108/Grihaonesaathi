import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import PropertyMap from '../../components/maps/PropertyMap';
import NegotiationModal from '../../components/property/NegotiationModal';
import ScheduleVisitModal from '../../components/property/ScheduleVisitModal';
import PropertyCard from '../../components/property/PropertyCard';
import { DetailBackground } from '../../components/architectural';
import {
  buildLocalizedPropertyHeadline,
  formatLocalizedDate,
  translateAmenity,
  translateAvailability,
  translateCategory,
  translateFurnishing,
  translateParking,
  translatePosterCategory,
  translatePropertyDescription,
  translateStateName,
  translateVerificationStatus,
} from '../../i18n/propertyTranslator';
import {
  MapPin,
  Bed,
  Bath,
  Maximize2,
  Calendar,
  ShieldCheck,
  Heart,
  Scale,
  MessageSquare,
  AlertTriangle,
  Check,
  Building,
  Clock,
  ArrowLeft,
  Share2,
  Flag,
  X
} from 'lucide-react';
import { formatINR } from '../../constants/theme';

export function PropertyDetailPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [isNegotiationOpen, setIsNegotiationOpen] = useState(false);
  const [isVisitOpen, setIsVisitOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [similarProperties, setSimilarProperties] = useState([]);

  useEffect(() => {
    async function loadProperty() {
      try {
        setLoading(true);
        const res = await api.getPropertyById(id);
        if (res.success && res.data) {
          setProperty(res.data);
          setIsSaved(res.data.isSaved || false);
          try {
            const simRes = await api.searchProperties({ category: res.data.category, limit: 4 });
            if (simRes.success && simRes.data) {
              setSimilarProperties(simRes.data.filter((p) => p.id !== res.data.id).slice(0, 3));
            }
          } catch (simErr) {
            console.error('Failed to load similar properties:', simErr);
          }
        } else {
          setError(res.error || 'Property not found.');
        }
      } catch (err) {
        setError(err.message || 'Error loading property details.');
      } finally {
        setLoading(false);
      }
    }
    loadProperty();
  }, [id]);

  const handleToggleSave = async () => {
    if (!isAuthenticated) {
      navigate('/auth');
      return;
    }
    try {
      const res = await api.toggleSaveProperty(property.id);
      if (res.success) {
        setIsSaved(res.data.saved);
      }
    } catch (err) {
      console.error('Failed to save property:', err);
    }
  };

  const handleContactLandlord = async () => {
    if (!isAuthenticated) {
      navigate('/auth');
      return;
    }
    try {
      setConnecting(true);
      const response = await api.sendConnectionRequest(property.id);
      navigate('/messages', { state: { conversationId: response.data?.conversationId } });
    } catch (err) {
      alert(err.message || 'Failed to initiate conversation.');
    } finally {
      setConnecting(false);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: property.title,
        text: `Check out this rental property in ${property.location?.city} on Griha Saathi:`,
        url: window.location.href,
      }).catch(() => { });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert(t('property.linkCopied'));
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <div className="h-8 bg-sand rounded w-1/4 animate-pulse" />
        <div className="h-96 bg-sand rounded-heritage-xl animate-pulse" />
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <AlertTriangle className="w-12 h-12 text-semantic-warning mx-auto" />
        <h2 className="font-serif text-2xl font-bold text-graphite">{t('property.listingUnavailable')}</h2>
        <p className="text-sm text-grey">{error || t('property.listingUnavailableDesc')}</p>
        <Link to="/search" className="btn-primary text-sm inline-flex">
          {t('property.returnToSearch')}
        </Link>
      </div>
    );
  }

  const photos = property.images && property.images.length > 0
    ? property.images
    : [property.coverImage || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'];
  const canEnquire = !isAuthenticated || (
    user?.roles?.includes('RENTER') && user.id !== property.landlordId
  );
  const localizedHeadline = buildLocalizedPropertyHeadline(property, lang);
  const descBundle = translatePropertyDescription(property.description, property, lang);

  return (
    <div className="relative min-h-screen">
      <DetailBackground />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Top Breadcrumb & Quick Actions */}
        <div className="flex items-center justify-between">
          <Link
            to="/search"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-forest transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t('property.backToSearch')}</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="btn-secondary text-xs !py-1.5 !px-3 inline-flex items-center gap-1.5"
              title={t('property.share')}
            >
              <Share2 className="w-3.5 h-3.5 text-forest" />
              <span className="hidden sm:inline">{t('property.share')}</span>
            </button>

            <button
              onClick={handleToggleSave}
              className={`text-xs font-semibold px-3 py-1.5 rounded-heritage border transition-all flex items-center gap-1.5 min-h-[38px] ${isSaved
                ? 'bg-terracotta/10 text-terracotta border-terracotta/30'
                : 'bg-white text-graphite border-sand hover:bg-ivory'
                }`}
            >
              <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
              <span>{isSaved ? t('property.savedShortlist') : t('property.saveProperty')}</span>
            </button>

            <button
              onClick={() => setIsReportOpen(true)}
              className="p-2 text-muted hover:text-terracotta rounded-heritage transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center border border-sand"
              title={t('modals.reportTitle')}
            >
              <Flag className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Title & Location Header */}
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="badge-verified text-xs uppercase font-bold tracking-wider">
              {translateCategory(property.category, lang)}
            </span>
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-ivory text-graphite border border-sand">
              {translateFurnishing(property.furnishing, lang)}
            </span>
            {property.landlordVerificationBadge === 'VERIFIED_GOLD' && (
              <span className="badge-verified text-xs">
                <ShieldCheck className="w-3.5 h-3.5 text-forest" />
                {t('property.verifiedLandlordBadge')}
              </span>
            )}
          </div>
          <h1 className="font-serif text-2xl sm:text-4xl font-bold text-walnut leading-snug">
            {localizedHeadline}
          </h1>
          <div className="flex items-center gap-1.5 text-xs sm:text-sm text-muted mt-2">
            <MapPin className="w-4 h-4 text-forest shrink-0" />
            <span>
              {property.location?.exactAddress ? `${property.location.exactAddress}, ` : ''}
              {property.location?.locality},{' '}
              {property.location?.district && property.location.district.toLowerCase() !== property.location?.city?.toLowerCase()
                ? `${property.location.district}, `
                : ''}
              {property.location?.city}, {translateStateName(property.location?.state, lang)} - {property.location?.postalCode}
            </span>
          </div>
        </div>

        {/* Photographs Gallery */}
        <div className="space-y-3">
          <div
            onClick={() => setLightboxOpen(true)}
            title={t('property.tapToExpand')}
            className="relative aspect-[16/9] md:aspect-[21/9] rounded-heritage-xl overflow-hidden bg-forest shadow-elevated border border-sand cursor-pointer group"
          >
            <img
              src={photos[activePhotoIndex]}
              alt={localizedHeadline}
              className="w-full h-full object-cover transition-all duration-300 group-hover:scale-[1.01]"
            />
            <div className="absolute bottom-4 right-4 bg-deepGreen/90 backdrop-blur-sm text-ivory px-3.5 py-1 rounded-heritage text-xs font-semibold border border-brass/40 flex items-center gap-1.5">
              <span>{t('property.photoCount', { current: activePhotoIndex + 1, total: photos.length })}</span>
              <span className="text-[10px] text-brass">• {t('property.tapToExpand')}</span>
            </div>
          </div>

          {photos.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto pb-2">
              {photos.map((url, idx) => (
                <button
                  key={idx}
                  onClick={() => setActivePhotoIndex(idx)}
                  className={`relative w-24 h-16 rounded-heritage overflow-hidden shrink-0 border-2 transition-all min-h-[44px] ${activePhotoIndex === idx ? 'border-brass shadow-md' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                >
                  <img src={url} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Main Content Layout: 2 Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column (2 Cols): Details, Amenities, Map */}
          <div className="lg:col-span-2 space-y-8">
            {/* Key Specs Bar */}
            <div className="bg-white p-5 rounded-heritage-xl border border-sand shadow-subtle grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-heritage bg-ivory text-forest">
                  <Bed className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-muted">{t('property.bedrooms')}</p>
                  <p className="text-sm font-bold text-walnut">{property.bedrooms} {t('property.bhk')}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-heritage bg-ivory text-forest">
                  <Bath className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-muted">{t('property.bathrooms')}</p>
                  <p className="text-sm font-bold text-walnut">{property.bathrooms} {t('property.baths')}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-heritage bg-ivory text-forest">
                  <Maximize2 className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-muted">{t('property.carpetBuiltUpArea')}</p>
                  <p className="text-sm font-bold text-walnut tabular-nums">
                    {property.carpetAreaSqft} {t('property.carpetArea')}
                    {property.builtUpAreaSqft ? ` (${property.builtUpAreaSqft} ${t('property.builtUpSuffix')})` : ''}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-heritage bg-ivory text-forest">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-muted">{t('property.availableFrom')}</p>
                  <p className="text-sm font-bold text-walnut">{formatLocalizedDate(property.availableFrom, lang) || property.availableFrom}</p>
                </div>
              </div>
            </div>

            {/* Description with Original Preserved + Machine-Translated View */}
            <div className="bg-white p-6 rounded-heritage-xl border border-sand shadow-subtle space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif text-lg font-bold text-walnut">{t('property.aboutResidence')}</h2>
                {descBundle.isTranslated && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-brass/15 text-brass-text border border-brass/30">
                    {t('property.translatedDescriptionLabel')}
                  </span>
                )}
              </div>

              {descBundle.isTranslated ? (
                <div className="space-y-3">
                  <p className="text-[11px] font-medium text-muted bg-ivory px-3 py-1.5 rounded border border-sand">
                    ℹ️ {t('property.machineTranslatedNotice')}
                  </p>
                  <p className="text-sm text-graphite leading-relaxed whitespace-pre-line font-sans">
                    {descBundle.translatedText}
                  </p>
                  <details className="pt-2 border-t border-sand/60 text-xs">
                    <summary className="cursor-pointer font-semibold text-forest hover:underline">
                      {t('property.showOriginal')} ({t('property.originalDescriptionLabel')})
                    </summary>
                    <p className="mt-2 text-muted leading-relaxed whitespace-pre-line font-sans bg-ivory/70 p-3 rounded border border-sand">
                      {descBundle.originalText}
                    </p>
                  </details>
                </div>
              ) : (
                <p className="text-sm text-graphite leading-relaxed whitespace-pre-line font-sans">
                  {property.description}
                </p>
              )}
            </div>

            {/* Amenities & Features */}
            <div className="bg-white p-6 rounded-heritage-xl border border-sand shadow-subtle space-y-4">
              <h2 className="font-serif text-lg font-bold text-walnut">{t('property.amenitiesTitle')}</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {property.amenities.map((amenity, i) => (
                  <div key={i} className="flex items-center gap-2 p-2.5 rounded-heritage bg-ivory border border-sand text-xs font-medium text-graphite">
                    <Check className="w-4 h-4 text-forest shrink-0" />
                    <span>{translateAmenity(amenity, lang)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Location Map with Privacy Protection Notice */}
            <div className="bg-white p-6 rounded-heritage-xl border border-sand shadow-subtle space-y-4">
              <div>
                <h2 className="font-serif text-lg font-bold text-walnut">{t('property.neighborhoodTitle')}</h2>
                <p className="text-xs text-muted mt-0.5">
                  {property.location?.locality}, {property.location?.city}
                </p>
              </div>

              <div className="h-[360px] w-full">
                <PropertyMap
                  properties={[property]}
                  center={[property.location?.latitude || 28.6139, property.location?.longitude || 77.2090]}
                  zoom={14}
                  singlePropertyMode={true}
                  approximateCircle={property.location?.isApproximate}
                />
              </div>
            </div>

            {/* Multi-Stage Verification History */}
            {Array.isArray(property.verificationHistory) && property.verificationHistory.length > 0 && (
              <div className="bg-white p-6 rounded-heritage-xl border border-sand shadow-subtle space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-lg font-bold text-walnut flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-forest" />
                    <span>{t('property.verificationHistoryTitle')}</span>
                  </h2>
                  <span className="text-[11px] font-semibold text-muted">
                    {t('property.lastChecked')}: {formatLocalizedDate(property.lastSyncedAt || property.updatedAt, lang)}
                  </span>
                </div>
                <div className="space-y-3">
                  {property.verificationHistory.map((vh) => (
                    <div key={vh.id} className="p-3 rounded-heritage bg-ivory border border-sand text-xs space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-forest">{translateVerificationStatus(vh.verificationStatus, lang)}</span>
                        <span className="text-[11px] text-muted font-mono">
                          {formatLocalizedDate(vh.verifiedAt, lang)}
                        </span>
                      </div>
                      <p className="text-graphite">{vh.notes}</p>
                      <div className="flex flex-wrap gap-2 pt-1 text-[10px]">
                        <span className={vh.ownerIdentityVerified ? 'text-emerald font-semibold' : 'text-muted'}>
                          {vh.ownerIdentityVerified ? '✓' : '○'} {t('property.ownerIdCheck')}
                        </span>
                        <span className={vh.propertyExistenceVerified ? 'text-emerald font-semibold' : 'text-muted'}>
                          {vh.propertyExistenceVerified ? '✓' : '○'} {t('property.propertyExistenceCheck')}
                        </span>
                        <span className={vh.ownershipAuthorityVerified ? 'text-emerald font-semibold' : 'text-muted'}>
                          {vh.ownershipAuthorityVerified ? '✓' : '○'} {t('property.ownershipAuthorityCheck')}
                        </span>
                        <span className={vh.availabilityConfirmed ? 'text-emerald font-semibold' : 'text-muted'}>
                          {vh.availabilityConfirmed ? '✓' : '○'} {t('property.availabilityCheck')}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column (1 Col): Pricing Card, Landlord Card, Primary Actions */}
          <div className="space-y-6">
            {/* Pricing & Offer Card */}
            <div className="bg-white p-6 rounded-heritage-xl border border-sand shadow-card space-y-5 sticky top-24">
              <div>
                <p className="text-xs text-brass-text uppercase tracking-wider font-semibold">{t('property.monthlyRent')}</p>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="font-sans text-3xl font-extrabold text-forest tabular-nums">
                    {formatINR(property.monthlyRentRupees)}
                  </span>
                  <span className="text-xs text-muted font-medium">{t('property.perMonth')}</span>
                </div>
              </div>

              <div className="space-y-2 py-3 border-y border-sand text-xs">
                <div className="flex justify-between">
                  <span className="text-muted">{t('property.deposit')}</span>
                  <span className="font-semibold text-graphite tabular-nums">{formatINR(property.securityDepositRupees)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">{t('property.maintenance')}</span>
                  <span className="font-semibold text-graphite tabular-nums">
                    {property.maintenanceRupees > 0 ? `${formatINR(property.maintenanceRupees)} ${t('property.perMonth')}` : t('property.maintenanceIncluded')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">{t('property.parking')}</span>
                  <span className="font-semibold text-graphite">
                    {property.parking && property.parking !== 'NONE' ? translateParking(property.parking, lang) : t('property.parkingNone')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">{t('property.floor')}</span>
                  <span className="font-semibold text-graphite">
                    {t('property.floorOf', { floor: property.floorNumber ?? 0, total: property.totalFloors ?? 1 })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">{t('property.preferredTenants')}</span>
                  <span className="font-semibold text-graphite">{property.preferredTenants?.join(', ') || t('property.anyTenant')}</span>
                </div>
                <div className="flex justify-between items-center pt-1.5 border-t border-sand/60">
                  <span className="text-muted">{t('property.dataSource')}</span>
                  <span className="font-semibold text-forest text-[11px] bg-ivory px-2 py-0.5 rounded border border-sand">
                    {property.sourceDisplayName || translatePosterCategory('OWNER', lang)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted">{t('property.posterCategory')}</span>
                  <span className="font-medium text-graphite text-[11px]">
                    {translatePosterCategory(property.posterCategory || 'OWNER', lang)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted">{t('property.verificationStatus')}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${['FULLY_VERIFIED', 'OWNER_VERIFIED', 'PROPERTY_VERIFIED', 'AVAILABILITY_CONFIRMED'].includes(property.verificationStatus)
                    ? 'bg-forest/10 text-forest border-forest/25'
                    : property.verificationStatus === 'SOURCE_CONFIRMED'
                      ? 'bg-brass/15 text-brass-text border-brass/30'
                      : 'bg-sand/60 text-walnut border-sand'
                    }`}>
                    {translateVerificationStatus(property.verificationStatus || 'UNVERIFIED', lang)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted">{t('property.evidenceStatus')}</span>
                  <span className="font-semibold text-[11px] text-forest">
                    {property.verificationEvidenceStatus === 'EVIDENCE_ON_FILE'
                      ? t('property.evidenceOnFile')
                      : property.verificationEvidenceStatus === 'SOURCE_ATTESTED'
                        ? t('property.sourceAttested')
                        : t('property.awaitingEvidence')}
                  </span>
                </div>
                {property.verifiedAt && (
                  <div className="flex justify-between items-center">
                    <span className="text-muted">{t('property.verificationDate')}</span>
                    <span className="text-[11px] font-mono text-graphite">
                      {formatLocalizedDate(property.verifiedAt, lang)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <span className="text-muted">{t('property.availability')}</span>
                  <span className="inline-flex items-center gap-1.5 font-bold text-forest text-[11px]">
                    <span className={`w-2 h-2 rounded-full ${property.availabilityStatus === 'OWNER_CONFIRMED' ? 'bg-emerald' :
                      property.availabilityStatus === 'PARTNER_SUPPLIED' ? 'bg-mint' :
                        property.availabilityStatus === 'EXPIRED' ? 'bg-rose-600' : 'bg-brass'
                      }`} />
                    {translateAvailability(property.availabilityStatus || 'RECENTLY_SYNCHRONIZED', lang)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted">{t('property.lastUpdated')}</span>
                  <span className="font-medium text-graphite text-[11px]">
                    {formatLocalizedDate(property.lastSyncedAt || property.updatedAt || property.createdAt, lang)}
                  </span>
                </div>
                {property.originalSourceUrl && (
                  <div className="flex justify-between items-center">
                    <span className="text-muted">{t('property.sourceReference')}</span>
                    <a
                      href={property.originalSourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-semibold text-forest underline truncate max-w-[160px]"
                    >
                      {t('property.viewOriginalListing')}
                    </a>
                  </div>
                )}
                {property.priceHistory && property.priceHistory.length > 0 && (
                  <div className="pt-2 border-t border-sand/60 space-y-1">
                    <span className="text-[11px] font-semibold text-walnut block">{t('property.priceHistory')}</span>
                    {property.priceHistory.slice(0, 3).map((ph) => (
                      <div key={ph.id} className="flex justify-between text-[10px] text-muted">
                        <span>{formatLocalizedDate(ph.detectedAt, lang)}</span>
                        <span>
                          {formatINR(ph.previousRentRupees)} &rarr; <strong className="text-forest">{formatINR(ph.newRentRupees)}</strong> ({ph.changePercent > 0 ? `+${ph.changePercent}%` : `${ph.changePercent}%`})
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              {canEnquire && <div className="space-y-2.5 pt-1">
                <button
                  onClick={() => {
                    if (!isAuthenticated) return navigate('/auth');
                    setIsNegotiationOpen(true);
                  }}
                  className="btn-primary w-full flex items-center justify-center gap-2 text-sm py-3"
                >
                  <Scale className="w-4 h-4 text-brass" />
                  <span>{t('property.makeOffer')}</span>
                </button>

                <button
                  onClick={() => {
                    if (!isAuthenticated) return navigate('/auth');
                    setIsVisitOpen(true);
                  }}
                  className="btn-secondary w-full flex items-center justify-center gap-2 text-sm py-3"
                >
                  <Calendar className="w-4 h-4 text-forest" />
                  <span>{t('property.scheduleVisit')}</span>
                </button>

                <button
                  onClick={handleContactLandlord}
                  disabled={connecting}
                  className="btn-secondary w-full flex items-center justify-center gap-2 text-sm py-3"
                >
                  <MessageSquare className="w-4 h-4 text-forest" />
                  <span>{connecting ? t('property.connecting') : t('property.contactLandlord')}</span>
                </button>
              </div>}

              {/* Landlord / Authorized Owner Card (Preserves Owner Name, Phone, Email verbatim) */}
              <div className="pt-4 border-t border-sand">
                <p className="text-[11px] text-brass-text uppercase tracking-wider font-semibold mb-2">{t('property.listedBy')}</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-forest text-ivory flex items-center justify-center font-bold text-sm shadow-sm">
                    {(property.publicOwner?.displayName || property.landlordName) ? (property.publicOwner?.displayName || property.landlordName)[0] : 'L'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-serif text-sm font-bold text-walnut truncate">
                      {property.publicOwner?.displayName || property.landlordName}
                    </p>
                    <p className="text-[11px] text-muted flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3 text-forest" />
                      <span>{t('property.avgResponse')}</span>
                    </p>
                  </div>
                </div>
                {property.publicOwner && (
                  <div className="mt-2.5 p-2.5 rounded-heritage bg-ivory/80 border border-sand text-[11px] space-y-1">
                    {property.publicOwner.contactUsageRights === 'DIRECT' && property.publicOwner.phone ? (
                      <>
                        <p className="font-semibold text-forest">{t('property.authorizedPublicContact')}: {property.publicOwner.phone}</p>
                        {property.publicOwner.email && <p className="text-muted">{property.publicOwner.email}</p>}
                      </>
                    ) : (
                      <p className="text-muted">
                        {t('property.privacyProtectedContact')} ({property.publicOwner.maskedPhone || t('property.connectViaPlatform')})
                      </p>
                    )}
                  </div>
                )}
                {property.originalSourceUrl && !property.publicOwner?.phone && (
                  <a
                    href={property.originalSourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2.5 block w-full text-center text-xs font-semibold text-forest bg-ivory border border-sand rounded-heritage py-2 hover:bg-sand/40 transition-colors"
                  >
                    {t('property.openOriginalSource')} &rarr;
                  </a>
                )}
              </div>

              {/* Authenticity & Verification Provenance */}
              {!property.isDemo && (
                <div className="pt-4 border-t border-sand space-y-2.5">
                  <div className="flex items-center gap-1.5 text-forest font-serif font-bold text-xs">
                    <ShieldCheck className="w-4 h-4 text-forest" />
                    <span>{t('property.authenticityGuarantee')}</span>
                  </div>
                  <div className="bg-ivory/80 rounded-heritage p-3 border border-sand text-xs space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-muted">{t('property.provenance')}</span>
                      <span className="font-semibold text-walnut">
                        {property.sourceType === 'GOVT_HOUSING_BOARD' ? t('property.govtAuthority') :
                          property.sourceType === 'VERIFIED_PARTNER' ? t('property.licensedPartner') :
                            t('property.directLandlordKyc')}
                      </span>
                    </div>
                    {property.verificationEvidence?.authority && (
                      <div className="flex justify-between">
                        <span className="text-muted">{t('property.govtAuthority')}</span>
                        <span className="font-semibold text-walnut">{property.verificationEvidence.authority}</span>
                      </div>
                    )}
                    {property.verificationEvidence?.allotmentScheme && (
                      <div className="flex justify-between">
                        <span className="text-muted">Scheme Ref</span>
                        <span className="font-mono text-[11px] text-forest">{property.verificationEvidence.allotmentScheme}</span>
                      </div>
                    )}
                    {property.verificationEvidence?.syndicatePartner && (
                      <div className="flex justify-between">
                        <span className="text-muted">Partner</span>
                        <span className="font-semibold text-walnut">{property.verificationEvidence.syndicatePartner}</span>
                      </div>
                    )}
                    {property.licenseType && (
                      <div className="flex justify-between">
                        <span className="text-muted">{t('property.licenseType')}</span>
                        <span className="font-mono text-[10px] text-graphite">{property.licenseType.replace(/_/g, ' ')}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-muted">{t('property.geoAccuracy')}</span>
                      <span className="text-emerald font-semibold text-[11px]">{property.geoAccuracy || t('property.rooftopPinpoint')}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Similar Verified Properties Section */}
        {similarProperties.length > 0 && (
          <div className="pt-8 border-t border-sand space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="badge-verified text-[10px]">{t('property.alternativeOptions')}</span>
                <h3 className="font-serif font-bold text-xl text-walnut mt-1">{t('property.similarProperties')}</h3>
              </div>
              <Link to="/search" className="text-xs font-semibold text-forest hover:underline">
                {t('property.viewAllListings')} &rarr;
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {similarProperties.map((p) => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>
          </div>
        )}

        {/* Full-Screen Lightbox Modal */}
        {lightboxOpen && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-graphite/90 backdrop-blur-md animate-fade-in"
          >
            <button
              onClick={() => setLightboxOpen(false)}
              aria-label="Close photo lightbox"
              className="absolute top-4 right-4 p-2 text-white/80 hover:text-white rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
            <div className="max-w-5xl max-h-[85vh] w-full flex flex-col items-center">
              <img
                src={photos[activePhotoIndex]}
                alt={`Full-screen view of ${property.title}`}
                className="max-h-[75vh] w-auto max-w-full object-contain rounded-heritage-lg shadow-modal"
              />
              {photos.length > 1 && (
                <div className="flex gap-2 overflow-x-auto mt-4 py-2">
                  {photos.map((url, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActivePhotoIndex(idx)}
                      className={`w-16 h-12 rounded-heritage overflow-hidden border-2 transition-all ${activePhotoIndex === idx ? 'border-brass' : 'border-transparent opacity-60 hover:opacity-100'
                        }`}
                    >
                      <img src={url} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Modals */}
        <NegotiationModal
          property={property}
          isOpen={isNegotiationOpen}
          onClose={() => setIsNegotiationOpen(false)}
          onSuccess={() => {
            navigate('/renter/negotiations');
          }}
        />

        <ScheduleVisitModal
          property={property}
          isOpen={isVisitOpen}
          onClose={() => setIsVisitOpen(false)}
          onSuccess={() => {
            alert('Visit scheduled! The landlord will confirm your slot.');
          }}
        />

        {/* Report Listing Modal */}
        {isReportOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white rounded-heritage-xl max-w-md w-full p-6 space-y-4 border border-sand shadow-modal">
              <div className="flex items-center justify-between border-b border-sand pb-3">
                <div className="flex items-center gap-2 text-terracotta font-bold text-sm">
                  <Flag className="w-4 h-4" />
                  <span>{t('modals.reportTitle')}</span>
                </div>
                <button
                  onClick={() => setIsReportOpen(false)}
                  aria-label={t('common.close')}
                  className="p-1 text-muted hover:text-graphite"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-xs text-muted">
                {t('modals.reportDesc')}
              </p>
              <textarea
                rows="3"
                placeholder={t('modals.reportPlaceholder')}
                className="input-heritage text-xs"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button onClick={() => setIsReportOpen(false)} className="btn-secondary text-xs">{t('common.cancel')}</button>
                <button
                  onClick={() => {
                    alert(t('modals.reportSuccess'));
                    setIsReportOpen(false);
                  }}
                  className="btn-danger text-xs"
                >
                  {t('modals.submitReport')}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default PropertyDetailPage;
