import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { INDIA_STATES, INDIA_UNION_TERRITORIES, findRegionByName } from '../../constants/regions';
import { Filter, RotateCcw } from 'lucide-react';
import {
  translateAvailability,
  translateCategory,
  translateFurnishing,
  translateStateName,
  translateVerificationStatus,
} from '../../i18n/propertyTranslator';

const CATEGORIES = [
  'APARTMENT',
  'INDEPENDENT_HOUSE',
  'FLAT',
  'VILLA',
  'PG',
  'ROOM',
  'SHARED_ACCOMMODATION',
  'STUDIO',
  'HOSTEL',
  'COMMERCIAL',
];

const FURNISHING_LIST = ['FULLY_FURNISHED', 'SEMI_FURNISHED', 'UNFURNISHED'];
const VERIFICATION_LIST = [
  'FULLY_VERIFIED',
  'OWNER_VERIFIED',
  'PROPERTY_VERIFIED',
  'AVAILABILITY_CONFIRMED',
  'SOURCE_CONFIRMED',
  'UNVERIFIED',
];
const AVAILABILITY_LIST = [
  'OWNER_CONFIRMED',
  'PARTNER_SUPPLIED',
  'RECENTLY_SYNCHRONIZED',
  'AVAILABILITY_UNCONFIRMED',
];

