import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api } from '../../services/api';
import PropertyMap from '../../components/maps/PropertyMap';
import { ALL_INDIA_REGIONS, findRegionByName } from '../../constants/regions';
import { ArtBackground } from '../../components/art';
import {
  translateCategory,
  translateFurnishing,
  translateStateName,
  translateAmenity,
} from '../../i18n/propertyTranslator';
import {
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  ShieldAlert,
  Plus,
  Trash2,
} from 'lucide-react';

const STEP_KEYS = [
  'landlord.step_1',
  'landlord.step_2',
  'landlord.step_3',
  'landlord.step_4',
  'landlord.step_5',
  'landlord.step_6',
  'landlord.step_7',
  'landlord.step_8',
];

export function CreateListingPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [imagePreviewUrls, setImagePreviewUrls] = useState([]);

  // Form State
  const [formData, setFormData] = useState({
    category: 'APARTMENT',
    title: '',
    description: '',
    bedrooms: 2,
    bathrooms: 2,
    balconies: 1,
    carpetAreaSqft: 1200,
    floorNumber: 2,
    totalFloors: 4,
    monthlyRentRupees: 25000,
    securityDepositRupees: 50000,
    maintenanceRupees: 1500,
    furnishing: 'SEMI_FURNISHED',
    amenities: ['Power Backup', '24x7 Security', 'Covered Car Parking'],
    images: [],
    location: {
      state: 'Delhi (NCT)',
      city: 'South Delhi',
      locality: 'Hauz Khas',
      subLocality: '',
      postalCode: '110016',
      exactAddress: '',
      landmark: '',
      latitude: 28.5494,
      longitude: 77.2001,
    },
    availableFrom: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
    preferredTenants: ['Family', 'Working Professionals'],
  });

  useEffect(() => {
    const urls = formData.images.map((image) => URL.createObjectURL(image));
    setImagePreviewUrls(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [formData.images]);

  const updateFormData = (fields) => {
    setFormData((prev) => ({ ...prev, ...fields }));
  };

  const updateLocation = (fields) => {
    setFormData((prev) => ({
      ...prev,
      location: { ...prev.location, ...fields },
    }));
  };

  const handleNext = () => {
    setError(null);
    if (currentStep === 2 && (!formData.title || formData.title.length < 10)) {
      setError(t('landlord.errTitleLength'));
      return;
    }
    if (currentStep === 2 && (!formData.description || formData.description.length < 30)) {
      setError(t('landlord.errDescLength'));
      return;
    }
    if (currentStep === 5 && formData.images.length === 0) {
      setError(t('landlord.errOnePhoto'));
      return;
    }
    if (currentStep === 6 && (!formData.location.exactAddress || formData.location.exactAddress.length < 5)) {
      setError(t('landlord.errExactAddress'));
      return;
    }

    setCurrentStep((prev) => Math.min(STEP_KEYS.length, prev + 1));
  };

  const handleBack = () => {
    setError(null);
    setCurrentStep((prev) => Math.max(1, prev - 1));
  };

  const handleImagesSelected = (event) => {
    const selected = Array.from(event.target.files || []);
    event.target.value = '';
    if (selected.length === 0) return;

    const supportedTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
    const accepted = selected.filter((image) => supportedTypes.has(image.type) && image.size <= 5 * 1024 * 1024);
    if (accepted.length !== selected.length) {
      setError('Use JPEG, PNG, or WebP photos up to 5 MB each.');
    } else {
      setError(null);
    }
    if (formData.images.length + accepted.length > 8) {
      setError('You can upload up to 8 property photos.');
      return;
    }
    setFormData((prev) => ({ ...prev, images: [...prev.images, ...accepted] }));
  };

  const handleRemoveImage = (index) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const toggleAmenity = (name) => {
    setFormData((prev) => {
      const exists = prev.amenities.includes(name);
      return {
        ...prev,
        amenities: exists
          ? prev.amenities.filter((a) => a !== name)
          : [...prev.amenities, name],
      };
    });
  };

  const togglePreferredTenant = (tenantType) => {
    setFormData((prev) => {
      const exists = prev.preferredTenants.includes(tenantType);
      return {
        ...prev,
        preferredTenants: exists
          ? prev.preferredTenants.filter((t) => t !== tenantType)
          : [...prev.preferredTenants, tenantType],
      };
    });
  };

  const handlePublish = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await api.createProperty({
        title: formData.title,
        description: formData.description,
        category: formData.category,
        monthlyRentRupees: Number(formData.monthlyRentRupees),
        securityDepositRupees: Number(formData.securityDepositRupees),
        maintenanceRupees: Number(formData.maintenanceRupees || 0),
        furnishing: formData.furnishing,
        bedrooms: Number(formData.bedrooms),
        bathrooms: Number(formData.bathrooms),
        balconies: Number(formData.balconies),
        carpetAreaSqft: Number(formData.carpetAreaSqft),
        floorNumber: Number(formData.floorNumber),
        totalFloors: Number(formData.totalFloors),
        preferredTenants: formData.preferredTenants,
        availableFrom: formData.availableFrom,
        location: formData.location,
        amenities: formData.amenities,
      }, formData.images);

      if (res.success && res.data) {
        alert(t('landlord.alertPropertyPublished'));
        navigate(`/properties/${res.data.id}`);
      }
    } catch (err) {
      setError(err.message || t('landlord.errPublishFailed'));
    } finally {
      setSubmitting(false);
    }
  };

  const availableCities =
    findRegionByName(formData.location.state)?.cities || [];

  return (
    <div className="relative min-h-screen">
      <ArtBackground variant="landlord" />
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="badge-verified text-[11px]">{t('landlord.workspaceBadge')}</span>
          <span className="text-xs text-brass-text font-semibold">{t('landlord.wizardBadge')}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold font-serif text-walnut">
          {t('landlord.wizardTitle')}
        </h1>
        <p className="text-xs sm:text-sm text-muted mt-1">
          {t('landlord.wizardDesc')}
        </p>
      </div>

      {/* Stepper Progress Bar */}
      <div className="bg-white p-4 rounded-heritage-lg border border-sand shadow-subtle">
        <div className="flex items-center justify-between text-xs font-bold text-muted mb-2">
          <span>{t('landlord.stepProgress', { current: currentStep, total: STEP_KEYS.length, label: t(STEP_KEYS[currentStep - 1]) })}</span>
          <span className="text-brass-text font-semibold">{t('landlord.completedPercent', { percent: Math.round((currentStep / STEP_KEYS.length) * 100) })}</span>
        </div>
        <div className="w-full bg-ivory h-2 rounded-full overflow-hidden border border-sand">
          <div
            className="bg-forest h-full transition-all duration-300"
            style={{ width: `${(currentStep / STEP_KEYS.length) * 100}%` }}
          />
        </div>
      </div>

      {error && (
        <div className="p-4 bg-terracotta/10 text-terracotta rounded-heritage text-xs flex items-center gap-2 border border-terracotta/30">
          <ShieldAlert className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Step Wizard Container */}
      <div className="bg-white p-6 sm:p-8 rounded-heritage-xl border border-sand shadow-card min-h-[400px] flex flex-col justify-between">
        <div>
          {/* STEP 1: CATEGORY */}
          {currentStep === 1 && (
            <div className="space-y-4 animate-fade-in">
              <h2 className="text-lg font-bold text-walnut font-serif">{t('landlord.step1Heading')}</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  'APARTMENT',
                  'INDEPENDENT_HOUSE',
                  'FLAT',
                  'PG',
                  'ROOM',
                  'SHARED_ACCOMMODATION',
                  'STUDIO',
                  'COMMERCIAL',
                ].map((catId) => (
                  <button
                    key={catId}
                    type="button"
                    onClick={() => updateFormData({ category: catId })}
                    className={`p-4 rounded-heritage border text-xs font-bold text-center transition-all min-h-[44px] ${
                      formData.category === catId
                        ? 'border-forest bg-forest/10 text-forest shadow-subtle'
                        : 'border-sand text-graphite hover:bg-ivory'
                    }`}
                  >
                    {translateCategory(catId, lang)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 2: DETAILS */}
          {currentStep === 2 && (
            <div className="space-y-4 animate-fade-in">
              <h2 className="text-lg font-bold text-walnut font-serif">{t('landlord.step2Heading')}</h2>
              <div>
                <label className="block text-xs font-semibold text-graphite mb-1">{t('landlord.listingTitleLabel')}</label>
                <input
                  type="text"
                  required
                  placeholder={t('landlord.listingTitlePlaceholder')}
                  value={formData.title}
                  onChange={(e) => updateFormData({ title: e.target.value })}
                  className="input-heritage text-sm font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-graphite mb-1">{t('landlord.detailedDescLabel')}</label>
                <textarea
                  rows="4"
                  required
                  placeholder={t('landlord.detailedDescPlaceholder')}
                  value={formData.description}
                  onChange={(e) => updateFormData({ description: e.target.value })}
                  className="input-heritage text-xs py-2"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-graphite mb-1">{t('landlord.bedroomsBhkLabel')}</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={formData.bedrooms}
                    onChange={(e) => updateFormData({ bedrooms: e.target.value })}
                    className="input-heritage text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-graphite mb-1">{t('landlord.bathroomsLabel')}</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={formData.bathrooms}
                    onChange={(e) => updateFormData({ bathrooms: e.target.value })}
                    className="input-heritage text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-graphite mb-1">{t('landlord.balconiesLabel')}</label>
                  <input
                    type="number"
                    min="0"
                    max="6"
                    value={formData.balconies}
                    onChange={(e) => updateFormData({ balconies: e.target.value })}
                    className="input-heritage text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-graphite mb-1">{t('landlord.superAreaLabel')}</label>
                  <input
                    type="number"
                    min="100"
                    value={formData.carpetAreaSqft}
                    onChange={(e) => updateFormData({ carpetAreaSqft: e.target.value })}
                    className="input-heritage text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: PRICING */}
          {currentStep === 3 && (
            <div className="space-y-4 animate-fade-in">
              <h2 className="text-lg font-bold text-walnut font-serif">{t('landlord.step3Heading')}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-graphite mb-1">{t('landlord.monthlyRentReqLabel')}</label>
                  <input
                    type="number"
                    min="1000"
                    step="500"
                    required
                    value={formData.monthlyRentRupees}
                    onChange={(e) => updateFormData({ monthlyRentRupees: e.target.value })}
                    className="input-heritage text-base font-bold text-forest"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-graphite mb-1">{t('landlord.securityDepositReqLabel')}</label>
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    required
                    value={formData.securityDepositRupees}
                    onChange={(e) => updateFormData({ securityDepositRupees: e.target.value })}
                    className="input-heritage text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-graphite mb-1">{t('landlord.monthlyMaintenanceLabel')}</label>
                  <input
                    type="number"
                    min="0"
                    step="100"
                    value={formData.maintenanceRupees}
                    onChange={(e) => updateFormData({ maintenanceRupees: e.target.value })}
                    className="input-heritage text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: AMENITIES & FURNISHING */}
          {currentStep === 4 && (
            <div className="space-y-4 animate-fade-in">
              <h2 className="text-lg font-bold text-walnut font-serif">{t('landlord.step4Heading')}</h2>
              <div>
                <label className="block text-xs font-semibold text-graphite mb-1">{t('landlord.furnishingStatusLabel')}</label>
                <select
                  value={formData.furnishing}
                  onChange={(e) => updateFormData({ furnishing: e.target.value })}
                  className="input-heritage text-sm"
                >
                  <option value="UNFURNISHED">{translateFurnishing('UNFURNISHED', lang)}</option>
                  <option value="SEMI_FURNISHED">{translateFurnishing('SEMI_FURNISHED', lang)}</option>
                  <option value="FULLY_FURNISHED">{translateFurnishing('FULLY_FURNISHED', lang)}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-graphite mb-2">{t('landlord.availableAmenitiesLabel')}</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {[
                    'Power Backup',
                    '24x7 Security',
                    'Covered Car Parking',
                    'Elevator / Lift',
                    'Piped Gas (PNG)',
                    'Air Conditioning',
                    'Swimming Pool',
                    'Gymnasium',
                    'Terrace Garden',
                    'EV Charging Station',
                    'WiFi Fiber Pre-installed',
                    'CCTV Surveillance',
                  ].map((amenity) => (
                    <button
                      key={amenity}
                      type="button"
                      onClick={() => toggleAmenity(amenity)}
                      className={`p-2.5 rounded-heritage border text-xs text-left font-medium transition-all min-h-[44px] ${
                        formData.amenities.includes(amenity)
                          ? 'border-forest bg-forest/10 text-forest font-bold'
                          : 'border-sand text-graphite hover:bg-ivory'
                      }`}
                    >
                      {formData.amenities.includes(amenity) ? '✓ ' : '+ '}
                      {translateAmenity(amenity, lang)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: PHOTOGRAPHS */}
          {currentStep === 5 && (
            <div className="space-y-4 animate-fade-in">
              <h2 className="text-lg font-bold text-walnut font-serif">{t('landlord.step5Heading')}</h2>
              <p className="text-xs text-muted">
                {t('landlord.step5Desc')}
              </p>

              <div className="flex flex-col gap-2">
                <label className="btn-primary text-xs px-4 self-start cursor-pointer">
                  <Plus className="w-4 h-4" />
                  <span>{t('landlord.addPhotoBtn')}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    onChange={handleImagesSelected}
                    className="sr-only"
                    aria-label={t('landlord.addPhotoBtn')}
                  />
                </label>
                <p className="text-[11px] text-muted">JPEG, PNG or WebP; up to 8 photos, 5 MB each.</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                {imagePreviewUrls.map((url, idx) => (
                  <div key={idx} className="relative aspect-[16/10] rounded-heritage overflow-hidden border border-sand group bg-ivory">
                    <img src={url} alt={formData.images[idx]?.name || `Property photo ${idx + 1}`} className="w-full h-full object-cover" />
                    {idx === 0 && (
                      <span className="absolute top-2 left-2 bg-deepGreen text-brass text-[10px] font-bold px-2 py-0.5 rounded shadow">
                        {t('landlord.coverPhotoBadge')}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      className="absolute top-2 right-2 p-1.5 bg-terracotta text-white rounded-full opacity-80 hover:opacity-100 shadow transition-opacity"
                      aria-label={t('landlord.removePhotoAria')}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 6: ADDRESS & MAP PIN */}
          {currentStep === 6 && (
            <div className="space-y-4 animate-fade-in">
              <h2 className="text-lg font-bold text-graphite font-serif">{t('landlord.step6Heading')}</h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-graphite mb-1">{t('landlord.stateUtReqLabel')}</label>
                  <select
                    value={formData.location.state}
                    onChange={(e) => updateLocation({ state: e.target.value, city: '' })}
                    className="input-heritage text-xs"
                  >
                    {ALL_INDIA_REGIONS.map((r) => (
                      <option key={r.code} value={r.name}>{translateStateName(r.name, lang)}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-graphite mb-1">{t('landlord.cityReqLabel')}</label>
                  <select
                    value={formData.location.city}
                    onChange={(e) => updateLocation({ city: e.target.value })}
                    className="input-heritage text-xs"
                  >
                    <option value="">{t('landlord.selectCityOption')}</option>
                    {availableCities.map((c) => (
                      <option key={c.name} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-graphite mb-1">{t('landlord.localityReqLabel')}</label>
                  <input
                    type="text"
                    required
                    placeholder="Hauz Khas"
                    value={formData.location.locality}
                    onChange={(e) => updateLocation({ locality: e.target.value })}
                    className="input-heritage text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-graphite mb-1">{t('landlord.exactAddressReqLabel')}</label>
                  <input
                    type="text"
                    required
                    placeholder="E-42, Hauz Khas Enclave"
                    value={formData.location.exactAddress}
                    onChange={(e) => updateLocation({ exactAddress: e.target.value })}
                    className="input-heritage text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-graphite mb-1">{t('landlord.pinCodeReqLabel')}</label>
                  <input
                    type="text"
                    required
                    placeholder="110016"
                    value={formData.location.postalCode}
                    onChange={(e) => updateLocation({ postalCode: e.target.value })}
                    className="input-heritage text-xs"
                  />
                </div>
              </div>

              {/* Pin Drop Map */}
              <div className="pt-2">
                <label className="block text-xs font-semibold text-graphite mb-1.5">
                  {t('landlord.mapPinLabel')}
                </label>
                <div className="h-64 w-full border border-sand rounded-heritage-lg overflow-hidden">
                  <PropertyMap
                    center={[formData.location.latitude, formData.location.longitude]}
                    zoom={13}
                    selectable={true}
                    onLocationSelect={(lat, lng) => updateLocation({ latitude: lat, longitude: lng })}
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 7: PREFERENCES */}
          {currentStep === 7 && (
            <div className="space-y-4 animate-fade-in">
              <h2 className="text-lg font-bold text-walnut font-serif">{t('landlord.step7Heading')}</h2>
              <div>
                <label className="block text-xs font-semibold text-graphite mb-1">{t('landlord.availableFromReqLabel')}</label>
                <input
                  type="date"
                  required
                  value={formData.availableFrom}
                  onChange={(e) => updateFormData({ availableFrom: e.target.value })}
                  className="input-heritage text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-graphite mb-2">{t('landlord.preferredTenantsLabel')}</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {[
                    'Family',
                    'Working Professionals',
                    'Corporate Executives',
                    'Students',
                    'Bachelors',
                    'Company Lease',
                  ].map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => togglePreferredTenant(type)}
                      className={`p-2.5 rounded-heritage border text-xs text-left font-medium transition-all min-h-[44px] ${
                        formData.preferredTenants.includes(type)
                          ? 'border-forest bg-forest/10 text-forest font-bold'
                          : 'border-sand text-graphite hover:bg-ivory'
                      }`}
                    >
                      {formData.preferredTenants.includes(type) ? '✓ ' : '+ '}
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 8: REVIEW & PUBLISH */}
          {currentStep === 8 && (
            <div className="space-y-4 animate-fade-in">
              <h2 className="text-lg font-bold text-walnut font-serif">{t('landlord.step8Heading')}</h2>
              <div className="p-4 bg-ivory rounded-heritage border border-sand space-y-3 text-xs">
                <div>
                  <span className="text-muted">{t('landlord.reviewTitleLabel')}</span>
                  <p className="font-bold text-forest text-sm">{formData.title}</p>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div>
                    <span className="text-muted block">{t('search.categoryLabel')}</span>
                    <strong className="text-graphite">{translateCategory(formData.category, lang)}</strong>
                  </div>
                  <div>
                    <span className="text-muted block">{t('property.monthlyRent')}</span>
                    <strong className="text-forest text-sm">₹{Number(formData.monthlyRentRupees).toLocaleString('en-IN')}</strong>
                  </div>
                  <div>
                    <span className="text-muted block">{t('property.deposit')}</span>
                    <strong className="text-graphite">₹{Number(formData.securityDepositRupees).toLocaleString('en-IN')}</strong>
                  </div>
                  <div>
                    <span className="text-muted block">{t('landlord.colLocation')}</span>
                    <strong className="text-graphite">{formData.location.locality}, {formData.location.city}</strong>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-forest/10 border border-forest/20 rounded-heritage text-xs text-forest">
                ✓ {t('landlord.reviewAllValidated')}
              </div>
            </div>
          )}
        </div>

        {/* Stepper Navigation Buttons */}
        <div className="pt-6 border-t border-sand flex justify-between items-center mt-6">
          <button
            type="button"
            onClick={handleBack}
            disabled={currentStep === 1}
            className="btn-secondary btn-md text-xs flex items-center gap-1.5 disabled:opacity-50"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t('landlord.previousStepBtn')}</span>
          </button>

          {currentStep < STEP_KEYS.length ? (
            <button
              type="button"
              onClick={handleNext}
              className="btn-primary btn-md text-xs flex items-center gap-1.5"
            >
              <span>{t('landlord.nextStepBtn')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handlePublish}
              className="btn-primary btn-md text-xs px-6 py-2.5 flex items-center gap-2 font-bold"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{submitting ? t('landlord.publishingBtn') : t('landlord.publishListingBtn')}</span>
            </button>
          )}
        </div>
      </div>
      </div>
    </div>
  );
}

export default CreateListingPage;
