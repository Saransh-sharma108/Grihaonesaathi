import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, Bed, Bath, Maximize2, ShieldCheck } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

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

  const formattedRent = `₹${property.monthlyRentRupees.toLocaleString('en-IN')}`;
  const formattedDeposit = `₹${property.securityDepositRupees.toLocaleString('en-IN')}`;

  return (
    <article className="card-heritage overflow-hidden group flex flex-col h-full bg-white">
      {/* Property Image & Badges */}
      <div className="relative aspect-[16/10] overflow-hidden bg-softgrey">
        <img
          src={property.coverImage || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80'}
          alt={property.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />

        {/* Category Pill */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-forest/90 backdrop-blur-sm text-gold border border-gold/30 shadow-sm">
            {property.category.replace('_', ' ')}
          </span>
          {property.landlordVerificationBadge === 'VERIFIED_GOLD' && (
            <span className="badge-verified bg-white/95 text-forest shadow-sm text-[11px] font-bold">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald" />
              Verified Landlord
            </span>
          )}
        </div>

        {/* Save to Favorites Button */}
        <button
          onClick={handleSave}
          disabled={saving}
          aria-label={isSaved ? 'Remove from saved' : 'Save property'}
          className={`absolute top-3 right-3 p-2.5 rounded-full shadow-md backdrop-blur-sm transition-all min-h-[44px] min-w-[44px] flex items-center justify-center ${
            isSaved
              ? 'bg-semantic-danger text-white hover:bg-semantic-danger/90'
              : 'bg-white/90 text-charcoal hover:bg-white hover:text-semantic-danger'
          }`}
        >
          <Heart className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} />
        </button>

        {/* Rent Tag */}
        <div className="absolute bottom-3 left-3 bg-forest-dark/95 backdrop-blur-md px-3.5 py-1.5 rounded-heritage text-white shadow-md border border-forest-light/40">
          <span className="text-lg font-bold text-ivory">{formattedRent}</span>
          <span className="text-xs text-gold ml-1 font-medium">/ month</span>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Location */}
          <div className="flex items-center gap-1.5 text-xs font-medium text-charcoal-muted mb-1.5">
            <MapPin className="w-3.5 h-3.5 text-emerald shrink-0" />
            <span className="truncate">
              {property.location.locality}, {property.location.city}
            </span>
          </div>

          {/* Title */}
          <h3 className="font-semibold text-base sm:text-lg text-charcoal group-hover:text-forest transition-colors line-clamp-2 leading-snug">
            <Link to={`/properties/${property.id}`} className="focus-visible:outline-none focus-visible:underline">
              {property.title}
            </Link>
          </h3>
        </div>

        {/* Specs Ribbon */}
        <div className="pt-4 mt-3 border-t border-softgrey-border/80">
          <div className="grid grid-cols-3 gap-2 text-xs text-charcoal-muted mb-3.5">
            <div className="flex items-center gap-1.5">
              <Bed className="w-4 h-4 text-emerald shrink-0" />
              <span>{property.bedrooms} BHK</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Bath className="w-4 h-4 text-emerald shrink-0" />
              <span>{property.bathrooms} Bath</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Maximize2 className="w-4 h-4 text-emerald shrink-0" />
              <span>{property.carpetAreaSqft} sq.ft.</span>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between pt-2">
            <div>
              <p className="text-[11px] text-charcoal-muted">Security Deposit</p>
              <p className="text-xs font-semibold text-charcoal">{formattedDeposit}</p>
            </div>
            <Link
              to={`/properties/${property.id}`}
              className="btn-primary text-xs px-3.5 py-2"
            >
              View Property
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export default PropertyCard;

