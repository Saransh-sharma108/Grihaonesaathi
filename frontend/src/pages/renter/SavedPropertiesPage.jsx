import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../../services/api';
import PropertyCard from '../../components/property/PropertyCard';
import PropertyCompareModal from '../../components/property/PropertyCompareModal';
import { Heart, Building, Columns } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ArtBackground } from '../../components/art';

export function SavedPropertiesPage() {
  const { t } = useTranslation();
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
        alert(t('renter.maxCompareAlert'));
        return;
      }
      setSelectedForCompare([...selectedForCompare, id]);
    }
  };

  return (
    <div className="relative min-h-screen">
      <ArtBackground variant="saved" />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-sand">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="badge-verified text-[11px]">{t('renter.savedFavoritesBadge')}</span>
            <span className="text-xs text-brass-text font-semibold">{t('renter.shortlistComparisonBadge')}</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-walnut flex items-center gap-2">
            <Heart className="w-6 h-6 text-terracotta fill-current" />
            <span>{t('renter.savedFavoritesTitle')}</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-1">
            {t('renter.savedFavoritesDesc')}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {selectedForCompare.length > 1 && (
            <button
              onClick={() => setCompareModalOpen(true)}
              className="btn-primary text-xs"
            >
              <Columns className="w-4 h-4" />
              <span>{t('search.compareSelected', { count: selectedForCompare.length })}</span>
            </button>
          )}
          <Link to="/search" className="btn-secondary text-xs">
            {t('renter.browseMoreHomes')}
          </Link>
        </div>
      </div>

      {/* Compare Selection Bar */}
      {savedProperties.length > 1 && (
        <div className="p-3 bg-white rounded-heritage border border-sand flex items-center justify-between text-xs text-muted">
          <span>{t('renter.compareBarPrompt')}</span>
          {selectedForCompare.length > 0 && (
            <button
              onClick={() => setSelectedForCompare([])}
              className="text-forest font-semibold hover:underline"
            >
              {t('renter.clearComparison')}
            </button>
          )}
        </div>
      )}

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-80 bg-white rounded-heritage-lg border border-sand animate-pulse" />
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
                        ? 'bg-forest text-white border-forest'
                        : 'bg-white text-graphite border-sand hover:border-forest'
                    }`}
                  >
                    <Columns className="w-3.5 h-3.5" />
                    <span>{isSelected ? t('renter.selectedForCompare') : t('renter.compareBtn')}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-12 text-center bg-white rounded-heritage-lg border border-sand space-y-3">
          <Building className="w-12 h-12 text-brass mx-auto" />
          <h2 className="font-serif text-lg font-bold text-walnut">{t('renter.noSavedTitle')}</h2>
          <p className="text-xs text-muted max-w-sm mx-auto">
            {t('renter.noSavedDesc')}
          </p>
          <Link to="/search" className="btn-primary text-xs mt-3 inline-flex">
            {t('renter.discoverVerifiedHomes')}
          </Link>
        </div>
      )}

      {/* Compare Modal */}
      <PropertyCompareModal
        isOpen={compareModalOpen}
        onClose={() => setCompareModalOpen(false)}
        properties={savedProperties.filter((p) => selectedForCompare.includes(p.id))}
      />
    </div>
  </div>
  );
}

export default SavedPropertiesPage;
