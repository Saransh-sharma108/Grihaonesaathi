import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api } from '../../services/api';
import PropertyMap, { REGION_PRESETS, getRentRupees } from '../../components/maps/PropertyMap';
import PropertyCard from '../../components/property/PropertyCard';
import PropertyFilters from '../../components/property/PropertyFilters';
import { formatINR } from '../../constants/theme';
import { LAUNCH_REGIONS, ALL_INDIA_REGIONS } from '../../constants/regions';
import { buildLocalizedPropertyHeadline, translateCategory, translateStateName } from '../../i18n/propertyTranslator';
import {
  Map,
  List,
  Compass,
  ArrowRight,
  X,
  Building2,
  Sparkles,
  MapPin,
  Search,
  CheckCircle2,
  LocateFixed
} from 'lucide-react';

export function MapSearchPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const [searchParams, setSearchParams] = useSearchParams();
  const [properties, setProperties] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('split'); // 'split' | 'map' | 'list'
  const listContainerRef = useRef(null);

  const initialFilters = {
    state: searchParams.get('state') || '',
    city: searchParams.get('city') || '',
    locality: searchParams.get('locality') || '',
    category: searchParams.get('category') || '',
    minRent: searchParams.get('minRent') || '',
    maxRent: searchParams.get('maxRent') || '',
    bedrooms: searchParams.get('bedrooms') || '',
    furnishing: searchParams.get('furnishing') || '',
    sortBy: 'latest',
  };

  const [filters, setFilters] = useState(initialFilters);

  const fetchProperties = async (appliedFilters) => {
    setLoading(true);
    try {
      const res = await api.searchProperties({ ...appliedFilters, limit: 60 });
      if (res.success && res.data) {
        setProperties(res.data);
        if (res.data.length > 0 && !selectedProperty) {
          setSelectedProperty(res.data[0]);
        }
      } else {
        setProperties([]);
      }
    } catch (err) {
      console.error('Failed to load map listings:', err);
      setProperties([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties(filters);
  }, [filters]);

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  const handleReset = () => {
    setFilters({ sortBy: 'latest', state: '', city: '' });
  };

  const handleMarkerSelect = (prop) => {
    setSelectedProperty(prop);
    // Smoothly scroll to the corresponding card in the list
    if (viewMode === 'split' && listContainerRef.current) {
      const cardEl = document.getElementById(`property-card-${prop.id}`);
      if (cardEl) {
        cardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  };

  const handleCardClick = (prop) => {
    setSelectedProperty(prop);
  };

  const handleRegionPillSelect = (stateName) => {
    if (stateName === '') {
      setFilters((prev) => ({ ...prev, state: '', city: '' }));
    } else {
      setFilters((prev) => ({ ...prev, state: stateName, city: '' }));
    }
  };

  return (
    <div className="relative min-h-screen bg-ivory text-graphite pb-16">
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-4">
        
        {/* Top Control Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-sand">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="badge-verified text-[11px] font-bold">
                <Sparkles className="w-3 h-3 text-brass" />
                {t('map.badge')}
              </span>
              <span className="text-xs text-brass-text font-semibold hidden sm:inline">
                {t('map.subBadge')}
              </span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-walnut flex items-center gap-2">
              <Compass className="w-6 h-6 text-forest" />
              <span>{t('map.title')}</span>
            </h1>
            <p className="text-xs sm:text-sm text-muted mt-0.5">
              {t('map.subtitle')}
            </p>
          </div>

          {/* View Mode Toggle Controls */}
          <div className="flex items-center gap-2 self-start md:self-auto">
            <div className="inline-flex p-1 bg-white border border-sand rounded-heritage shadow-subtle">
              <button
                type="button"
                onClick={() => setViewMode('map')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold min-h-[36px] transition-colors cursor-pointer ${
                  viewMode === 'map' ? 'bg-forest text-white' : 'text-graphite hover:bg-ivory'
                }`}
              >
                <Map className="w-3.5 h-3.5" />
                <span>{t('map.mapOnly')}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('split')}
                className={`hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold min-h-[36px] transition-colors cursor-pointer ${
                  viewMode === 'split' ? 'bg-forest text-white' : 'text-graphite hover:bg-ivory'
                }`}
              >
                <Map className="w-3.5 h-3.5" />
                <span>{t('map.splitView')}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold min-h-[36px] transition-colors cursor-pointer ${
                  viewMode === 'list' ? 'bg-forest text-white' : 'text-graphite hover:bg-ivory'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>{t('map.listOnly')}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Pan-India Regional Quick Jump Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          <span className="text-xs font-bold text-brass-text uppercase tracking-wider shrink-0 mr-1 hidden sm:inline">
            {t('map.regionsPrefix')}
          </span>
          <button
            type="button"
            onClick={() => handleRegionPillSelect('')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
              filters.state === ''
                ? 'bg-forest text-white border-forest shadow-xs'
                : 'bg-white text-graphite border-sand hover:border-forest/40 hover:bg-ivory'
            }`}
          >
            {t('map.allRegions')}
          </button>
          {LAUNCH_REGIONS.map((r) => {
            const isSelected = filters.state === r.name;
            return (
              <button
                key={r.code}
                type="button"
                onClick={() => handleRegionPillSelect(r.name)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                  isSelected
                    ? 'bg-forest text-white border-forest shadow-xs'
                    : 'bg-white text-graphite border-sand hover:border-forest/40 hover:bg-ivory'
                }`}
              >
                {translateStateName(r.name, lang)}
              </button>
            );
          })}
        </div>

        {/* Filter Controls Component */}
        <PropertyFilters filters={filters} onFilterChange={handleFilterChange} onReset={handleReset} />

        {/* Map & Grid Container */}
        <div className={`grid gap-6 ${viewMode === 'split' ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1'}`}>
          
          {/* Map View Column */}
          {(viewMode === 'split' || viewMode === 'map') && (
            <div
              className={`relative ${
                viewMode === 'split' ? 'lg:col-span-7 h-[680px]' : 'h-[750px]'
              } sticky top-24 rounded-heritage-xl overflow-hidden`}
            >
              <PropertyMap
                properties={properties}
                approximateCircle={true}
                selectedPropertyId={selectedProperty?.id}
                selectedState={filters.state}
                onPropertySelect={handleMarkerSelect}
                showRegionBar={true}
                showStyleSwitcher={true}
                className="h-full"
              />

              {/* Bottom Floating Preview Card on Map (When a marker is selected) */}
              {selectedProperty && (
                <div className="absolute bottom-6 left-4 right-4 sm:left-6 sm:right-6 z-30 bg-white p-3.5 sm:p-4 rounded-heritage-xl border border-brass/40 shadow-elevated flex items-center justify-between gap-3 animate-fade-in pointer-events-auto">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={
                        selectedProperty.coverImage ||
                        selectedProperty.primaryImage ||
                        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=200&q=80'
                      }
                      alt={selectedProperty.title}
                      className="w-14 h-14 sm:w-16 sm:h-16 rounded-heritage object-cover shrink-0 bg-sand"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold text-brass-text uppercase">
                          {translateCategory(selectedProperty.category, lang)}
                        </span>
                        {selectedProperty.isVerified && (
                          <span className="inline-flex items-center text-[9px] font-bold text-forest bg-forest/10 px-1.5 py-0.2 rounded-full">
                            {t('verification.OWNER_VERIFIED')}
                          </span>
                        )}
                      </div>
                      <h4 className="font-serif font-bold text-xs sm:text-sm text-walnut truncate">
                        {buildLocalizedPropertyHeadline(selectedProperty, lang)}
                      </h4>
                      <p className="text-xs font-bold text-forest tabular-nums mt-0.5">
                        {formatINR(getRentRupees(selectedProperty))}
                        <span className="text-[10px] font-normal text-muted"> {t('property.perMonth')}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      to={`/properties/${selectedProperty.id}`}
                      className="btn-primary text-xs !py-2 !px-3 inline-flex items-center gap-1 shadow-subtle"
                    >
                      <span>{t('map.inspectFull')}</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setSelectedProperty(null)}
                      className="p-1.5 text-muted hover:text-walnut rounded-heritage transition-colors cursor-pointer"
                      aria-label="Close preview"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Listings List Column */}
          {(viewMode === 'split' || viewMode === 'list') && (
            <div
              ref={listContainerRef}
              className={`${viewMode === 'split' ? 'lg:col-span-5 h-[680px] overflow-y-auto pr-1' : ''} space-y-4`}
            >
              <div className="flex items-center justify-between text-xs font-semibold text-muted px-1">
                <span>
                  {t('map.propertiesOnMap', { count: properties.length })}
                </span>
                {filters.state && (
                  <span className="text-forest font-bold flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-forest" />
                    {translateStateName(filters.state, lang)}
                  </span>
                )}
              </div>

              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((n) => (
                    <div
                      key={n}
                      className="h-64 bg-white rounded-heritage-lg border border-sand animate-pulse p-4 space-y-3"
                    >
                      <div className="h-36 bg-sand rounded-heritage" />
                      <div className="h-4 bg-sand rounded w-3/4" />
                      <div className="h-4 bg-sand rounded w-1/2" />
                    </div>
                  ))}
                </div>
              ) : properties.length > 0 ? (
                <div className="grid grid-cols-1 gap-4">
                  {properties.map((p) => {
                    const isSelected = selectedProperty?.id === p.id;
                    return (
                      <div
                        id={`property-card-${p.id}`}
                        key={p.id}
                        onClick={() => handleCardClick(p)}
                        onMouseEnter={() => setSelectedProperty(p)}
                        className={`transition-all rounded-heritage-lg cursor-pointer ${
                          isSelected ? 'ring-2 ring-forest shadow-card' : ''
                        }`}
                      >
                        <PropertyCard property={p} />
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-8 text-center bg-white rounded-heritage-lg border border-sand space-y-2">
                  <Building2 className="w-10 h-10 text-brass mx-auto mb-2 opacity-70" />
                  <p className="font-serif text-base font-semibold text-walnut">{t('search.noResultsTitle')}</p>
                  <p className="text-xs text-muted max-w-xs mx-auto">
                    {t('search.noResultsDesc')}
                  </p>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="btn-secondary text-xs mt-2"
                  >
                    {t('search.resetAll')}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default MapSearchPage;
