import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { api } from '../../services/api';
import PropertyCard from '../../components/property/PropertyCard';
import PropertyFilters from '../../components/property/PropertyFilters';
import { Building2, Search, X, MapPin, Compass } from 'lucide-react';

export function PropertySearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [properties, setProperties] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);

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
    filters.state && { key: 'state', label: `State: ${filters.state}` },
    filters.city && { key: 'city', label: `City: ${filters.city}` },
    filters.locality && { key: 'locality', label: `Locality: ${filters.locality}` },
    filters.category && { key: 'category', label: `Type: ${filters.category}` },
    filters.bedrooms && { key: 'bedrooms', label: `${filters.bedrooms} BHK` },
    filters.maxRent && { key: 'maxRent', label: `Max ₹${Number(filters.maxRent).toLocaleString('en-IN')}` },
  ].filter(Boolean);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Title & Context */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-softstone">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="badge-burgundy text-[11px]">Verified Discovery</span>
            <span className="text-xs text-brass-text font-semibold">5 Launch Regions</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-walnut flex items-center gap-2">
            <Search className="w-6 h-6 text-burgundy" />
            <span>Discover Rental Properties</span>
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-muted mt-1">
            Verified homes across Delhi NCR, Haryana, Punjab, Himachal Pradesh, and Jammu & Kashmir
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          {pagination && (
            <span className="text-xs font-semibold text-charcoal-muted tabular-nums">
              Showing {properties.length} of {pagination.total} listings
            </span>
          )}
          <Link to="/map" className="btn-secondary text-xs !py-2 !px-3 inline-flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-olive" />
            <span>Map View</span>
          </Link>
        </div>
      </div>

      {/* Filter component */}
      <PropertyFilters filters={filters} onFilterChange={handleFilterChange} onReset={handleReset} />

      {/* Applied Filter Chips */}
      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs font-semibold text-charcoal-muted">Active Filters:</span>
          {activeChips.map((chip) => (
            <span
              key={chip.key}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-ivory text-walnut border border-softstone shadow-xs"
            >
              <span>{chip.label}</span>
              <button
                onClick={() => handleRemoveChip(chip.key)}
                className="hover:text-semantic-danger ml-0.5"
                aria-label={`Remove filter ${chip.label}`}
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
          <button
            onClick={handleReset}
            className="text-xs font-semibold text-burgundy hover:underline ml-2"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Results Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-96 bg-white rounded-heritage-lg border border-softstone p-4 animate-pulse space-y-4">
              <div className="h-48 bg-softstone rounded-heritage" />
              <div className="h-4 bg-softstone rounded w-3/4" />
              <div className="h-4 bg-softstone rounded w-1/2" />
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
        <div className="p-16 text-center bg-white rounded-heritage-xl border border-softstone space-y-3">
          <Building2 className="w-12 h-12 text-brass mx-auto" />
          <h2 className="font-serif text-lg font-bold text-walnut">No properties match your exact filters</h2>
          <p className="text-xs text-charcoal-muted max-w-sm mx-auto">
            Try adjusting rent limits, broadening location, or clearing specific category constraints.
          </p>
          <button
            onClick={handleReset}
            className="btn-primary text-xs mt-4 inline-flex"
          >
            Clear All Filters
          </button>
        </div>
      )}
    </div>
  );
}

export default PropertySearchPage;
