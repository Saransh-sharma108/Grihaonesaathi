import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import PropertyMap from '../../components/maps/PropertyMap';
import NegotiationModal from '../../components/property/NegotiationModal';
import ScheduleVisitModal from '../../components/property/ScheduleVisitModal';
import {
  MapPin,
  Bed,
  Bath,
  Maximize2,
  Calendar,
  ShieldCheck,
  Heart,
  Scale,
  MessageSquare,
  AlertTriangle,
  Check,
  Building,
  Clock,
  Phone,
  ArrowLeft,
  Share2,
} from 'lucide-react';

export function PropertyDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [isNegotiationOpen, setIsNegotiationOpen] = useState(false);
  const [isVisitOpen, setIsVisitOpen] = useState(false);
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    async function loadProperty() {
      try {
        setLoading(true);
        const res = await api.getPropertyById(id);
        if (res.success && res.data) {
          setProperty(res.data);
          setIsSaved(res.data.isSaved || false);
        } else {
          setError('Property not found.');
        }
      } catch (err) {
        setError(err.message || 'Failed to load property details.');
      } finally {
        setLoading(false);
      }
    }
    loadProperty();
  }, [id]);

  const handleToggleSave = async () => {
    if (!isAuthenticated) {
      navigate('/auth');
      return;
    }
    try {
      const res = await api.toggleSaveProperty(property.id);
      if (res.success) {
        setIsSaved(res.data.saved);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleContactLandlord = async () => {
    if (!isAuthenticated) {
      navigate('/auth');
      return;
    }
    setConnecting(true);
    try {
      await api.sendConnectionRequest(property.id);
      navigate('/messages');
    } catch (err) {
      alert(err.message || 'Failed to start conversation.');
    } finally {
      setConnecting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="h-8 bg-softgrey w-1/3 rounded mb-4 animate-pulse" />
        <div className="h-96 bg-softgrey rounded-heritage-lg mb-8 animate-pulse" />
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <AlertTriangle className="w-12 h-12 text-semantic-danger mx-auto mb-3" />
        <h2 className="text-xl font-bold text-forest">Property Not Available</h2>
        <p className="text-sm text-charcoal-muted mt-2">{error || 'This listing may have been rented or archived.'}</p>
        <Link to="/search" className="btn-primary mt-6 inline-flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" />
          Back to Listings
        </Link>
      </div>
    );
  }

  const photos = property.images && property.images.length > 0 ? property.images : [property.coverImage];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Navigation & Action Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link to="/search" className="inline-flex items-center gap-1.5 text-xs font-semibold text-charcoal-muted hover:text-forest transition-colors min-h-[44px]">
          <ArrowLeft className="w-4 h-4" />
          Back to Search Results
        </Link>
        <div className="flex items-center gap-2">
          <button
            onClick={handleToggleSave}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-heritage text-xs font-semibold border min-h-[44px] transition-colors ${
              isSaved
                ? 'bg-semantic-danger-bg text-semantic-danger border-semantic-danger/30'
                : 'bg-white text-charcoal border-softgrey-border hover:bg-ivory'
            }`}
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
            <span>{isSaved ? 'Saved to Favorites' : 'Save Property'}</span>
          </button>
        </div>
      </div>

      {/* Title & Location Header */}
      <div>
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span className="px-2.5 py-0.5 rounded text-xs font-bold bg-forest text-gold uppercase tracking-wider">
            {property.category.replace('_', ' ')}
          </span>
          <span className="px-2.5 py-0.5 rounded text-xs font-medium bg-emerald/10 text-emerald">
            {property.furnishing.replace('_', ' ')}
          </span>
          {property.landlordVerificationBadge === 'VERIFIED_GOLD' && (
            <span className="badge-verified text-xs">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald" />
              Verified Landlord
            </span>
          )}
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold font-display text-forest leading-snug">
          {property.title}
        </h1>
        <div className="flex items-center gap-1.5 text-sm text-charcoal-muted mt-2">
          <MapPin className="w-4 h-4 text-emerald shrink-0" />
          <span>
            {property.location.exactAddress ? `${property.location.exactAddress}, ` : ''}
            {property.location.locality}, {property.location.city}, {property.location.state} - {property.location.postalCode}
          </span>
        </div>
      </div>

      {/* Photographs Gallery */}
      <div className="space-y-3">
        <div className="relative aspect-[16/9] md:aspect-[21/9] rounded-heritage-xl overflow-hidden bg-forest-dark shadow-elevated">
          <img
            src={photos[activePhotoIndex]}
            alt={property.title}
            className="w-full h-full object-cover transition-all duration-300"
          />
          <div className="absolute bottom-4 right-4 bg-forest-dark/80 backdrop-blur-sm text-white px-3 py-1 rounded-heritage text-xs font-semibold">
            Photo {activePhotoIndex + 1} of {photos.length}
          </div>
        </div>

        {photos.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-2">
            {photos.map((url, idx) => (
              <button
                key={idx}
                onClick={() => setActivePhotoIndex(idx)}
                className={`relative w-24 h-16 rounded-heritage overflow-hidden shrink-0 border-2 transition-all min-h-[44px] ${
                  activePhotoIndex === idx ? 'border-gold shadow-md' : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <img src={url} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Content Layout: 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (2 Cols): Details, Amenities, Map */}
        <div className="lg:col-span-2 space-y-8">
          {/* Key Specs Bar */}
          <div className="bg-white p-5 rounded-heritage-lg border border-softgrey-border shadow-subtle grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-heritage bg-ivory text-emerald">
                <Bed className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-charcoal-muted">Bedrooms</p>
                <p className="text-sm font-bold text-forest">{property.bedrooms} BHK</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-heritage bg-ivory text-emerald">
                <Bath className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-charcoal-muted">Bathrooms</p>
                <p className="text-sm font-bold text-forest">{property.bathrooms} Baths</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-heritage bg-ivory text-emerald">
                <Maximize2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-charcoal-muted">Super Area</p>
                <p className="text-sm font-bold text-forest">{property.carpetAreaSqft} sq.ft.</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-heritage bg-ivory text-emerald">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-charcoal-muted">Availability</p>
                <p className="text-sm font-bold text-forest">{property.availableFrom}</p>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="bg-white p-6 rounded-heritage-lg border border-softgrey-border shadow-subtle space-y-3">
            <h2 className="text-lg font-bold font-display text-forest">About This Property</h2>
            <p className="text-sm text-charcoal leading-relaxed whitespace-pre-line">
              {property.description}
            </p>
          </div>

          {/* Amenities & Features */}
          <div className="bg-white p-6 rounded-heritage-lg border border-softgrey-border shadow-subtle space-y-4">
            <h2 className="text-lg font-bold font-display text-forest">Amenities & Facilities</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {property.amenities.map((amenity, i) => (
                <div key={i} className="flex items-center gap-2 p-2.5 rounded-heritage bg-ivory border border-softgrey-border/60 text-xs font-medium text-charcoal">
                  <Check className="w-4 h-4 text-emerald shrink-0" />
                  <span>{amenity}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Location Map with Privacy Protection Notice */}
          <div className="bg-white p-6 rounded-heritage-lg border border-softgrey-border shadow-subtle space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold font-display text-forest">Location & Neighborhood</h2>
                <p className="text-xs text-charcoal-muted mt-0.5">
                  {property.location.locality}, {property.location.city}
                </p>
              </div>
            </div>

            {property.location.isApproximate && (
              <div className="p-3 bg-ivory border border-softgrey-border rounded-heritage text-xs text-charcoal-muted flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald shrink-0 mt-0.5" />
                <span>
                  <strong>Tenant Privacy Notice:</strong> The circular highlight indicates the approximate 350-meter neighborhood. Exact flat and door numbers are shared after connection acceptance or walkthrough confirmation.
                </span>
              </div>
            )}

            <div className="h-[360px] w-full">
              <PropertyMap
                properties={[property]}
                center={[property.location.latitude, property.location.longitude]}
                zoom={14}
                singlePropertyMode={true}
                approximateCircle={property.location.isApproximate}
              />
            </div>
          </div>
        </div>

        {/* Right Column (1 Col): Pricing Card, Landlord Card, Primary Actions */}
        <div className="space-y-6">
          {/* Pricing & Offer Card */}
          <div className="bg-white p-6 rounded-heritage-xl border border-softgrey-border shadow-card space-y-5 sticky top-24">
            <div>
              <p className="text-xs text-charcoal-muted uppercase tracking-wider font-semibold">Monthly Rent</p>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-3xl font-extrabold text-forest">
                  ₹{property.monthlyRentRupees.toLocaleString('en-IN')}
                </span>
                <span className="text-sm text-charcoal-muted font-medium">/ month</span>
              </div>
            </div>

            <div className="space-y-2 py-3 border-y border-softgrey-border text-xs">
              <div className="flex justify-between">
                <span className="text-charcoal-muted">Security Deposit</span>
                <span className="font-semibold text-charcoal">₹{property.securityDepositRupees.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-charcoal-muted">Maintenance Charges</span>
                <span className="font-semibold text-charcoal">
                  {property.maintenanceRupees > 0 ? `₹${property.maintenanceRupees.toLocaleString('en-IN')} / mo` : 'Included in rent'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-charcoal-muted">Preferred Tenants</span>
                <span className="font-semibold text-charcoal">{property.preferredTenants.join(', ') || 'Any'}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5 pt-1">
              <button
                onClick={() => {
                  if (!isAuthenticated) return navigate('/auth');
                  setIsNegotiationOpen(true);
                }}
                className="btn-gold w-full flex items-center justify-center gap-2 text-sm py-3"
              >
                <Scale className="w-4 h-4" />
                <span>Negotiate Terms / Make Offer</span>
              </button>

              <button
                onClick={() => {
                  if (!isAuthenticated) return navigate('/auth');
                  setIsVisitOpen(true);
                }}
                className="btn-primary w-full flex items-center justify-center gap-2 text-sm py-3"
              >
                <Calendar className="w-4 h-4" />
                <span>Schedule Walkthrough</span>
              </button>

              <button
                onClick={handleContactLandlord}
                disabled={connecting}
                className="btn-secondary w-full flex items-center justify-center gap-2 text-sm py-3"
              >
                <MessageSquare className="w-4 h-4 text-emerald" />
                <span>{connecting ? 'Connecting...' : 'Message Landlord'}</span>
              </button>
            </div>

            {/* Landlord Card */}
            <div className="pt-4 border-t border-softgrey-border">
              <p className="text-[11px] text-charcoal-muted uppercase tracking-wider font-semibold mb-2">Listed By</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-forest text-gold flex items-center justify-center font-bold text-sm shadow-sm">
                  {property.landlordName ? property.landlordName[0] : 'L'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-forest truncate">{property.landlordName}</p>
                  <p className="text-[11px] text-charcoal-muted flex items-center gap-1 mt-0.5">
                    <Clock className="w-3 h-3 text-emerald" />
                    Replies within ~30 mins
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Negotiation Modal */}
      <NegotiationModal
        property={property}
        isOpen={isNegotiationOpen}
        onClose={() => setIsNegotiationOpen(false)}
        onSuccess={() => navigate('/renter/negotiations')}
      />

      {/* Schedule Visit Modal */}
      <ScheduleVisitModal
        property={property}
        isOpen={isVisitOpen}
        onClose={() => setIsVisitOpen(false)}
        onSuccess={() => alert('Visit request confirmed! Check your dashboard for updates.')}
      />
    </div>
  );
}

export default PropertyDetailPage;

