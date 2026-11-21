import React, { useState, useEffect } from 'react';
import { LAUNCH_REGIONS } from '../../constants/regions';
import { Filter, X, RotateCcw } from 'lucide-react';

export function PropertyFilters({ filters, onFilterChange, onReset }) {
  const [selectedState, setSelectedState] = useState(filters.state || '');
  const [availableCities, setAvailableCities] = useState([]);

  useEffect(() => {
    if (selectedState) {
      const region = LAUNCH_REGIONS.find((r) => r.name === selectedState);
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
    <div className="bg-white p-5 rounded-heritage-xl border border-softstone shadow-card mb-6">
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-softstone">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-burgundy" />
          <h2 className="font-serif font-bold text-base text-walnut">Filter Properties</h2>
          {activeFilterCount > 0 && (
            <span className="badge-burgundy text-[11px] py-0.5 px-2">
              {activeFilterCount} active
            </span>
          )}
        </div>
        <button
          onClick={onReset}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-charcoal-muted hover:text-burgundy transition-colors p-2 min-h-[44px]"
        >
          <RotateCcw className="w-3.5 h-3.5 text-brass" />
          Reset All
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {/* State */}
        <div>
          <label className="block text-xs font-semibold text-charcoal mb-1">State / Region</label>
          <select
            value={filters.state || ''}
            onChange={handleStateChange}
            className="input-heritage text-xs py-2"
          >
            <option value="">All 5 Launch Regions</option>
            {LAUNCH_REGIONS.map((r) => (
              <option key={r.code} value={r.name}>
                {r.name}
              </option>
            ))}
          </select>
        </div>

        {/* City */}
        <div>
          <label className="block text-xs font-semibold text-charcoal mb-1">City</label>
          <select
            value={filters.city || ''}
            onChange={(e) => handleChange('city', e.target.value)}
            disabled={!selectedState}
            className="input-heritage text-xs py-2 disabled:bg-ivory disabled:opacity-60"
          >
            <option value="">All Cities</option>
            {availableCities.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Category */}
        <div>
          <label className="block text-xs font-semibold text-charcoal mb-1">Category</label>
          <select
            value={filters.category || ''}
            onChange={(e) => handleChange('category', e.target.value)}
            className="input-heritage text-xs py-2"
          >
            <option value="">All Categories</option>
            <option value="APARTMENT">Apartment</option>
            <option value="INDEPENDENT_HOUSE">Independent House</option>
            <option value="FLAT">Builder Floor / Flat</option>
            <option value="PG">Paying Guest (PG)</option>
            <option value="ROOM">Single Room</option>
            <option value="STUDIO">Studio</option>
            <option value="COMMERCIAL">Commercial Space</option>
          </select>
        </div>

        {/* Bedrooms */}
        <div>
          <label className="block text-xs font-semibold text-charcoal mb-1">Bedrooms (BHK)</label>
          <select
            value={filters.bedrooms || ''}
            onChange={(e) => handleChange('bedrooms', e.target.value)}
            className="input-heritage text-xs py-2"
          >
            <option value="">Any BHK</option>
            <option value="1">1 BHK</option>
            <option value="2">2 BHK</option>
            <option value="3">3 BHK</option>
            <option value="4">4+ BHK</option>
          </select>
        </div>

        {/* Max Rent */}
        <div>
          <label className="block text-xs font-semibold text-charcoal mb-1">Max Rent (₹/mo)</label>
          <select
            value={filters.maxRent || ''}
            onChange={(e) => handleChange('maxRent', e.target.value)}
            className="input-heritage text-xs py-2 tabular-nums"
          >
            <option value="">No Maximum</option>
            <option value="15000">₹15,000</option>
            <option value="25000">₹25,000</option>
            <option value="40000">₹40,000</option>
            <option value="60000">₹60,000</option>
            <option value="100000">₹1,00,000</option>
          </select>
        </div>

        {/* Sort */}
        <div>
          <label className="block text-xs font-semibold text-charcoal mb-1">Sort By</label>
          <select
            value={filters.sortBy || 'latest'}
            onChange={(e) => handleChange('sortBy', e.target.value)}
            className="input-heritage text-xs py-2 font-medium text-walnut"
          >
            <option value="latest">Latest Listings</option>
            <option value="rent_asc">Rent: Low to High</option>
            <option value="rent_desc">Rent: High to Low</option>
          </select>
        </div>
      </div>
    </div>
  );
}

export default PropertyFilters;
