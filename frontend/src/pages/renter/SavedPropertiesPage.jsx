import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import PropertyCard from '../../components/property/PropertyCard';
import { Heart, Building, ArrowLeft, Columns, X, Check, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatINR } from '../../constants/theme';

export function SavedPropertiesPage() {
  const [savedProperties, setSavedProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedForCompare, setSelectedForCompare] = useState([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);

  const loadSaved = async () => {
    try {
      setLoading(true);
      const res = await api.getSavedProperties();
      if (res.success && res.data) {
        setSavedProperties(res.data);
      }
    } catch (err) {
      console.error('Failed to load saved properties:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSaved();
  }, []);

  const handleSaveToggle = (propertyId, isSaved) => {
    if (!isSaved) {
      setSavedProperties((prev) => prev.filter((p) => p.id !== propertyId));
      setSelectedForCompare((prev) => prev.filter((id) => id !== propertyId));
    }
  };

  const toggleCompareSelect = (id) => {
    if (selectedForCompare.includes(id)) {
      setSelectedForCompare(selectedForCompare.filter((item) => item !== id));
    } else {
      if (selectedForCompare.length >= 3) {
        alert('You can compare a maximum of 3 properties at once.');
        return;
      }
      setSelectedForCompare([...selectedForCompare, id]);
    }
  };

  const comparedItems = savedProperties.filter((p) => selectedForCompare.includes(p.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-softstone">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="badge-burgundy text-[11px]">Renter Favorites</span>
            <span className="text-xs text-brass-text font-semibold">Shortlist & Comparison</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-walnut flex items-center gap-2">
            <Heart className="w-6 h-6 text-semantic-danger fill-current" />
            <span>Saved Favorite Homes</span>
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-muted mt-1">
            Properties bookmarked for review, visits, and direct rent negotiations
          </p>
        </div>

        <div className="flex items-center gap-3">
          {selectedForCompare.length > 1 && (
            <button
              onClick={() => setCompareModalOpen(true)}
              className="btn-primary text-xs !bg-olive hover:!bg-olive-light"
            >
              <Columns className="w-4 h-4" />
              <span>Compare ({selectedForCompare.length})</span>
            </button>
          )}
          <Link to="/search" className="btn-secondary text-xs">
            Browse More Homes
          </Link>
        </div>
      </div>

      {/* Compare Selection Bar */}
      {savedProperties.length > 1 && (
        <div className="p-3 bg-white rounded-heritage border border-softstone flex items-center justify-between text-xs text-charcoal-muted">
          <span>Select 2 or 3 properties below to compare rent, deposit, size, and amenities.</span>
          {selectedForCompare.length > 0 && (
            <button
              onClick={() => setSelectedForCompare([])}
              className="text-burgundy font-semibold hover:underline"
            >
              Clear comparison
            </button>
          )}
        </div>
      )}

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-80 bg-white rounded-heritage-lg border border-softstone animate-pulse" />
          ))}
        </div>
      ) : savedProperties.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedProperties.map((p) => {
            const isSelected = selectedForCompare.includes(p.id);
            return (
              <div key={p.id} className="relative flex flex-col">
                <PropertyCard property={p} onSaveToggle={handleSaveToggle} />
                {/* Compare Checkbox */}
                <div className="mt-2 flex items-center justify-end">
                  <button
                    onClick={() => toggleCompareSelect(p.id)}
                    className={`text-xs px-3 py-1.5 rounded-heritage border transition-colors flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-olive text-white border-olive'
                        : 'bg-white text-charcoal border-softstone hover:border-olive'
                    }`}
                  >
                    <Columns className="w-3.5 h-3.5" />
                    <span>{isSelected ? 'Selected for Compare' : 'Compare'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-12 text-center bg-white rounded-heritage-lg border border-softstone-border space-y-3">
          <Building className="w-12 h-12 text-brass mx-auto" />
          <h2 className="font-serif text-lg font-bold text-walnut">No saved homes yet</h2>
          <p className="text-xs text-charcoal-muted max-w-sm mx-auto">
            Click the heart icon on any property to save it to your shortlist for fast access and side-by-side comparison.
          </p>
          <Link to="/search" className="btn-primary text-xs inline-flex mt-2">
            Browse Verified Listings
          </Link>
        </div>
      )}

      {/* Side-by-Side Comparison Modal */}
      {compareModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-4xl rounded-heritage-xl border border-brass/40 shadow-modal overflow-hidden max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-softstone flex items-center justify-between bg-ivory">
              <div>
                <h3 className="font-serif font-bold text-lg text-walnut">Property Comparison</h3>
                <p className="text-xs text-charcoal-muted">Compare features, monthly rent, and security deposits</p>
              </div>
              <button
                onClick={() => setCompareModalOpen(false)}
                className="p-2 text-charcoal hover:text-semantic-danger rounded-heritage"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-softstone">
                    <th className="p-3 font-semibold text-charcoal-muted w-1/4">Criteria</th>
                    {comparedItems.map((item) => (
                      <th key={item.id} className="p-3 font-serif font-bold text-walnut text-sm">
                        {item.title}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-softstone">
                  <tr>
                    <td className="p-3 font-semibold text-charcoal-muted">Monthly Rent</td>
                    {comparedItems.map((item) => (
                      <td key={item.id} className="p-3 font-bold text-burgundy text-sm tabular-nums">
                        {formatINR(item.monthlyRentRupees)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-charcoal-muted">Security Deposit</td>
                    {comparedItems.map((item) => (
                      <td key={item.id} className="p-3 font-semibold text-charcoal tabular-nums">
                        {formatINR(item.securityDepositRupees)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-charcoal-muted">Configuration</td>
                    {comparedItems.map((item) => (
                      <td key={item.id} className="p-3 text-charcoal">
                        {item.bedrooms} BHK • {item.bathrooms} Bath
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-charcoal-muted">Carpet Area</td>
                    {comparedItems.map((item) => (
                      <td key={item.id} className="p-3 text-charcoal">
                        {item.carpetAreaSqft ? `${item.carpetAreaSqft} sq.ft.` : '—'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-charcoal-muted">Furnishing</td>
                    {comparedItems.map((item) => (
                      <td key={item.id} className="p-3 text-charcoal uppercase">
                        {item.furnishing ? item.furnishing.replace('_', ' ') : '—'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-charcoal-muted">Location</td>
                    {comparedItems.map((item) => (
                      <td key={item.id} className="p-3 text-charcoal">
                        {item.location?.locality}, {item.location?.city}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="p-4 border-t border-softstone bg-ivory flex justify-end">
              <button onClick={() => setCompareModalOpen(false)} className="btn-secondary text-xs">
                Close Comparison
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SavedPropertiesPage;
