import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../services/api';
import PropertyCard from '../../components/property/PropertyCard';
import PropertyFilters from '../../components/property/PropertyFilters';
import { Building2, Search } from 'lucide-react';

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
    // Update URL query params
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([k, v]) => {
      if (v) params.append(k, v);
    });
    setSearchParams(params);
  };

  const handleReset = () => {
    const empty = { sortBy: 'latest' };
    setFilters(empty);
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-forest flex items-center gap-2">
            <Search className="w-6 h-6 text-emerald" />
            <span>Discover Rental Properties</span>
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-muted mt-1">
            Verified rental homes across Delhi, Haryana, Punjab, Himachal Pradesh, and J&K
          </p>
        </div>
        {pagination && (
          <span className="text-xs font-semibold text-charcoal-muted self-start sm:self-auto">
            Showing {properties.length} of {pagination.total} listings
          </span>
        )}
      </div>

      {/* Filter component */}
      <PropertyFilters filters={filters} onFilterChange={handleFilterChange} onReset={handleReset} />

      {/* Results Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-96 bg-softgrey animate-pulse rounded-heritage-lg" />
          ))}
        </div>
      ) : properties.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {properties.map((p) => (
            <PropertyCard key={p.id} property={p} />
          ))}
        </div>
      ) : (
        <div className="p-16 text-center bg-white rounded-heritage-lg border border-softgrey-border">
          <Building2 className="w-12 h-12 text-charcoal-muted mx-auto mb-3" />
          <h2 className="text-lg font-bold text-forest">No properties match your exact filters</h2>
          <p className="text-xs text-charcoal-muted mt-1">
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

