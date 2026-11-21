import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import PropertyMap from '../../components/maps/PropertyMap';
import { LAUNCH_REGIONS } from '../../constants/regions';
import {
  Building2,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  MapPin,
  Image,
  Sparkles,
  ShieldAlert,
  Plus,
  Trash2,
} from 'lucide-react';

const STEPS = [
  'Category',
  'Details',
  'Pricing',
  'Amenities',
  'Photographs',
  'Address & Map',
  'Tenant Rules',
  'Review & Publish',
];

export function CreateListingPage() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    category: 'APARTMENT',
    title: '',
    description: '',
    bedrooms: 2,
    bathrooms: 2,
    balconies: 1,
    carpetAreaSqft: 1200,
    floorNumber: 2,
    totalFloors: 4,
    monthlyRentRupees: 25000,
    securityDepositRupees: 50000,
    maintenanceRupees: 1500,
    furnishing: 'SEMI_FURNISHED',
    amenities: ['Power Backup', '24x7 Security', 'Covered Car Parking'],
    images: ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'],
    newImageUrl: '',
    location: {
      state: 'Delhi (NCT)',
      city: 'South Delhi',
      locality: 'Hauz Khas',
      subLocality: '',
      postalCode: '110016',
      exactAddress: '',
      landmark: '',
      latitude: 28.5494,
      longitude: 77.2001,
    },
    availableFrom: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
    preferredTenants: ['Family', 'Working Professionals'],
  });

  const updateFormData = (fields) => {
    setFormData((prev) => ({ ...prev, ...fields }));
  };

  const updateLocation = (fields) => {
    setFormData((prev) => ({
      ...prev,
      location: { ...prev.location, ...fields },
    }));
  };

  const handleNext = () => {
    setError(null);
    if (currentStep === 2 && (!formData.title || formData.title.length < 10)) {
      setError('Title must be at least 10 characters.');
      return;
    }
    if (currentStep === 2 && (!formData.description || formData.description.length < 30)) {
      setError('Description must be at least 30 characters.');
      return;
    }
    if (currentStep === 5 && formData.images.length === 0) {
      setError('Please provide at least one photo.');
      return;
    }
    if (currentStep === 6 && (!formData.location.exactAddress || formData.location.exactAddress.length < 5)) {
      setError('Please provide the exact building address.');
      return;
    }

    setCurrentStep((prev) => Math.min(STEPS.length, prev + 1));
  };

  const handleBack = () => {
    setError(null);
    setCurrentStep((prev) => Math.max(1, prev - 1));
  };

  const handleAddImage = () => {
    if (formData.newImageUrl && formData.newImageUrl.trim().startsWith('http')) {
      setFormData((prev) => ({
        ...prev,
        images: [...prev.images, prev.newImageUrl.trim()],
        newImageUrl: '',
      }));
    }
  };

  const handleRemoveImage = (index) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const toggleAmenity = (name) => {
    setFormData((prev) => {
      const exists = prev.amenities.includes(name);
      return {
        ...prev,
        amenities: exists
          ? prev.amenities.filter((a) => a !== name)
          : [...prev.amenities, name],
      };
    });
  };

  const togglePreferredTenant = (tenantType) => {
    setFormData((prev) => {
      const exists = prev.preferredTenants.includes(tenantType);
      return {
        ...prev,
        preferredTenants: exists
          ? prev.preferredTenants.filter((t) => t !== tenantType)
          : [...prev.preferredTenants, tenantType],
      };
    });
  };

  const handlePublish = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await api.createProperty({
        title: formData.title,
        description: formData.description,
        category: formData.category,
        monthlyRentRupees: Number(formData.monthlyRentRupees),
        securityDepositRupees: Number(formData.securityDepositRupees),
        maintenanceRupees: Number(formData.maintenanceRupees || 0),
        furnishing: formData.furnishing,
        bedrooms: Number(formData.bedrooms),
        bathrooms: Number(formData.bathrooms),
        balconies: Number(formData.balconies),
        carpetAreaSqft: Number(formData.carpetAreaSqft),
        floorNumber: Number(formData.floorNumber),
        totalFloors: Number(formData.totalFloors),
        preferredTenants: formData.preferredTenants,
        availableFrom: formData.availableFrom,
        location: formData.location,
        amenities: formData.amenities,
        images: formData.images,
      });

      if (res.success && res.data) {
        alert('Property published successfully!');
        navigate(`/properties/${res.data.id}`);
      }
    } catch (err) {
      setError(err.message || 'Failed to publish listing. Please check required fields.');
    } finally {
      setSubmitting(false);
    }
  };

  const availableCities =
    LAUNCH_REGIONS.find((r) => r.name === formData.location.state)?.cities || [];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="badge-burgundy text-[11px]">Landlord Workspace</span>
          <span className="text-xs text-brass-text font-semibold">Listing Wizard</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold font-serif text-walnut">
          List Your Rental Property
        </h1>
        <p className="text-xs sm:text-sm text-charcoal-muted mt-1">
          Complete our 8-step verified listing wizard to reach authenticated renters across North India
        </p>
      </div>

      {/* Stepper Progress Bar */}
      <div className="bg-white p-4 rounded-heritage-lg border border-softstone shadow-subtle">
        <div className="flex items-center justify-between text-xs font-bold text-charcoal-muted mb-2">
          <span>Step {currentStep} of {STEPS.length}: {STEPS[currentStep - 1]}</span>
          <span className="text-brass-text font-semibold">{Math.round((currentStep / STEPS.length) * 100)}% Completed</span>
        </div>
        <div className="w-full bg-ivory h-2 rounded-full overflow-hidden border border-softstone">
          <div
            className="bg-burgundy h-full transition-all duration-300"
            style={{ width: `${(currentStep / STEPS.length) * 100}%` }}
          />
        </div>
      </div>

      {error && (
        <div className="p-4 bg-semantic-danger-bg text-semantic-danger rounded-heritage text-xs flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Step Wizard Container */}
      <div className="bg-white p-6 sm:p-8 rounded-heritage-xl border border-softgrey-border shadow-card min-h-[400px] flex flex-col justify-between">
        <div>
          {/* STEP 1: CATEGORY */}
          {currentStep === 1 && (
            <div className="space-y-4 animate-fade-in">
              <h2 className="text-lg font-bold text-forest">Step 1: Select Property Category</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  { id: 'APARTMENT', label: 'Apartment' },
                  { id: 'INDEPENDENT_HOUSE', label: 'Independent House / Kothi' },
                  { id: 'FLAT', label: 'Builder Floor / Flat' },
                  { id: 'PG', label: 'Paying Guest (PG)' },
                  { id: 'ROOM', label: 'Single Private Room' },
                  { id: 'SHARED_ACCOMMODATION', label: 'Shared Accommodation' },
                  { id: 'STUDIO', label: 'Studio Apartment' },
                  { id: 'COMMERCIAL', label: 'Commercial Office Space' },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => updateFormData({ category: cat.id })}
                    className={`p-4 rounded-heritage border text-xs font-bold text-center transition-all min-h-[44px] ${
                      formData.category === cat.id
                        ? 'border-emerald bg-emerald/10 text-forest shadow-subtle'
                        : 'border-softgrey-border text-charcoal hover:bg-ivory'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 2: DETAILS */}
          {currentStep === 2 && (
            <div className="space-y-4 animate-fade-in">
              <h2 className="text-lg font-bold text-forest">Step 2: Property Specifications</h2>
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">Listing Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sunlit 3 BHK Heritage Floor with Private Terrace in Hauz Khas"
                  value={formData.title}
                  onChange={(e) => updateFormData({ title: e.target.value })}
                  className="input-heritage text-sm font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">Detailed Description *</label>
                <textarea
                  rows="4"
                  required
                  placeholder="Describe your property, furnishings, proximity to landmarks, ventilation, water supply, etc."
                  value={formData.description}
                  onChange={(e) => updateFormData({ description: e.target.value })}
                  className="input-heritage text-xs"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">Bedrooms (BHK)</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={formData.bedrooms}
                    onChange={(e) => updateFormData({ bedrooms: e.target.value })}
                    className="input-heritage text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">Bathrooms</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={formData.bathrooms}
                    onChange={(e) => updateFormData({ bathrooms: e.target.value })}
                    className="input-heritage text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">Balconies</label>
                  <input
                    type="number"
                    min="0"
                    max="6"
                    value={formData.balconies}
                    onChange={(e) => updateFormData({ balconies: e.target.value })}
                    className="input-heritage text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">Super Area (sq.ft.)</label>
                  <input
                    type="number"
                    min="100"
                    value={formData.carpetAreaSqft}
                    onChange={(e) => updateFormData({ carpetAreaSqft: e.target.value })}
                    className="input-heritage text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: PRICING */}
          {currentStep === 3 && (
            <div className="space-y-4 animate-fade-in">
              <h2 className="text-lg font-bold text-forest">Step 3: Rent & Security Deposit</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">Monthly Rent (₹) *</label>
                  <input
                    type="number"
                    min="1000"
                    step="500"
                    required
                    value={formData.monthlyRentRupees}
                    onChange={(e) => updateFormData({ monthlyRentRupees: e.target.value })}
                    className="input-heritage text-base font-bold text-forest"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">Security Deposit (₹) *</label>
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    required
                    value={formData.securityDepositRupees}
                    onChange={(e) => updateFormData({ securityDepositRupees: e.target.value })}
                    className="input-heritage text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">Monthly Maintenance (₹)</label>
                  <input
                    type="number"
                    min="0"
                    step="100"
                    value={formData.maintenanceRupees}
                    onChange={(e) => updateFormData({ maintenanceRupees: e.target.value })}
                    className="input-heritage text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: AMENITIES & FURNISHING */}
          {currentStep === 4 && (
            <div className="space-y-4 animate-fade-in">
              <h2 className="text-lg font-bold text-forest">Step 4: Amenities & Furnishing Status</h2>
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">Furnishing Status</label>
                <select
                  value={formData.furnishing}
                  onChange={(e) => updateFormData({ furnishing: e.target.value })}
                  className="input-heritage text-sm"
                >
                  <option value="UNFURNISHED">Unfurnished</option>
                  <option value="SEMI_FURNISHED">Semi-Furnished</option>
                  <option value="FULLY_FURNISHED">Fully Furnished</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal mb-2">Available Amenities</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {[
                    'Power Backup',
                    '24x7 Security',
                    'Covered Car Parking',
                    'Elevator / Lift',
                    'Piped Gas (PNG)',
                    'Air Conditioning',
                    'Swimming Pool',
                    'Gymnasium',
                    'Terrace Garden',
                    'EV Charging Station',
                    'WiFi Fiber Pre-installed',
                    'CCTV Surveillance',
                  ].map((amenity) => (
                    <button
                      key={amenity}
                      type="button"
                      onClick={() => toggleAmenity(amenity)}
                      className={`p-2.5 rounded-heritage border text-xs text-left font-medium transition-all min-h-[44px] ${
                        formData.amenities.includes(amenity)
                          ? 'border-emerald bg-emerald/10 text-forest font-bold'
                          : 'border-softgrey-border text-charcoal hover:bg-ivory'
                      }`}
                    >
                      {formData.amenities.includes(amenity) ? '✓ ' : '+ '}
                      {amenity}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: PHOTOGRAPHS */}
          {currentStep === 5 && (
            <div className="space-y-4 animate-fade-in">
              <h2 className="text-lg font-bold text-forest">Step 5: Property Photographs</h2>
              <p className="text-xs text-charcoal-muted">
                Add high-resolution image URLs or sample photographs of the premises.
              </p>

              <div className="flex gap-2">
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/... (Image URL)"
                  value={formData.newImageUrl}
                  onChange={(e) => updateFormData({ newImageUrl: e.target.value })}
                  className="input-heritage text-xs flex-1"
                />
                <button
                  type="button"
                  onClick={handleAddImage}
                  className="btn-primary text-xs px-4"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Photo</span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                {formData.images.map((url, idx) => (
                  <div key={idx} className="relative aspect-[16/10] rounded-heritage overflow-hidden border border-softgrey-border group bg-softgrey">
                    <img src={url} alt={`Property ${idx + 1}`} className="w-full h-full object-cover" />
                    {idx === 0 && (
                      <span className="absolute top-2 left-2 bg-forest text-gold text-[10px] font-bold px-2 py-0.5 rounded shadow">
                        Cover Photo
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      className="absolute top-2 right-2 p-1.5 bg-semantic-danger text-white rounded-full opacity-80 hover:opacity-100 shadow transition-opacity"
                      aria-label="Remove photo"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 6: ADDRESS & MAP PIN */}
          {currentStep === 6 && (
            <div className="space-y-4 animate-fade-in">
              <h2 className="text-lg font-bold text-forest">Step 6: Location & Interactive Map Pin</h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">State / Region *</label>
                  <select
                    value={formData.location.state}
                    onChange={(e) => updateLocation({ state: e.target.value, city: '' })}
                    className="input-heritage text-xs"
                  >
                    {LAUNCH_REGIONS.map((r) => (
                      <option key={r.code} value={r.name}>{r.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">City *</label>
                  <select
                    value={formData.location.city}
                    onChange={(e) => updateLocation({ city: e.target.value })}
                    className="input-heritage text-xs"
                  >
                    <option value="">Select City</option>
                    {availableCities.map((c) => (
                      <option key={c.name} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">Locality *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Hauz Khas"
                    value={formData.location.locality}
                    onChange={(e) => updateLocation({ locality: e.target.value })}
                    className="input-heritage text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">Exact Address * (Protected)</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. E-42, Hauz Khas Enclave"
                    value={formData.location.exactAddress}
                    onChange={(e) => updateLocation({ exactAddress: e.target.value })}
                    className="input-heritage text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">PIN Code *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 110016"
                    value={formData.location.postalCode}
                    onChange={(e) => updateLocation({ postalCode: e.target.value })}
                    className="input-heritage text-xs"
                  />
                </div>
              </div>

              {/* Pin Drop Map */}
              <div className="pt-2">
                <label className="block text-xs font-semibold text-charcoal mb-1.5">
                  Set Coordinates on Map (Click map to place pin):
                </label>
                <div className="h-64 w-full">
                  <PropertyMap
                    center={[formData.location.latitude, formData.location.longitude]}
                    zoom={13}
                    selectable={true}
                    onLocationSelect={(lat, lng) => updateLocation({ latitude: lat, longitude: lng })}
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 7: PREFERENCES */}
          {currentStep === 7 && (
            <div className="space-y-4 animate-fade-in">
              <h2 className="text-lg font-bold text-forest">Step 7: Availability & Tenant Preferences</h2>
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">Available From Date *</label>
                <input
                  type="date"
                  required
                  value={formData.availableFrom}
                  onChange={(e) => updateFormData({ availableFrom: e.target.value })}
                  className="input-heritage text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal mb-2">Preferred Tenant Types</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {[
                    'Family',
                    'Working Professionals',
                    'Corporate Executives',
                    'Students',
                    'Bachelors',
                    'Company Lease',
                  ].map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => togglePreferredTenant(type)}
                      className={`p-2.5 rounded-heritage border text-xs text-left font-medium transition-all min-h-[44px] ${
                        formData.preferredTenants.includes(type)
                          ? 'border-emerald bg-emerald/10 text-forest font-bold'
                          : 'border-softgrey-border text-charcoal hover:bg-ivory'
                      }`}
                    >
                      {formData.preferredTenants.includes(type) ? '✓ ' : '+ '}
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 8: REVIEW & PUBLISH */}
          {currentStep === 8 && (
            <div className="space-y-4 animate-fade-in">
              <h2 className="text-lg font-bold text-forest">Step 8: Review & Publish Listing</h2>
              <div className="p-4 bg-ivory rounded-heritage space-y-3 text-xs">
                <div>
                  <span className="text-charcoal-muted">Title:</span>
                  <p className="font-bold text-forest text-sm">{formData.title}</p>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div>
                    <span className="text-charcoal-muted block">Category</span>
                    <strong className="text-charcoal">{formData.category}</strong>
                  </div>
                  <div>
                    <span className="text-charcoal-muted block">Monthly Rent</span>
                    <strong className="text-forest text-sm">₹{Number(formData.monthlyRentRupees).toLocaleString('en-IN')}</strong>
                  </div>
                  <div>
                    <span className="text-charcoal-muted block">Security Deposit</span>
                    <strong className="text-charcoal">₹{Number(formData.securityDepositRupees).toLocaleString('en-IN')}</strong>
                  </div>
                  <div>
                    <span className="text-charcoal-muted block">Location</span>
                    <strong className="text-charcoal">{formData.location.locality}, {formData.location.city}</strong>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-emerald/10 border border-emerald/20 rounded-heritage text-xs text-forest">
                ✓ All required fields validated. Once published, your listing will be indexed in search and interactive map discovery.
              </div>
            </div>
          )}
        </div>

        {/* Stepper Navigation Buttons */}
        <div className="pt-6 border-t border-softgrey-border flex justify-between items-center mt-6">
          <button
            type="button"
            onClick={handleBack}
            disabled={currentStep === 1}
            className="btn-secondary text-xs flex items-center gap-1.5 disabled:opacity-50"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Previous Step</span>
          </button>

          {currentStep < STEPS.length ? (
            <button
              type="button"
              onClick={handleNext}
              className="btn-primary text-xs flex items-center gap-1.5"
            >
              <span>Next Step</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handlePublish}
              className="btn-gold text-xs px-6 py-2.5 flex items-center gap-2 font-bold"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{submitting ? 'Publishing...' : 'Publish Listing'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default CreateListingPage;

