import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import PropertyCard from '../../components/property/PropertyCard';
import { LAUNCH_REGIONS, ALL_INDIA_REGIONS } from '../../constants/regions';
import { HomepageHeroBackground } from '../../components/architectural';
import { translateCategory, translateStateName } from '../../i18n/propertyTranslator';
import {
  Search,
  MapPin,
  ShieldCheck,
  Scale,
  Building2,
  ArrowRight,
  Sparkles,
  ChevronRight,
  Compass,
  LocateFixed,
  Lock
} from 'lucide-react';

export function HomePage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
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

  // Property categories localized
  const categories = [
    { id: 'APARTMENT', name: translateCategory('APARTMENT', lang), count: t('hero.anyCategory'), img: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80' },
    { id: 'INDEPENDENT_HOUSE', name: translateCategory('INDEPENDENT_HOUSE', lang), count: t('hero.anyCategory'), img: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=600&q=80' },
    { id: 'PG', name: translateCategory('PG', lang), count: t('hero.anyCategory'), img: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=600&q=80' },
    { id: 'ROOM', name: translateCategory('ROOM', lang), count: t('hero.anyCategory'), img: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=600&q=80' },
    { id: 'SHARED', name: translateCategory('SHARED', lang), count: t('hero.anyCategory'), img: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=600&q=80' },
    { id: 'HOSTEL', name: translateCategory('HOSTEL', lang), count: t('hero.anyCategory'), img: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=600&q=80' },
    { id: 'STUDIO', name: translateCategory('STUDIO', lang), count: t('hero.anyCategory'), img: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=600&q=80' },
    { id: 'COMMERCIAL', name: translateCategory('COMMERCIAL', lang), count: t('hero.anyCategory'), img: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80' },
  ];

  const steps = [
    { num: '01', title: t('hero.step1Title'), desc: t('hero.step1Desc') },
    { num: '02', title: t('hero.step2Title'), desc: t('hero.step2Desc') },
    { num: '03', title: t('hero.step3Title'), desc: t('hero.step3Desc') },
    { num: '04', title: t('hero.step4Title'), desc: t('hero.step4Desc') },
  ];

  return (
    <div id="main-content" className="relative min-h-screen space-y-16 sm:space-y-20 pb-20 overflow-hidden">
      {/* Background Shell Component */}
      <HomepageHeroBackground />

      {/* 1. HERO SECTION WITH BOLD ARCHITECTURAL LAYER */}
      <section className="relative pt-6 sm:pt-14 pb-12 sm:pb-16 px-4 sm:px-6 lg:px-8 border-b border-sand">
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Content Column */}
            <div className="lg:col-span-7 space-y-4 sm:space-y-6 text-left">
              {/* Region Pill */}
              <div className="inline-flex items-center gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-semibold bg-forest/10 text-forest border border-forest/25 shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-brass-text shrink-0" />
                <span>{t('hero.badge')}</span>
              </div>

              {/* Hero Headline */}
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-walnut leading-[1.2]">
                {t('hero.title')}
              </h1>

              {/* Hero Supporting Text */}
              <p className="text-xs sm:text-base text-muted max-w-xl font-sans leading-relaxed">
                {t('hero.subtitle')}
              </p>

              {/* Prominent Architectural Search Panel */}
              <div className="bg-white p-3 sm:p-4 rounded-heritage-lg shadow-card border border-sand space-y-3">
                <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  {/* Location Input with Autocomplete style */}
                  <div className="sm:col-span-6 flex items-center gap-2 px-3 py-2 bg-ivory rounded-heritage border border-sand">
                    <Search className="w-4 h-4 text-forest shrink-0" />
                    <input
                      type="text"
                      placeholder={t('hero.searchPlaceholder')}
                      value={searchLocality}
                      onChange={(e) => setSearchLocality(e.target.value)}
                      className="w-full bg-transparent text-graphite placeholder-muted/70 text-xs sm:text-sm outline-none font-medium"
                    />
                  </div>

                  {/* State Select */}
                  <div className="sm:col-span-3">
                    <select
                      value={selectedState}
                      onChange={(e) => setSelectedState(e.target.value)}
                      className="w-full px-3 py-2 bg-ivory text-graphite text-xs font-semibold rounded-heritage border border-sand outline-none h-full min-h-[42px]"
                    >
                      <option value="">{t('regions.allApproved')}</option>
                      {ALL_INDIA_REGIONS.map((r) => (
                        <option key={r.code} value={r.name}>{translateStateName(r.name, lang)}</option>
                      ))}
                    </select>
                  </div>

                  {/* Submit Button */}
                  <div className="sm:col-span-3">
                    <button type="submit" className="btn-primary btn-md w-full">
                      <span>{t('hero.searchButton')}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Secondary Quick Filter Row */}
                  <div className="sm:col-span-12 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-sand text-xs text-muted">
                    <div className="flex items-center gap-3">
                      <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="bg-transparent font-medium text-graphite outline-none cursor-pointer hover:text-forest"
                      >
                        <option value="">{t('hero.anyCategory')}</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>

                      <select
                        value={maxBudget}
                        onChange={(e) => setMaxBudget(e.target.value)}
                        className="bg-transparent font-medium text-graphite outline-none cursor-pointer hover:text-forest"
                      >
                        <option value="">{t('hero.anyBudget')}</option>
                        <option value="15000">≤ ₹15,000</option>
                        <option value="30000">≤ ₹30,000</option>
                        <option value="50000">≤ ₹50,000</option>
                        <option value="100000">≤ ₹1,00,000</option>
                      </select>
                    </div>

                    {/* Geolocation Button */}
                    <button
                      type="button"
                      onClick={handleUseMyLocation}
                      disabled={locating}
                      className="inline-flex items-center gap-1.5 text-brass-text font-semibold hover:text-forest transition-colors"
                    >
                      <LocateFixed className="w-3.5 h-3.5" />
                      <span>{locating ? t('hero.locating') : t('hero.useLocation')}</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Renter and Landlord Dual Entry Points */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <Link
                  to="/search"
                  className="flex-1 p-3.5 rounded-heritage bg-white border border-sand hover:border-forest/40 shadow-subtle group transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-bold text-brass-text uppercase tracking-wider block">{t('auth.renterRole')}</span>
                      <span className="font-serif font-bold text-sm text-walnut group-hover:text-forest transition-colors">{t('nav.browseAll')}</span>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-ivory flex items-center justify-center text-forest group-hover:bg-forest group-hover:text-white transition-colors">
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>
                </Link>

                <Link
                  to={isAuthenticated ? '/landlord/create-listing' : '/get-started#account-selection'}
                  className="flex-1 p-3.5 rounded-heritage bg-white border border-sand hover:border-forest/40 shadow-subtle group transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-bold text-forest uppercase tracking-wider block">{t('auth.landlordRole')}</span>
                      <span className="font-serif font-bold text-sm text-walnut group-hover:text-forest transition-colors">{t('footer.listPropertyFree')}</span>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-ivory flex items-center justify-center text-forest group-hover:bg-forest group-hover:text-white transition-colors">
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>
                </Link>
              </div>
            </div>

            {/* Right Photography Presentation */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                <div className="relative rounded-2xl overflow-hidden border border-sand shadow-card bg-ivory aspect-[4/5]">
                  <img
                    src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=85"
                    alt="Refined contemporary Indian residential architecture"
                    className="w-full h-full object-cover"
                    loading="eager"
                  />

                  {/* Floating Trust Card on Image */}
                  <div className="absolute bottom-5 left-5 right-5 p-4 rounded-heritage bg-white/95 backdrop-blur-sm border border-sand shadow-card">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-forest/15 text-forest flex items-center justify-center shrink-0">
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-graphite">{t('brand.officialVerification')}</p>
                        <p className="text-[11px] text-muted">{t('brand.dpdpCompliant')}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Clean Framing Divider */}
      <div className="max-w-7xl mx-auto px-4">
        <div className="brass-rule" />
      </div>

      {/* 2. POPULAR LAUNCH REGIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <span className="text-xs font-bold text-brass-text uppercase tracking-widest block mb-1">{t('nav.approvedRegions')}</span>
            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-walnut">
              {t('hero.popularLocationsTitle')}
            </h2>
            <p className="text-xs sm:text-sm text-muted mt-1">
              {t('hero.popularLocationsSubtitle')}
            </p>
          </div>
          <Link to="/map" className="btn-secondary text-xs self-start sm:self-auto">
            <Compass className="w-3.5 h-3.5 text-forest" />
            <span>{t('nav.mapSearch')}</span>
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {LAUNCH_REGIONS.map((region) => (
            <Link
              key={region.code}
              to={`/search?state=${encodeURIComponent(region.name)}`}
              className="p-5 bg-white rounded-heritage-lg border border-sand hover:border-forest/50 hover:shadow-card transition-all group flex flex-col justify-between"
            >
              <div>
                <span className="text-[10px] font-bold text-brass-text uppercase tracking-wider block">
                  {region.code}
                </span>
                <h3 className="font-serif font-bold text-base text-walnut group-hover:text-forest transition-colors mt-1">
                  {translateStateName(region.name, lang)}
                </h3>
              </div>
              <div className="pt-4 mt-3 border-t border-sand flex items-center justify-between text-[11px] text-muted">
                <span>{region.cities.length} {t('search.cityLabel')}</span>
                <ChevronRight className="w-3.5 h-3.5 text-brass group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. EXPLORE BY PROPERTY TYPE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold text-brass-text uppercase tracking-widest block mb-1">{t('nav.propertyTypes')}</span>
          <h2 className="text-2xl sm:text-3xl font-bold font-serif text-walnut">
            {t('hero.exploreByTypeTitle')}
          </h2>
          <p className="text-xs sm:text-sm text-muted mt-2">
            {t('hero.exploreByTypeSubtitle')}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/search?category=${cat.id}`}
              className="group block bg-white rounded-xl overflow-hidden border border-sand hover:border-forest/40 shadow-subtle hover:shadow-card transition-all duration-300 text-center"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-ivory">
                <img
                  src={cat.img}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-deepGreen/60 via-transparent to-transparent opacity-80 group-hover:opacity-60 transition-opacity" />
              </div>
              <div className="p-3.5">
                <h3 className="font-serif font-bold text-sm sm:text-base text-walnut group-hover:text-forest transition-colors">
                  {cat.name}
                </h3>
                <p className="text-[11px] text-muted mt-0.5">{cat.count}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. FEATURED VERIFIED PROPERTIES (REAL API DATA) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <span className="text-xs font-bold text-forest uppercase tracking-widest block mb-1">{t('hero.activeListings')}</span>
            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-walnut">
              {t('hero.featuredTitle')}
            </h2>
            <p className="text-xs sm:text-sm text-muted mt-1">
              {t('hero.featuredSubtitle')}
            </p>
          </div>
          <Link to="/search" className="btn-primary text-xs self-start sm:self-auto flex items-center gap-1.5">
            <span>{t('common.viewAll')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-96 bg-white rounded-heritage-lg border border-sand p-4 animate-pulse space-y-4">
                <div className="h-48 bg-sand rounded-heritage" />
                <div className="h-4 bg-sand rounded w-3/4" />
                <div className="h-4 bg-sand rounded w-1/2" />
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
          <div className="text-center py-12 bg-white rounded-heritage-lg border border-sand p-8">
            <Building2 className="w-12 h-12 text-brass mx-auto mb-3" />
            <h3 className="font-serif font-bold text-base text-walnut">No properties found</h3>
            <p className="text-xs text-muted mt-1">Expand your search or check other regions.</p>
          </div>
        )}
      </section>

      {/* 5. INTERACTIVE MAP PREVIEW CALLOUT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-heritage-xl border border-sand p-6 sm:p-10 shadow-card grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <span className="badge-verified">{t('search.verifiedDiscovery')}</span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-walnut">
              {t('map.title')}
            </h2>
            <p className="text-sm text-muted leading-relaxed">
              {t('map.subtitle')}
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link to="/map" className="btn-primary text-xs sm:text-sm">
                <MapPin className="w-4 h-4" />
                <span>{t('nav.mapSearch')}</span>
              </Link>
              <button onClick={handleUseMyLocation} className="btn-secondary text-xs sm:text-sm">
                <LocateFixed className="w-4 h-4 text-forest" />
                <span>{t('nav.nearMe')}</span>
              </button>
            </div>
          </div>
          <div className="lg:col-span-6">
            <Link to="/map" className="block relative rounded-heritage-lg overflow-hidden border border-sand shadow-subtle group">
              <img
                src="https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=800&q=80"
                alt={t('map.title')}
                className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-deepGreen/40 backdrop-blur-[1px] flex items-center justify-center">
                <div className="bg-white/95 px-5 py-3 rounded-heritage shadow-card flex items-center gap-2 text-forest font-bold text-sm">
                  <Compass className="w-4 h-4 text-brass" />
                  <span>{t('map.title')}</span>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 6. HOW GRIHA SAATHI WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold text-brass-text uppercase tracking-widest block mb-1">{t('brand.tagline')}</span>
          <h2 className="text-2xl sm:text-3xl font-bold font-serif text-walnut">
            {t('hero.howItWorksTitle')}
          </h2>
          <p className="text-xs sm:text-sm text-muted mt-2">
            {t('brand.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((st) => (
            <div key={st.num} className="bg-white p-6 rounded-heritage-lg border border-sand shadow-subtle hover:border-forest/40 transition-all flex flex-col justify-between">
              <div>
                <span className="font-serif text-2xl font-bold text-brass block mb-2">{st.num}</span>
                <h3 className="font-serif font-bold text-base text-walnut mb-2">{st.title}</h3>
                <p className="text-xs text-muted leading-relaxed">{st.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. WHY CHOOSE GRIHA SAATHI — TRUTHFUL CLAIMS ONLY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-ivory rounded-heritage-xl p-8 sm:p-12 border border-sand shadow-subtle">
          <div className="max-w-3xl mx-auto text-center space-y-4 mb-10">
            <span className="text-xs font-bold text-forest uppercase tracking-widest">{t('footer.trustCompliance')}</span>
            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-walnut">
              {t('brand.welcome')}
            </h2>
            <p className="text-xs sm:text-sm text-muted leading-relaxed">
              {t('verification.disclaimer')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-5 rounded-heritage-lg border border-sand shadow-subtle space-y-2">
              <div className="w-10 h-10 rounded-heritage bg-forest/10 text-forest flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-serif font-bold text-base text-walnut">{t('brand.officialVerification')}</h3>
              <p className="text-xs text-muted leading-relaxed">
                {t('verification.subtitle')}
              </p>
            </div>

            <div className="bg-white p-5 rounded-heritage-lg border border-sand shadow-subtle space-y-2">
              <div className="w-10 h-10 rounded-heritage bg-terracotta/10 text-terracotta flex items-center justify-center">
                <Scale className="w-5 h-5" />
              </div>
              <h3 className="font-serif font-bold text-base text-walnut">{t('hero.transparentNegotiation')}</h3>
              <p className="text-xs text-muted leading-relaxed">
                {t('hero.step3Desc')}
              </p>
            </div>

            <div className="bg-white p-5 rounded-heritage-lg border border-sand shadow-subtle space-y-2">
              <div className="w-10 h-10 rounded-heritage bg-brass/15 text-brass-text flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="font-serif font-bold text-base text-walnut">{t('brand.dpdpCompliant')}</h3>
              <p className="text-xs text-muted leading-relaxed">
                {t('property.approxLocationNotice')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. LANDLORD PROMOTION CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-deepGreen rounded-heritage-xl p-8 sm:p-12 text-ivory relative overflow-hidden shadow-card border border-deepGreen">
          <div className="relative z-10 max-w-2xl space-y-4">
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-brass text-deepGreen inline-block">
              {t('footer.listPropertyFree')}
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-ivory leading-tight">
              {t('landlord.createListingTitle')}
            </h2>
            <p className="text-sm sm:text-base text-ivory/80 leading-relaxed font-sans">
              {t('hero.subtitle')}
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link to={isAuthenticated ? '/landlord/create-listing' : '/get-started#account-selection'} className="btn-brass btn-lg font-bold">
                {t('nav.listProperty')}
              </Link>
              <Link to="/help" className="btn-secondary btn-lg !bg-white/10 !text-white !border-white/20 hover:!bg-white/20">
                {t('nav.help')}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
