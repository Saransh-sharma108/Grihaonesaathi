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
  ArrowLeft,
  Share2,
  Flag,
  X
} from 'lucide-react';
import { formatINR } from '../../constants/theme';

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
  const [isReportOpen, setIsReportOpen] = useState(false);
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
      <div className="max-w-7xl mx-auto px-4 py-12 space-y-4">
        <div className="h-8 bg-white rounded w-1/3 animate-pulse border border-softstone" />
        <div className="h-96 bg-white rounded-heritage-xl border border-softstone animate-pulse" />
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <AlertTriangle className="w-12 h-12 text-semantic-danger mx-auto" />
        <h2 className="font-serif text-2xl font-bold text-walnut">Property Not Available</h2>
        <p className="text-xs sm:text-sm text-charcoal-muted">{error || 'This listing may have been rented or archived.'}</p>
        <Link to="/search" className="btn-primary inline-flex items-center gap-2 text-xs">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Discovery</span>
        </Link>
      </div>
    );
  }

  const photos = property.images && property.images.length > 0 ? property.images : [property.coverImage];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Breadcrumb & Action Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-softstone">
        <Link 
          to="/search" 
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-charcoal-muted hover:text-burgundy transition-colors min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Search Results</span>
        </Link>
        <div className="flex items-center gap-2">
          <button
            onClick={handleToggleSave}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-heritage text-xs font-semibold border min-h-[44px] transition-colors ${
              isSaved
                ? 'bg-semantic-danger-bg text-semantic-danger border-semantic-danger-border'
                : 'bg-white text-charcoal border-softstone hover:bg-ivory'
            }`}
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
            <span>{isSaved ? 'Saved in Shortlist' : 'Save Property'}</span>
          </button>

          <button
            onClick={() => setIsReportOpen(true)}
            className="p-2 text-charcoal-muted hover:text-semantic-danger rounded-heritage transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center border border-softstone"
            title="Report this listing"
          >
            <Flag className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Title & Location Header */}
      <div>
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span className="badge-burgundy text-xs uppercase font-bold tracking-wider">
            {property.category.replace('_', ' ')}
          </span>
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-ivory text-charcoal border border-softstone">
            {property.furnishing.replace('_', ' ')}
          </span>
          {property.landlordVerificationBadge === 'VERIFIED_GOLD' && (
            <span className="badge-verified text-xs">
              <ShieldCheck className="w-3.5 h-3.5 text-olive" />
              Verified Landlord
            </span>
          )}
        </div>
        <h1 className="font-serif text-2xl sm:text-4xl font-bold text-walnut leading-snug">
          {property.title}
        </h1>
        <div className="flex items-center gap-1.5 text-xs sm:text-sm text-charcoal-muted mt-2">
          <MapPin className="w-4 h-4 text-olive shrink-0" />
          <span>
            {property.location?.exactAddress ? `${property.location.exactAddress}, ` : ''}
            {property.location?.locality}, {property.location?.city}, {property.location?.state} - {property.location?.postalCode}
          </span>
        </div>
      </div>

      {/* Photographs Gallery */}
      <div className="space-y-3">
        <div className="relative aspect-[16/9] md:aspect-[21/9] rounded-heritage-xl overflow-hidden bg-walnut shadow-elevated border border-brass/40">
          <img
            src={photos[activePhotoIndex]}
            alt={property.title}
            className="w-full h-full object-cover transition-all duration-300"
          />
          <div className="absolute bottom-4 right-4 bg-walnut/85 backdrop-blur-sm text-ivory px-3.5 py-1 rounded-heritage text-xs font-semibold border border-brass/30">
            Photo {activePhotoIndex + 1} of {photos.length}
          </div>
        </div>

        {photos.length > 1 && (
          <div className="flex gap-2.5 overflow-x-auto pb-2">
            {photos.map((url, idx) => (
              <button
                key={idx}
                onClick={() => setActivePhotoIndex(idx)}
                className={`relative w-24 h-16 rounded-heritage overflow-hidden shrink-0 border-2 transition-all min-h-[44px] ${
                  activePhotoIndex === idx ? 'border-brass shadow-md' : 'border-transparent opacity-70 hover:opacity-100'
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
          <div className="bg-white p-5 rounded-heritage-xl border border-softstone shadow-subtle grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-heritage bg-ivory text-olive">
                <Bed className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-charcoal-muted">Bedrooms</p>
                <p className="text-sm font-bold text-walnut">{property.bedrooms} BHK</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-heritage bg-ivory text-olive">
                <Bath className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-charcoal-muted">Bathrooms</p>
                <p className="text-sm font-bold text-walnut">{property.bathrooms} Baths</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-heritage bg-ivory text-olive">
                <Maximize2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-charcoal-muted">Super Area</p>
                <p className="text-sm font-bold text-walnut tabular-nums">{property.carpetAreaSqft} sq.ft.</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-heritage bg-ivory text-olive">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-charcoal-muted">Availability</p>
                <p className="text-sm font-bold text-walnut">{property.availableFrom}</p>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="bg-white p-6 rounded-heritage-xl border border-softstone shadow-subtle space-y-3">
            <h2 className="font-serif text-lg font-bold text-walnut">About This Residence</h2>
            <p className="text-sm text-charcoal leading-relaxed whitespace-pre-line font-sans">
              {property.description}
            </p>
          </div>

          {/* Amenities & Features */}
          <div className="bg-white p-6 rounded-heritage-xl border border-softstone shadow-subtle space-y-4">
            <h2 className="font-serif text-lg font-bold text-walnut">Amenities & Facilities</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {property.amenities.map((amenity, i) => (
                <div key={i} className="flex items-center gap-2 p-2.5 rounded-heritage bg-ivory border border-softstone text-xs font-medium text-charcoal">
                  <Check className="w-4 h-4 text-olive shrink-0" />
                  <span>{amenity}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Location Map with Privacy Protection Notice */}
          <div className="bg-white p-6 rounded-heritage-xl border border-softstone shadow-subtle space-y-4">
            <div>
              <h2 className="font-serif text-lg font-bold text-walnut">Neighborhood Context & Location</h2>
              <p className="text-xs text-charcoal-muted mt-0.5">
                {property.location?.locality}, {property.location?.city}
              </p>
            </div>

            <div className="h-[360px] w-full">
              <PropertyMap
                properties={[property]}
                center={[property.location?.latitude || 28.6139, property.location?.longitude || 77.2090]}
                zoom={14}
                singlePropertyMode={true}
                approximateCircle={property.location?.isApproximate}
              />
            </div>
          </div>
        </div>

        {/* Right Column (1 Col): Pricing Card, Landlord Card, Primary Actions */}
        <div className="space-y-6">
          {/* Pricing & Offer Card */}
          <div className="bg-white p-6 rounded-heritage-xl border border-softstone shadow-card space-y-5 sticky top-24">
            <div>
              <p className="text-xs text-brass-text uppercase tracking-wider font-semibold">Monthly Rent</p>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="font-serif text-3xl font-bold text-burgundy tabular-nums">
                  {formatINR(property.monthlyRentRupees)}
                </span>
                <span className="text-xs text-charcoal-muted font-medium">/ month</span>
              </div>
            </div>

            <div className="space-y-2 py-3 border-y border-softstone text-xs">
              <div className="flex justify-between">
                <span className="text-charcoal-muted">Security Deposit</span>
                <span className="font-semibold text-charcoal tabular-nums">{formatINR(property.securityDepositRupees)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-charcoal-muted">Maintenance</span>
                <span className="font-semibold text-charcoal tabular-nums">
                  {property.maintenanceRupees > 0 ? `${formatINR(property.maintenanceRupees)}/mo` : 'Included in rent'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-charcoal-muted">Preferred Tenants</span>
                <span className="font-semibold text-charcoal">{property.preferredTenants?.join(', ') || 'Any'}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5 pt-1">
              <button
                onClick={() => {
                  if (!isAuthenticated) return navigate('/auth');
                  setIsNegotiationOpen(true);
                }}
                className="btn-primary w-full flex items-center justify-center gap-2 text-sm py-3 !bg-burgundy hover:!bg-burgundy-light"
              >
                <Scale className="w-4 h-4 text-brass" />
                <span>Make Offer / Negotiate</span>
              </button>

              <button
                onClick={() => {
                  if (!isAuthenticated) return navigate('/auth');
                  setIsVisitOpen(true);
                }}
                className="btn-brass w-full flex items-center justify-center gap-2 text-sm py-3"
              >
                <Calendar className="w-4 h-4 text-walnut" />
                <span>Schedule Walkthrough</span>
              </button>

              <button
                onClick={handleContactLandlord}
                disabled={connecting}
                className="btn-secondary w-full flex items-center justify-center gap-2 text-sm py-3"
              >
                <MessageSquare className="w-4 h-4 text-olive" />
                <span>{connecting ? 'Connecting...' : 'Message Landlord'}</span>
              </button>
            </div>

            {/* Landlord Card */}
            <div className="pt-4 border-t border-softstone">
              <p className="text-[11px] text-brass-text uppercase tracking-wider font-semibold mb-2">Listed By</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-burgundy text-ivory flex items-center justify-center font-bold text-sm shadow-sm">
                  {property.landlordName ? property.landlordName[0] : 'L'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-serif text-sm font-bold text-walnut truncate">{property.landlordName}</p>
                  <p className="text-[11px] text-charcoal-muted flex items-center gap-1 mt-0.5">
                    <Clock className="w-3 h-3 text-olive" />
                    <span>Average response ~30 mins</span>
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

      {/* Report Modal */}
      {isReportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-heritage-xl max-w-md w-full p-6 space-y-4 border border-softstone shadow-modal">
            <div className="flex items-center justify-between border-b border-softstone pb-3">
              <div className="flex items-center gap-2 text-semantic-danger font-bold text-sm">
                <Flag className="w-4 h-4" />
                <span>Report This Listing</span>
              </div>
              <button onClick={() => setIsReportOpen(false)} className="p-1 text-charcoal-muted hover:text-charcoal">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-charcoal-muted">
              Griha Saathi maintains strict trust and legal honesty. If this listing contains fraudulent info or asks for unrecorded payments, report it below:
            </p>
            <textarea
              rows="3"
              placeholder="Describe the issue (e.g. invalid photo, incorrect rent, suspicious landlord request)..."
              className="input-heritage text-xs"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setIsReportOpen(false)} className="btn-secondary text-xs">Cancel</button>
              <button
                onClick={() => {
                  alert('Thank you for reporting. Our safety team will review this listing within 2 hours.');
                  setIsReportOpen(false);
                }}
                className="btn-danger text-xs"
              >
                Submit Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PropertyDetailPage;
