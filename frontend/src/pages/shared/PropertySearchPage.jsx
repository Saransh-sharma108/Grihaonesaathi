import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api } from '../../services/api';
import PropertyCard from '../../components/property/PropertyCard';
import PropertyFilters from '../../components/property/PropertyFilters';
import PropertyCompareModal from '../../components/property/PropertyCompareModal';
import { DiscoveryBackground } from '../../components/architectural';
import { Building2, Search, X, Compass } from 'lucide-react';
import { translateAvailability, translateCategory, translateFurnishing, translateStateName, translateVerificationStatus } from '../../i18n/propertyTranslator';

export function PropertySearchPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const [searchParams, setSearchParams] = useSearchParams();
  const [properties, setProperties] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedForCompare, setSelectedForCompare] = useState([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);

  // Extract initial filters from URL params
  const initialFilters = {
    state: searchParams.get('state') || '',
    city: searchParams.get('city') || '',
    locality: searchParams.get('locality') || '',
    category: searchParams.get('category') || '',
    minRent: searchParams.get('minRent') || '',
    maxRent: searchParams.get('maxRent') || '',
    bedrooms: searchParams.get('bedrooms') || '',
    furnishing: searchParams.get('furnishing') || '',
    verificationStatus: searchParams.get('verificationStatus') || '',
    availabilityStatus: searchParams.get('availabilityStatus') || '',
    sortBy: searchParams.get('sortBy') || 'latest',
  };

  const [filters, setFilters] = useState(initialFilters);

  const fetchListings = async (appliedFilters) => {
    setLoading(true);
    try {
      const res = await api.searchProperties(appliedFilters);
      if (res.success && res.data) {
        setProperties(res.data);
        setPagination(res.pagination);
      }
    } catch (err) {
      console.error('Failed to load listings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings(filters);
  }, [filters]);

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([k, v]) => {
      if (v) params.append(k, v);
    });
    setSearchParams(params);
  };

  const handleRemoveChip = (key) => {
    const next = { ...filters, [key]: '' };
    handleFilterChange(next);
  };

  const handleReset = () => {
    const empty = { sortBy: 'latest' };
    setFilters(empty);
    setSearchParams({});
  };

  const activeChips = [
    filters.state && { key: 'state', label: `${t('search.stateLabel')}: ${translateStateName(filters.state, lang)}` },
    filters.city && { key: 'city', label: `${t('search.cityLabel')}: ${filters.city}` },
    filters.locality && { key: 'locality', label: `${t('search.localityLabel')}: ${filters.locality}` },
    filters.category && { key: 'category', label: `${t('search.categoryLabel')}: ${translateCategory(filters.category, lang)}` },
    filters.bedrooms && { key: 'bedrooms', label: `${filters.bedrooms} ${t('property.bhk')}` },
    filters.furnishing && { key: 'furnishing', label: translateFurnishing(filters.furnishing, lang) },
    filters.verificationStatus && { key: 'verificationStatus', label: translateVerificationStatus(filters.verificationStatus, lang) },
    filters.availabilityStatus && { key: 'availabilityStatus', label: translateAvailability(filters.availabilityStatus, lang) },
    filters.maxRent && { key: 'maxRent', label: `≤ ₹${Number(filters.maxRent).toLocaleString('en-IN')}` },
  ].filter(Boolean);

  return (
    <div className="relative min-h-screen">
      <DiscoveryBackground />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Title & Context */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-sand">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="badge-verified text-[11px]">{t('search.verifiedDiscovery')}</span>
              <span className="text-xs text-brass-text font-semibold">{t('search.regionsBanner')}</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-walnut flex items-center gap-2">
              <Search className="w-6 h-6 text-forest" />
              <span>{t('search.pageTitle')}</span>
            </h1>
            <p className="text-xs sm:text-sm text-muted mt-1">
              {t('search.pageSubtitle')}
            </p>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            {pagination && (
              <span className="text-xs font-semibold text-muted tabular-nums">
                {t('search.showingResults', { count: pagination.total })}
              </span>
            )}
            <Link to="/map" className="btn-secondary text-xs !py-2 !px-3 inline-flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-forest" />
              <span>{t('nav.mapSearch')}</span>
            </Link>
          </div>
        </div>

        {/* Filter component */}
        <PropertyFilters filters={filters} onFilterChange={handleFilterChange} onReset={handleReset} />

        {/* Applied Filter Chips */}
        {activeChips.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs font-semibold text-muted">{t('common.filters')}:</span>
            {activeChips.map((chip) => (
              <span
                key={chip.key}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-ivory text-graphite border border-sand shadow-xs"
              >
                <span>{chip.label}</span>
                <button
                  onClick={() => handleRemoveChip(chip.key)}
                  className="hover:text-terracotta ml-0.5"
                  aria-label={chip.label}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
            <button
              onClick={handleReset}
              className="text-xs font-semibold text-forest hover:underline ml-2"
            >
              {t('search.resetAll')}
            </button>
          </div>
        )}

        {/* Results Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-96 bg-white rounded-heritage-lg border border-sand p-4 animate-pulse space-y-4">
                <div className="h-48 bg-sand rounded-heritage" />
                <div className="h-4 bg-sand rounded w-3/4" />
                <div className="h-4 bg-sand rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : properties.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        ) : (
          <div className="p-16 text-center bg-white rounded-heritage-xl border border-sand space-y-3">
            <Building2 className="w-12 h-12 text-brass mx-auto" />
            <h2 className="font-serif text-lg font-bold text-walnut">{t('search.noResultsTitle')}</h2>
            <p className="text-xs text-muted max-w-sm mx-auto">
              {t('search.noResultsDesc')}
            </p>
            <button
              onClick={handleReset}
              className="btn-primary text-xs mt-4 inline-flex"
            >
              {t('search.resetAll')}
            </button>
          </div>
        )}
      </div>

      {/* Compare Modal */}
      <PropertyCompareModal
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        properties={properties.filter((p) => selectedForCompare.includes(p.id))}
      />
    </div>
  );
}

export default PropertySearchPage;
