import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import PropertyMap from '../../components/maps/PropertyMap';
import PropertyCard from '../../components/property/PropertyCard';
import PropertyFilters from '../../components/property/PropertyFilters';
import { Map, List, Building2, Compass, ArrowRight, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatINR } from '../../constants/theme';

export function MapSearchPage() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({});
  const [viewMode, setViewMode] = useState('split'); // 'split', 'map', 'list'
  const [selectedProperty, setSelectedProperty] = useState(null);

  const loadProperties = async (searchFilters = {}) => {
    setLoading(true);
    try {
      const res = await api.searchProperties({ ...searchFilters, limit: 30 });
      if (res.success && res.data) {
        setProperties(res.data);
      }
    } catch (err) {
      console.error('Failed to load map listings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProperties(filters);
  }, []);

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    loadProperties(newFilters);
  };

  const handleReset = () => {
    setFilters({});
    loadProperties({});
  };

  const handleMarkerSelect = (property) => {
    setSelectedProperty(property);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Title & View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-softstone">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="badge-burgundy text-[11px]">Interactive Maps</span>
            <span className="text-xs text-brass-text font-semibold">Synchronized Exploration</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-walnut flex items-center gap-2">
            <Compass className="w-6 h-6 text-burgundy" />
            <span>Interactive Map Discovery</span>
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-muted mt-1">
            Explore verified rental properties across Delhi, Haryana, Punjab, HP, and J&K
          </p>
        </div>

        {/* View Mode Toggle (Mobile / Tablet / Desktop) */}
        <div className="inline-flex p-1 bg-white border border-softstone rounded-heritage self-start sm:self-auto shadow-subtle">
          <button
            onClick={() => setViewMode('map')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold min-h-[40px] transition-colors ${
              viewMode === 'map' ? 'bg-burgundy text-white' : 'text-charcoal hover:bg-ivory'
            }`}
          >
            <Map className="w-3.5 h-3.5" />
            <span>Map Only</span>
          </button>
          <button
            onClick={() => setViewMode('split')}
            className={`hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold min-h-[40px] transition-colors ${
              viewMode === 'split' ? 'bg-burgundy text-white' : 'text-charcoal hover:bg-ivory'
            }`}
          >
            <Map className="w-3.5 h-3.5" />
            <span>Split View</span>
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold min-h-[40px] transition-colors ${
              viewMode === 'list' ? 'bg-burgundy text-white' : 'text-charcoal hover:bg-ivory'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>List Only</span>
          </button>
        </div>
      </div>

      {/* Filter Component */}
      <PropertyFilters filters={filters} onFilterChange={handleFilterChange} onReset={handleReset} />

      {/* Map & Grid Container */}
      <div className={`grid gap-6 ${viewMode === 'split' ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1'}`}>
        {/* Map View */}
        {(viewMode === 'split' || viewMode === 'map') && (
          <div className={`relative ${viewMode === 'split' ? 'lg:col-span-7 h-[650px]' : 'h-[750px]'} sticky top-24`}>
            <PropertyMap
              properties={properties}
              zoom={11}
              approximateCircle={true}
              selectedPropertyId={selectedProperty?.id}
              onPropertySelect={handleMarkerSelect}
            />

            {/* Bottom Floating Preview Card on Map */}
            {selectedProperty && (
              <div className="absolute bottom-6 left-6 right-6 z-30 bg-white p-4 rounded-heritage-lg border border-brass/50 shadow-elevated flex items-center justify-between gap-4 animate-fade-in">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={selectedProperty.coverImage || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=200&q=80'}
                    alt={selectedProperty.title}
                    className="w-16 h-16 rounded-heritage object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold text-brass-text uppercase">
                      {selectedProperty.category}
                    </span>
                    <h4 className="font-serif font-bold text-sm text-walnut truncate">
                      {selectedProperty.title}
                    </h4>
                    <p className="text-xs font-bold text-burgundy tabular-nums mt-0.5">
                      {formatINR(selectedProperty.monthlyRentRupees)} / mo
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    to={`/properties/${selectedProperty.id}`}
                    className="btn-primary text-xs !py-2 !px-3 inline-flex items-center gap-1"
                  >
                    <span>Details</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                  <button
                    onClick={() => setSelectedProperty(null)}
                    className="p-1.5 text-charcoal-muted hover:text-charcoal rounded-heritage"
                    aria-label="Close preview"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Listings List */}
        {(viewMode === 'split' || viewMode === 'list') && (
          <div className={`${viewMode === 'split' ? 'lg:col-span-5 h-[650px] overflow-y-auto pr-1' : ''}`}>
            <div className="mb-3 text-xs font-semibold text-charcoal-muted flex justify-between">
              <span>Showing {properties.length} Verified Properties</span>
              {filters.state && <span className="text-olive font-bold">Region: {filters.state}</span>}
            </div>

            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-64 bg-white rounded-heritage-lg border border-softstone animate-pulse" />
                ))}
              </div>
            ) : properties.length > 0 ? (
              <div className="grid grid-cols-1 gap-5">
                {properties.map((p) => (
                  <div
                    key={p.id}
                    onMouseEnter={() => setSelectedProperty(p)}
                    className={`transition-all rounded-heritage-lg ${selectedProperty?.id === p.id ? 'ring-2 ring-brass' : ''}`}
                  >
                    <PropertyCard property={p} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center bg-white rounded-heritage-lg border border-softstone">
                <Building2 className="w-10 h-10 text-brass mx-auto mb-2" />
                <p className="font-serif text-sm font-semibold text-walnut">No properties found</p>
                <p className="text-xs text-charcoal-muted mt-1">Try resetting or broadening your filters.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default MapSearchPage;