export function PropertyFilters({ filters, onFilterChange, onReset }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const [selectedState, setSelectedState] = useState(filters.state || '');
  const [availableCities, setAvailableCities] = useState([]);

  useEffect(() => {
    setSelectedState(filters.state || '');
  }, [filters.state]);

  useEffect(() => {
    if (selectedState) {
      const region = findRegionByName(selectedState);
      setAvailableCities(region ? region.cities : []);
    } else {
      setAvailableCities([]);
    }
  }, [selectedState]);

  const handleStateChange = (e) => {
    const stateVal = e.target.value;
    setSelectedState(stateVal);
    onFilterChange({ ...filters, state: stateVal, city: '' });
  };

  const handleChange = (key, value) => {
    onFilterChange({ ...filters, [key]: value });
  };

  const activeFilterCount = Object.keys(filters).filter(
    (k) => filters[k] && k !== 'sortBy'
  ).length;

  return (
    <div className="bg-white p-5 rounded-heritage-xl border border-sand shadow-card mb-6">
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-sand">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-forest" />
          <h2 className="font-serif font-bold text-base text-walnut">{t('search.filterResidences')}</h2>
          {activeFilterCount > 0 && (
            <span className="badge-forest text-[11px] py-0.5 px-2">
              {activeFilterCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-forest bg-ivory px-3 py-1.5 rounded-heritage border border-sand hover:border-forest/40 transition-all select-none">
            <input
              type="checkbox"
              checked={filters.verifiedOnly === 'true' || filters.verifiedOnly === true}
              onChange={(e) => handleChange('verifiedOnly', e.target.checked ? 'true' : '')}
              className="accent-forest w-3.5 h-3.5 rounded cursor-pointer"
            />
            <span>{t('search.verifiedAuthenticOnly')}</span>
          </label>
          <button
            onClick={onReset}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-forest transition-colors p-2 min-h-[44px] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-brass" />
            {t('search.resetAll')}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
        {/* State / UT */}
        <div>
          <label className="block text-xs font-semibold text-walnut mb-1">{t('search.stateLabel')}</label>
          <select
            value={filters.state || ''}
            onChange={handleStateChange}
            className="input-heritage text-xs py-2 cursor-pointer"
          >
            <option value="">{t('regions.allApproved')}</option>
            <optgroup label={t('regions.utsLabel')}>
              {INDIA_UNION_TERRITORIES.map((r) => (
                <option key={r.code} value={r.name}>
                  {translateStateName(r.name, lang)}
                </option>
              ))}
            </optgroup>
            <optgroup label={t('regions.statesLabel')}>
              {INDIA_STATES.map((r) => (
                <option key={r.code} value={r.name}>
                  {translateStateName(r.name, lang)}
                </option>
              ))}
            </optgroup>
          </select>
        </div>

        {/* City */}
        <div>
          <label className="block text-xs font-semibold text-walnut mb-1">{t('search.cityLabel')}</label>
          <select
            value={filters.city || ''}
            onChange={(e) => handleChange('city', e.target.value)}
            disabled={!selectedState}
            className="input-heritage text-xs py-2 disabled:bg-ivory disabled:opacity-60 cursor-pointer"
          >
            <option value="">{t('search.allCities')}</option>
            {availableCities.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Locality / District */}
        <div>
          <label className="block text-xs font-semibold text-walnut mb-1">{t('search.localityLabel')}</label>
          <input
            type="text"
            value={filters.locality || ''}
            onChange={(e) => handleChange('locality', e.target.value)}
            placeholder={t('search.localityPlaceholder')}
            className="input-heritage text-xs py-2"
          />
        </div>

        {/* Category */}
        <div>
          <label className="block text-xs font-semibold text-walnut mb-1">{t('search.categoryLabel')}</label>
          <select
            value={filters.category || ''}
            onChange={(e) => handleChange('category', e.target.value)}
            className="input-heritage text-xs py-2 cursor-pointer"
          >
            <option value="">{t('search.allCategories')}</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {translateCategory(cat, lang)}
              </option>
            ))}
          </select>
        </div>

        {/* Bedrooms */}
        <div>
          <label className="block text-xs font-semibold text-walnut mb-1">{t('search.bedroomsLabel')}</label>
          <select
            value={filters.bedrooms || ''}
            onChange={(e) => handleChange('bedrooms', e.target.value)}
            className="input-heritage text-xs py-2 cursor-pointer"
          >
            <option value="">{t('search.anyBhk')}</option>
            <option value="1">1 {t('property.bhk')}</option>
            <option value="2">2 {t('property.bhk')}</option>
            <option value="3">3 {t('property.bhk')}</option>
            <option value="4">4+ {t('property.bhk')}</option>
          </select>
        </div>

        {/* Max Rent */}
        <div>
          <label className="block text-xs font-semibold text-walnut mb-1">{t('search.maxRentLabel')}</label>
          <select
            value={filters.maxRent || ''}
            onChange={(e) => handleChange('maxRent', e.target.value)}
            className="input-heritage text-xs py-2 cursor-pointer"
          >
            <option value="">{t('search.anyBudget')}</option>
            <option value="10000">≤ ₹10,000</option>
            <option value="20000">≤ ₹20,000</option>
            <option value="35000">≤ ₹35,000</option>
            <option value="50000">≤ ₹50,000</option>
            <option value="100000">≤ ₹1,00,000</option>
          </select>
        </div>

        {/* Furnishing */}
        <div>
          <label className="block text-xs font-semibold text-walnut mb-1">{t('search.furnishingLabel')}</label>
          <select
            value={filters.furnishing || ''}
            onChange={(e) => handleChange('furnishing', e.target.value)}
            className="input-heritage text-xs py-2 cursor-pointer"
          >
            <option value="">{t('search.anyFurnishing')}</option>
            {FURNISHING_LIST.map((f) => (
              <option key={f} value={f}>
                {translateFurnishing(f, lang)}
              </option>
            ))}
          </select>
        </div>

        {/* Verification Status */}
        <div>
          <label className="block text-xs font-semibold text-walnut mb-1">{t('search.verificationLabel')}</label>
          <select
            value={filters.verificationStatus || ''}
            onChange={(e) => handleChange('verificationStatus', e.target.value)}
            className="input-heritage text-xs py-2 cursor-pointer"
          >
            <option value="">{t('search.allLevels')}</option>
            {VERIFICATION_LIST.map((v) => (
              <option key={v} value={v}>
                {translateVerificationStatus(v, lang)}
              </option>
            ))}
          </select>
        </div>

        {/* Availability Status */}
        <div>
          <label className="block text-xs font-semibold text-walnut mb-1">{t('search.availabilityLabel')}</label>
          <select
            value={filters.availabilityStatus || ''}
            onChange={(e) => handleChange('availabilityStatus', e.target.value)}
            className="input-heritage text-xs py-2 cursor-pointer"
          >
            <option value="">{t('search.anyAvailability')}</option>
            {AVAILABILITY_LIST.map((a) => (
              <option key={a} value={a}>
                {translateAvailability(a, lang)}
              </option>
            ))}
          </select>
        </div>

        {/* Sort By */}
        <div>
          <label className="block text-xs font-semibold text-walnut mb-1">{t('search.sortByLabel')}</label>
          <select
            value={filters.sortBy || 'latest'}
            onChange={(e) => handleChange('sortBy', e.target.value)}
            className="input-heritage text-xs py-2 cursor-pointer"
          >
            <option value="latest">{t('search.sortLatest')}</option>
            <option value="rent_asc">{t('search.sortRentAsc')}</option>
            <option value="rent_desc">{t('search.sortRentDesc')}</option>
            <option value="verified">{t('search.sortVerified')}</option>
          </select>
        </div>
      </div>
    </div>
  );
}

export default PropertyFilters;
