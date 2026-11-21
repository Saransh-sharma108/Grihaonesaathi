import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api } from '../../services/api';
import PropertyCard from '../../components/property/PropertyCard';
import { LAUNCH_REGIONS } from '../../constants/regions';
import {
  Search,
  MapPin,
  ShieldCheck,
  Scale,
  FileCheck2,
  Building2,
  ArrowRight,
  Sparkles,
  Home,
  CheckCircle2,
  Layers,
  LocateFixed,
  Lock,
  ChevronRight,
  KeyRound,
  Compass
} from 'lucide-react';

export function HomePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [featuredProperties, setFeaturedProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchLocality, setSearchLocality] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [maxBudget, setMaxBudget] = useState('');
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    async function loadProperties() {
      try {
        const res = await api.searchProperties({ limit: 6 });
        if (res.success && res.data) {
          setFeaturedProperties(res.data);
        }
      } catch (err) {
        console.error('Failed to load featured properties:', err);
      } finally {
        setLoading(false);
      }
    }
    loadProperties();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchLocality.trim()) params.append('locality', searchLocality.trim());
    if (selectedState) params.append('state', selectedState);
    if (selectedCategory) params.append('category', selectedCategory);
    if (maxBudget) params.append('maxRent', maxBudget);
    navigate(`/search?${params.toString()}`);
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        navigate(`/nearby?lat=${pos.coords.latitude}&lng=${pos.coords.longitude}`);
      },
      (err) => {
        setLocating(false);
        alert('Could not retrieve your location. Please type your city or locality manually.');
      },
      { timeout: 10000 }
    );
  };

  // Arch-framed property categories
  const categories = [
    { id: 'APARTMENT', name: 'Apartments', count: 'Flats & Highrises', img: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80' },
    { id: 'INDEPENDENT_HOUSE', name: 'Independent Houses', count: 'Villas & Kothis', img: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=600&q=80' },
    { id: 'PG', name: 'PG Accommodations', count: 'Paying Guest & Meals', img: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=600&q=80' },
    { id: 'ROOM', name: 'Private Rooms', count: 'Single & Attached Bath', img: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=600&q=80' },
    { id: 'SHARED', name: 'Shared Living', count: 'Flatmates & Co-living', img: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=600&q=80' },
    { id: 'HOSTEL', name: 'Hostels', count: 'Student & Working Men/Women', img: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=600&q=80' },
    { id: 'STUDIO', name: 'Studio Flats', count: 'Compact 1 RK', img: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=600&q=80' },
    { id: 'COMMERCIAL', name: 'Commercial', count: 'Shops & Offices', img: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80' },
  ];

  const steps = [
    { num: '01', title: 'Search & Explore', desc: 'Browse verified listings across Delhi, Haryana, Punjab, HP, and J&K on interactive maps or structured catalogs.' },
    { num: '02', title: 'Connect Directly', desc: 'Communicate directly with verified landlords without middlemen, hidden surcharges, or unsolicited spam.' },
    { num: '03', title: 'Negotiate Terms', desc: 'Submit structured offers for monthly rent, security deposit, and move-in dates with full recorded transparency.' },
    { num: '04', title: 'Move in Safely', desc: 'Complete assisted official police verification dossiers and review state-specific digital rental agreement drafts.' },
  ];

  return (
    <div id="main-content" className="space-y-20 pb-20">
      {/* 1. HERO SECTION WITH MODERN INDIAN HERITAGE ARCH & JALI */}
      <section className="relative bg-ivory pt-8 sm:pt-14 pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden bg-jali">
        {/* Subtle decorative top brass line */}
        <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-brass to-transparent opacity-40" />

        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Content Column */}
            <div className="lg:col-span-7 space-y-6 text-left">
              {/* Region Pill */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-burgundy/10 text-burgundy border border-burgundy/20 shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-brass-text" />
                <span>Launch Regions: Delhi NCR • Haryana • Punjab • HP • J&K</span>
              </div>

              {/* Exact Hero Headline */}
              <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-walnut leading-[1.15]">
                Find a Home That Feels Like Yours.
              </h1>

              {/* Exact Hero Supporting Text */}
              <p className="text-base sm:text-lg text-charcoal-muted max-w-xl font-sans leading-relaxed">
                Discover beautiful rental spaces, connect with landlords and find your next home with confidence.
              </p>

              {/* Prominent Search Panel */}
              <div className="bg-white p-3 sm:p-4 rounded-heritage-lg shadow-card border border-softstone-border space-y-3">
                <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  {/* Location Input with Autocomplete style */}
                  <div className="sm:col-span-6 flex items-center gap-2 px-3 py-2 bg-ivory rounded-heritage border border-softstone">
                    <Search className="w-4 h-4 text-burgundy shrink-0" />
                    <input
                      type="text"
                      placeholder="Locality, City or PIN code"
                      value={searchLocality}
                      onChange={(e) => setSearchLocality(e.target.value)}
                      className="w-full bg-transparent text-charcoal placeholder-charcoal-muted/70 text-xs sm:text-sm outline-none font-medium"
                    />
                  </div>

                  {/* State Select */}
                  <div className="sm:col-span-3">
                    <select
                      value={selectedState}
                      onChange={(e) => setSelectedState(e.target.value)}
                      className="w-full px-3 py-2 bg-ivory text-charcoal text-xs font-semibold rounded-heritage border border-softstone outline-none h-full min-h-[42px]"
                    >
                      <option value="">All Regions</option>
                      {LAUNCH_REGIONS.map((r) => (
                        <option key={r.code} value={r.name}>{r.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Submit Button */}
                  <div className="sm:col-span-3">
                    <button type="submit" className="btn-primary w-full text-xs sm:text-sm py-2.5 !min-h-[42px]">
                      <span>Search</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Secondary Quick Filter Row */}
                  <div className="sm:col-span-12 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-softstone text-xs text-charcoal-muted">
                    <div className="flex items-center gap-3">
                      <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="bg-transparent font-medium text-charcoal outline-none cursor-pointer hover:text-burgundy"
                      >
                        <option value="">All Property Types</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>

                      <select
                        value={maxBudget}
                        onChange={(e) => setMaxBudget(e.target.value)}
                        className="bg-transparent font-medium text-charcoal outline-none cursor-pointer hover:text-burgundy"
                      >
                        <option value="">Any Budget</option>
                        <option value="15000">Up to ₹15,000</option>
                        <option value="30000">Up to ₹30,000</option>
                        <option value="50000">Up to ₹50,000</option>
                        <option value="100000">Up to ₹1,00,000</option>
                      </select>
                    </div>

                    {/* Geolocation Button */}
                    <button
                      type="button"
                      onClick={handleUseMyLocation}
                      disabled={locating}
                      className="inline-flex items-center gap-1.5 text-brass-text font-semibold hover:text-burgundy transition-colors"
                    >
                      <LocateFixed className="w-3.5 h-3.5" />
                      <span>{locating ? 'Locating...' : 'Use my current location'}</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Renter and Landlord Dual Entry Points */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <Link
                  to="/search"
                  className="flex-1 p-3.5 rounded-heritage bg-white border border-softstone-border hover:border-burgundy/40 shadow-subtle group transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-bold text-brass-text uppercase tracking-wider block">Looking for a Home?</span>
                      <span className="font-serif font-bold text-sm text-walnut group-hover:text-burgundy transition-colors">Explore Verified Rentals</span>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-ivory flex items-center justify-center text-burgundy group-hover:bg-burgundy group-hover:text-white transition-colors">
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>
                </Link>

                <Link
                  to="/landlord/create-listing"
                  className="flex-1 p-3.5 rounded-heritage bg-white border border-softstone-border hover:border-olive/40 shadow-subtle group transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-bold text-olive uppercase tracking-wider block">Have Property to Rent?</span>
                      <span className="font-serif font-bold text-sm text-walnut group-hover:text-olive transition-colors">List Your Space (Free)</span>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-ivory flex items-center justify-center text-olive group-hover:bg-olive group-hover:text-white transition-colors">
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>
                </Link>
              </div>
            </div>

            {/* Right Architectural Image Frame with Arch Curve */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                {/* Traditional Arch Frame Mask */}
                <div className="relative rounded-t-[120px] rounded-b-2xl overflow-hidden border-2 border-brass/40 shadow-elevated bg-ivory aspect-[4/5]">
                  <img
                    src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=85"
                    alt="Refined contemporary Indian residential sanctuary"
                    className="w-full h-full object-cover"
                    loading="eager"
                  />
                  {/* Subtle Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-walnut/60 via-transparent to-transparent" />

                  {/* Floating Trust Card on Image */}
                  <div className="absolute bottom-5 left-5 right-5 p-3.5 rounded-heritage bg-white/95 backdrop-blur-md border border-brass/30 shadow-card">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-olive/15 text-olive flex items-center justify-center shrink-0">
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-walnut">Recorded Trust & Official Process</p>
                        <p className="text-[11px] text-charcoal-muted">Assisted police verification and DPDP 2023 protected</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Decorative Antique Brass Accent Ring */}
                <div className="absolute -top-3 -right-3 w-16 h-16 rounded-full border border-brass/40 -z-10 pointer-events-none" />
                <div className="absolute -bottom-3 -left-3 w-20 h-20 rounded-full border border-burgundy/20 -z-10 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Decorative Brass Rule Divider */}
      <div className="max-w-7xl mx-auto px-4">
        <div className="brass-rule" />
      </div>

      {/* 2. POPULAR LAUNCH REGIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <span className="text-xs font-bold text-brass-text uppercase tracking-widest block mb-1">Geographical Focus</span>
            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-walnut">
              Popular Launch Locations
            </h2>
            <p className="text-xs sm:text-sm text-charcoal-muted mt-1">
              Currently operational across 5 northern states with verified property inventory
            </p>
          </div>
          <Link to="/map" className="btn-secondary text-xs self-start sm:self-auto">
            <Compass className="w-3.5 h-3.5 text-olive" />
            <span>Interactive Map View</span>
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {LAUNCH_REGIONS.map((region) => (
            <Link
              key={region.code}
              to={`/search?state=${encodeURIComponent(region.name)}`}
              className="p-5 bg-white rounded-heritage-lg border border-softstone-border hover:border-burgundy/50 hover:shadow-card transition-all group flex flex-col justify-between"
            >
              <div>
                <span className="text-[10px] font-bold text-brass-text uppercase tracking-wider block">
                  Region {region.code}
                </span>
                <h3 className="font-serif font-bold text-base text-walnut group-hover:text-burgundy transition-colors mt-1">
                  {region.name}
                </h3>
              </div>
              <div className="pt-4 mt-3 border-t border-softstone flex items-center justify-between text-[11px] text-charcoal-muted">
                <span>{region.cities.length} Primary Cities</span>
                <ChevronRight className="w-3.5 h-3.5 text-brass group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. EXPLORE BY PROPERTY TYPE — ARCH FRAMED TILES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold text-brass-text uppercase tracking-widest block mb-1">Architectural Varieties</span>
          <h2 className="text-2xl sm:text-3xl font-bold font-serif text-walnut">
            Explore by Property Type
          </h2>
          <p className="text-xs sm:text-sm text-charcoal-muted mt-2">
            Curated categories designed for families, working professionals, students, and businesses
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/search?category=${cat.id}`}
              className="group block bg-white rounded-t-[40px] rounded-b-xl overflow-hidden border border-softstone-border hover:border-brass/50 shadow-subtle hover:shadow-card transition-all duration-300 text-center"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-ivory">
                <img
                  src={cat.img}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-walnut/60 via-transparent to-transparent opacity-80 group-hover:opacity-60 transition-opacity" />
              </div>
              <div className="p-3.5">
                <h3 className="font-serif font-bold text-sm sm:text-base text-walnut group-hover:text-burgundy transition-colors">
                  {cat.name}
                </h3>
                <p className="text-[11px] text-charcoal-muted mt-0.5">{cat.count}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. FEATURED VERIFIED PROPERTIES (REAL API DATA) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <span className="text-xs font-bold text-olive uppercase tracking-widest block mb-1">Handpicked Residences</span>
            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-walnut">
              Featured Verified Homes
            </h2>
            <p className="text-xs sm:text-sm text-charcoal-muted mt-1">
              Curated listings with verified landlord credentials and transparent rental terms
            </p>
          </div>
          <Link to="/search" className="btn-primary text-xs self-start sm:self-auto flex items-center gap-1.5">
            <span>Browse All Homes</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-96 bg-white rounded-heritage-lg border border-softstone p-4 animate-pulse space-y-4">
                <div className="h-48 bg-softstone rounded-heritage" />
                <div className="h-4 bg-softstone rounded w-3/4" />
                <div className="h-4 bg-softstone rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : featuredProperties.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProperties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-heritage-lg border border-softstone p-8">
            <Building2 className="w-12 h-12 text-brass mx-auto mb-3" />
            <h3 className="font-serif font-bold text-base text-walnut">No properties found</h3>
            <p className="text-xs text-charcoal-muted mt-1">Expand your search or check other regions.</p>
          </div>
        )}
      </section>

      {/* 5. INTERACTIVE MAP PREVIEW CALLOUT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-heritage-xl border border-softstone-border p-6 sm:p-10 shadow-card grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <span className="badge-burgundy">Interactive Discovery</span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-walnut">
              Explore Homes by Map & Neighborhood
            </h2>
            <p className="text-sm text-charcoal-muted leading-relaxed">
              Find rentals within walking distance of universities, IT parks, and metro lines. Public markers feature approximate locations to safeguard landlord privacy, while giving you exact travel time context.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link to="/map" className="btn-primary text-xs sm:text-sm">
                <MapPin className="w-4 h-4" />
                <span>Launch Interactive Map</span>
              </Link>
              <button onClick={handleUseMyLocation} className="btn-secondary text-xs sm:text-sm">
                <LocateFixed className="w-4 h-4 text-olive" />
                <span>Find Near Me</span>
              </button>
            </div>
          </div>
          <div className="lg:col-span-6">
            <Link to="/map" className="block relative rounded-heritage-lg overflow-hidden border border-brass/40 shadow-subtle group">
              <img
                src="https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=800&q=80"
                alt="Map view preview"
                className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-walnut/30 backdrop-blur-[1px] flex items-center justify-center">
                <div className="bg-white/95 px-5 py-3 rounded-heritage shadow-card flex items-center gap-2 text-burgundy font-bold text-sm">
                  <Compass className="w-4 h-4 text-brass" />
                  <span>Open Full Interactive Map</span>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 6. HOW GRIHA SAATHI WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold text-brass-text uppercase tracking-widest block mb-1">Simple Four-Stage Journey</span>
          <h2 className="text-2xl sm:text-3xl font-bold font-serif text-walnut">
            How Griha Saathi Works
          </h2>
          <p className="text-xs sm:text-sm text-charcoal-muted mt-2">
            A cohesive journey from initial discovery to legal verification and comfortable move-in
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((st) => (
            <div key={st.num} className="bg-white p-6 rounded-heritage-lg border border-softstone-border shadow-subtle hover:border-brass/50 transition-all flex flex-col justify-between">
              <div>
                <span className="font-serif text-2xl font-bold text-brass block mb-2">{st.num}</span>
                <h3 className="font-serif font-bold text-base text-walnut mb-2">{st.title}</h3>
                <p className="text-xs text-charcoal-muted leading-relaxed">{st.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. WHY CHOOSE GRIHA SAATHI — TRUTHFUL CLAIMS ONLY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-ivory rounded-heritage-xl p-8 sm:p-12 border border-softstone bg-jali">
          <div className="max-w-3xl mx-auto text-center space-y-4 mb-10">
            <span className="text-xs font-bold text-olive uppercase tracking-widest">Built On Integrity</span>
            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-walnut">
              Why Renters & Landlords Trust Griha Saathi
            </h2>
            <p className="text-xs sm:text-sm text-charcoal-muted leading-relaxed">
              We never fabricate verification status, exaggerate user claims, or share Aadhaar numbers publicly. Every trust badge reflects official actions taken.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-5 rounded-heritage-lg border border-softstone shadow-subtle space-y-2">
              <div className="w-10 h-10 rounded-heritage bg-olive/10 text-olive flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-serif font-bold text-base text-walnut">Official Police Verification</h3>
              <p className="text-xs text-charcoal-muted leading-relaxed">
                Landlord-initiated tenant verification dossiers aligned with official state police portals (Delhi, Haryana, Punjab, HP, J&K).
              </p>
            </div>

            <div className="bg-white p-5 rounded-heritage-lg border border-softstone shadow-subtle space-y-2">
              <div className="w-10 h-10 rounded-heritage bg-burgundy/10 text-burgundy flex items-center justify-center">
                <Scale className="w-5 h-5" />
              </div>
              <h3 className="font-serif font-bold text-base text-walnut">Recorded Negotiations</h3>
              <p className="text-xs text-charcoal-muted leading-relaxed">
                Transparent counteroffers with agreed rent, security deposits, and move-in dates stored as immutable deal records.
              </p>
            </div>

            <div className="bg-white p-5 rounded-heritage-lg border border-softstone shadow-subtle space-y-2">
              <div className="w-10 h-10 rounded-heritage bg-brass/15 text-brass-text flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="font-serif font-bold text-base text-walnut">DPDP Act 2023 Compliant</h3>
              <p className="text-xs text-charcoal-muted leading-relaxed">
                Tenant consent is explicitly recorded before document submission. Identities are masked and documents are never made public.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. LANDLORD PROMOTION CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-walnut rounded-heritage-xl p-8 sm:p-12 text-ivory relative overflow-hidden shadow-elevated border-t-2 border-brass/50">
          <div className="relative z-10 max-w-2xl space-y-4">
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-brass text-walnut-dark inline-block">
              Free Property Listing
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-ivory leading-tight">
              List Your Rental Property in Under 10 Minutes
            </h2>
            <p className="text-sm sm:text-base text-ivory/80 leading-relaxed font-sans">
              Connect with verified tenants, manage structured negotiations, track rental agreements, and initiate official police verification — completely free.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link to="/landlord/create-listing" className="btn-primary !bg-burgundy hover:!bg-burgundy-light text-sm px-6 py-3">
                List Property Now
              </Link>
              <Link to="/help" className="btn-secondary text-sm px-6 py-3 !bg-white/10 !text-ivory !border-white/20 hover:!bg-white/20">
                Landlord Guide & FAQ
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
