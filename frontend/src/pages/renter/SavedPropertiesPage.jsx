import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import PropertyCard from '../../components/property/PropertyCard';
import { Heart, Building, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export function SavedPropertiesPage() {
  const [savedProperties, setSavedProperties] = useState([]);
  const [loading, setLoading] = useState(true);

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
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display text-forest flex items-center gap-2">
            <Heart className="w-6 h-6 text-semantic-danger fill-current" />
            <span>Saved Favorite Homes</span>
          </h1>
          <p className="text-xs text-charcoal-muted mt-1">
            Properties you have bookmarked for quick review, negotiation, and visits
          </p>
        </div>
        <Link to="/search" className="btn-secondary text-xs">
          Explore More Homes
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2].map((n) => (
            <div key={n} className="h-80 bg-softgrey animate-pulse rounded-heritage-lg" />
          ))}
        </div>
      ) : savedProperties.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedProperties.map((p) => (
            <PropertyCard key={p.id} property={p} onSaveToggle={handleSaveToggle} />
          ))}
        </div>
      ) : (
        <div className="p-12 text-center bg-white rounded-heritage-lg border border-softgrey-border">
          <Building className="w-12 h-12 text-charcoal-muted mx-auto mb-3" />
          <h2 className="text-base font-bold text-forest">No saved properties yet</h2>
          <p className="text-xs text-charcoal-muted mt-1">
            Click the heart icon on any property to bookmark it here.
          </p>
          <Link to="/search" className="btn-primary text-xs mt-4 inline-flex">
            Browse Verified Listings
          </Link>
        </div>
      )}
    </div>
  );
}

export default SavedPropertiesPage;

