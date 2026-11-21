import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import PropertyMap from '../../components/maps/PropertyMap';
import PropertyCard from '../../components/property/PropertyCard';
import PropertyFilters from '../../components/property/PropertyFilters';
import { Map, List, Building2 } from 'lucide-react';

export function MapSearchPage() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({});
  const [viewMode, setViewMode] = useState('split'); // 'split', 'map', 'list'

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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Title & View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-forest">
            Interactive Map Discovery
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-muted mt-1">
            Discover verified rental properties across Delhi, Haryana, Punjab, HP, and J&K
          </p>
        </div>

        {/* View Mode Toggle (Mobile / Tablet) */}
        <div className="inline-flex p-1 bg-white border border-softgrey-border rounded-heritage self-start sm:self-auto shadow-subtle">
          <button
            onClick={() => setViewMode('map')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold min-h-[44px] ${
              viewMode === 'map' ? 'bg-forest text-gold' : 'text-charcoal hover:bg-ivory'
            }`}
          >
            <Map className="w-4 h-4" />
            <span>Map Only</span>
          </button>
          <button
            onClick={() => setViewMode('split')}
            className={`hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold min-h-[44px] ${
              viewMode === 'split' ? 'bg-forest text-gold' : 'text-charcoal hover:bg-ivory'
            }`}
          >
            <Map className="w-4 h-4" />
            <span>Split View</span>
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold min-h-[44px] ${
              viewMode === 'list' ? 'bg-forest text-gold' : 'text-charcoal hover:bg-ivory'
            }`}
          >
            <List className="w-4 h-4" />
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
          <div className={`${viewMode === 'split' ? 'lg:col-span-7 h-[650px]' : 'h-[750px]'} sticky top-24`}>
            <PropertyMap
              properties={properties}
              zoom={11}
              approximateCircle={true}
            />
          </div>
        )}

        {/* Listings List */}
        {(viewMode === 'split' || viewMode === 'list') && (
          <div className={`${viewMode === 'split' ? 'lg:col-span-5 h-[650px] overflow-y-auto pr-1' : ''}`}>
            <div className="mb-3 text-xs font-semibold text-charcoal-muted flex justify-between">
              <span>Showing {properties.length} Verified Properties</span>
              {filters.state && <span className="text-emerald font-bold">Region: {filters.state}</span>}
            </div>

            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-64 bg-softgrey animate-pulse rounded-heritage-lg" />
                ))}
              </div>
            ) : properties.length > 0 ? (
              <div className="grid grid-cols-1 gap-5">
                {properties.map((p) => (
                  <PropertyCard key={p.id} property={p} />
                ))}
              </div>
            ) : (
              <div className="p-8 text-center bg-white rounded-heritage-lg border border-softgrey-border">
                <Building2 className="w-10 h-10 text-charcoal-muted mx-auto mb-2" />
                <p className="text-sm font-semibold text-forest">No properties found</p>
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

