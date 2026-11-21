import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, Bed, Bath, Maximize2, ShieldCheck, ArrowRight } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { formatINR } from '../../constants/theme';

export function PropertyCard({ property, onSaveToggle }) {
  const { isAuthenticated } = useAuth();
  const [isSaved, setIsSaved] = useState(property.isSaved || false);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      alert('Please sign in to save properties to your favorites.');
      return;
    }
    setSaving(true);
    try {
      const res = await api.toggleSaveProperty(property.id);
      if (res.success) {
        setIsSaved(res.data.saved);
        if (onSaveToggle) onSaveToggle(property.id, res.data.saved);
      }
    } catch (err) {
      console.error('Failed to toggle save:', err);
    } finally {
      setSaving(false);
    }
  };

  const formattedRent = formatINR(property.monthlyRentRupees);
  const formattedDeposit = formatINR(property.securityDepositRupees);

  return (
    <article className="card-heritage overflow-hidden group flex flex-col h-full bg-white border border-softstone-border hover:border-brass/50 transition-all duration-200">
      {/* Property Image & Badges */}
      <div className="relative aspect-[16/10] overflow-hidden bg-ivory">
        <img
          src={property.coverImage || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80'}
          alt={property.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />

        {/* Category Pill with Arch Aesthetic */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
          <span className="px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-burgundy/90 backdrop-blur-sm text-ivory border border-brass/30 shadow-sm">
            {property.category ? property.category.replace('_', ' ') : 'RESIDENCE'}
          </span>
          {property.landlordVerificationBadge === 'VERIFIED_GOLD' && (
            <span className="badge-verified bg-white/95 text-olive shadow-sm text-[11px] font-bold">
              <ShieldCheck className="w-3.5 h-3.5 text-olive" />
              Verified
            </span>
          )}
        </div>

        {/* Save to Favorites Button */}
        <button
          onClick={handleSave}
          disabled={saving}
          aria-label={isSaved ? 'Remove from saved' : 'Save property'}
          className={`absolute top-3 right-3 p-2.5 rounded-full shadow-md backdrop-blur-sm transition-all min-h-[44px] min-w-[44px] flex items-center justify-center z-10 ${
            isSaved
              ? 'bg-semantic-danger text-white hover:bg-semantic-danger/90'
              : 'bg-white/90 text-charcoal hover:bg-white hover:text-semantic-danger'
          }`}
        >
          <Heart className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} />
        </button>

        {/* Rent Tag with Tabular Numerals */}
        <div className="absolute bottom-3 left-3 bg-walnut/95 backdrop-blur-md px-3.5 py-1.5 rounded-heritage text-white shadow-md border border-brass/30 z-10">
          <span className="text-lg font-bold text-ivory tabular-nums">{formattedRent}</span>
          <span className="text-xs text-brass ml-1 font-medium">/ month</span>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Location */}
          <div className="flex items-center gap-1.5 text-xs font-medium text-charcoal-muted mb-1.5">
            <MapPin className="w-3.5 h-3.5 text-olive shrink-0" />
            <span className="truncate">
              {property.location?.locality || property.location?.city || 'North India'}, {property.location?.state || ''}
            </span>
          </div>

          {/* Title */}
          <h3 className="font-serif font-bold text-base sm:text-lg text-walnut group-hover:text-burgundy transition-colors line-clamp-2 leading-snug">
            <Link to={`/properties/${property.id}`} className="focus-visible:outline-none focus-visible:underline">
              {property.title}
            </Link>
          </h3>
        </div>

        {/* Specs Ribbon */}
        <div className="pt-4 mt-3 border-t border-softstone">
          <div className="grid grid-cols-3 gap-2 text-xs text-charcoal-muted mb-3.5">
            <div className="flex items-center gap-1.5">
              <Bed className="w-4 h-4 text-olive shrink-0" />
              <span>{property.bedrooms || 1} BHK</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Bath className="w-4 h-4 text-olive shrink-0" />
              <span>{property.bathrooms || 1} Bath</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Maximize2 className="w-4 h-4 text-olive shrink-0" />
              <span>{property.carpetAreaSqft || '—'} sq.ft.</span>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between pt-2">
            <div>
              <p className="text-[11px] text-charcoal-muted">Security Deposit</p>
              <p className="text-xs font-semibold text-charcoal tabular-nums">{formattedDeposit}</p>
            </div>
            <Link
              to={`/properties/${property.id}`}
              className="btn-primary text-xs px-3.5 py-2 !min-h-[38px]"
            >
              <span>View Details</span>
              <ArrowRight className="w-3 h-3 ml-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export default PropertyCard;
