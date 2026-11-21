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
  Users,
} from 'lucide-react';

export function HomePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [featuredProperties, setFeaturedProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedState, setSelectedState] = useState('');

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
    if (searchQuery.trim()) params.append('locality', searchQuery.trim());
    if (selectedState) params.append('state', selectedState);
    navigate(`/search?${params.toString()}`);
  };

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-forest-dark via-forest to-forest-light text-ivory pt-16 pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Subtle Heritage Geometric Watermark Background */}
        <div className="absolute inset-0 opacity-5 pointer-events-none flex items-center justify-center">
          <svg className="w-[800px] h-[800px]" viewBox="0 0 100 100" fill="currentColor">
            <polygon points="50 0, 100 50, 50 100, 0 50" />
            <circle cx="50" cy="50" r="35" />
          </svg>
        </div>

        <div className="relative max-w-5xl mx-auto text-center space-y-6">
          {/* Launch Region Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold bg-white/10 text-gold border border-gold/30 backdrop-blur-sm shadow-sm">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t('hero.badge')}</span>
          </div>

          {/* Heading */}
          <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-ivory leading-tight max-w-4xl mx-auto">
            {t('hero.title')}
          </h1>

          <p className="text-sm sm:text-lg text-ivory/85 max-w-2xl mx-auto font-sans leading-relaxed">
            {t('brand.subtitle')}
          </p>

          {/* Search Box */}
          <div className="pt-4 max-w-3xl mx-auto">
            <form
              onSubmit={handleSearch}
              className="bg-white p-2.5 sm:p-3 rounded-heritage-xl shadow-elevated border border-softgrey-border flex flex-col sm:flex-row gap-2.5"
            >
              <div className="flex-1 flex items-center gap-2.5 px-3 py-2 bg-ivory rounded-heritage">
                <Search className="w-5 h-5 text-emerald shrink-0" />
                <input
                  type="text"
                  placeholder={t('hero.searchPlaceholder')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent text-charcoal placeholder-charcoal-muted/70 text-sm outline-none font-medium"
                />
              </div>

              <div className="sm:w-48">
                <select
                  value={selectedState}
                  onChange={(e) => setSelectedState(e.target.value)}
                  className="w-full px-3 py-2.5 bg-ivory text-charcoal text-xs font-semibold rounded-heritage border-0 outline-none h-full min-h-[44px]"
                >
                  <option value="">All 5 Regions</option>
                  {LAUNCH_REGIONS.map((r) => (
                    <option key={r.code} value={r.name}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <button type="submit" className="btn-gold whitespace-nowrap text-sm px-6 py-3">
                {t('hero.searchButton')}
              </button>
            </form>
          </div>

          {/* Value Pillars */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-8 max-w-4xl mx-auto text-left">
            <div className="p-4 rounded-heritage bg-white/10 backdrop-blur-sm border border-white/15 flex items-start gap-3">
              <ShieldCheck className="w-6 h-6 text-gold shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-bold text-ivory">Assisted Police Verification</h2>
                <p className="text-xs text-ivory/70 mt-1">DPDP Act 2023 compliant dossiers with official state portal reference tracking.</p>
              </div>
            </div>

            <div className="p-4 rounded-heritage bg-white/10 backdrop-blur-sm border border-white/15 flex items-start gap-3">
              <Scale className="w-6 h-6 text-gold shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-bold text-ivory">Recorded Rent Negotiations</h2>
                <p className="text-xs text-ivory/70 mt-1">Make and receive structured counteroffers with atomic deal creation.</p>
              </div>
            </div>

            <div className="p-4 rounded-heritage bg-white/10 backdrop-blur-sm border border-white/15 flex items-start gap-3">
              <FileCheck2 className="w-6 h-6 text-gold shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-bold text-ivory">Draft Agreements & Guidance</h2>
                <p className="text-xs text-ivory/70 mt-1">State-specific stamp duty and registration guidelines with draft generators.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Launch Regions Exploration */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold font-display text-forest">
              Explore Launch Regions
            </h2>
            <p className="text-xs sm:text-sm text-charcoal-muted mt-1">
              Currently active with verified listings and police verification procedures
            </p>
          </div>
          <Link to="/map" className="btn-secondary text-xs">
            Open Map View
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {LAUNCH_REGIONS.map((region) => (
            <Link
              key={region.code}
              to={`/search?state=${encodeURIComponent(region.name)}`}
              className="p-4 bg-white rounded-heritage border border-softgrey-border hover:border-emerald hover:shadow-card transition-all group flex flex-col justify-between"
            >
              <div>
                <span className="text-[11px] font-bold text-emerald uppercase tracking-wider">
                  Region Code: {region.code}
                </span>
                <h3 className="font-bold text-sm sm:text-base text-charcoal group-hover:text-forest transition-colors mt-1">
                  {region.name}
                </h3>
              </div>
              <p className="text-[11px] text-charcoal-muted mt-3">
                {region.cities.length} Primary Cities Supported
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Properties Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold font-display text-forest">
              Featured Verified Homes
            </h2>
            <p className="text-sm text-charcoal-muted mt-1">
              Handpicked verified properties with transparent pricing and direct landlord connection
            </p>
          </div>
          <Link to="/search" className="btn-primary text-xs flex items-center gap-1.5">
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-96 bg-softgrey animate-pulse rounded-heritage-lg" />
            ))}
          </div>
        ) : featuredProperties.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProperties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-heritage-lg border border-softgrey-border p-8">
            <Building2 className="w-12 h-12 text-charcoal-muted mx-auto mb-3" />
            <h3 className="text-base font-bold text-forest">No listings currently match</h3>
            <p className="text-xs text-charcoal-muted mt-1">Check back shortly or expand search parameters.</p>
          </div>
        )}
      </section>

      {/* Trust & Dual Role Callout */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-forest rounded-heritage-xl p-8 sm:p-12 text-ivory relative overflow-hidden shadow-elevated">
          <div className="relative z-10 max-w-2xl space-y-4">
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-gold text-forest-dark inline-block">
              Unified Digital Ecosystem
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-ivory">
              Are You a Landlord in North India?
            </h2>
            <p className="text-sm sm:text-base text-ivory/80 leading-relaxed">
              List your property in under 10 minutes, manage renter enquiries from a unified dashboard, negotiate rent securely, and initiate legally assisted police verification.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link to="/landlord/create-listing" className="btn-gold text-sm px-6 py-3">
                List Property for Free
              </Link>
              <Link to="/help" className="btn-secondary text-sm px-6 py-3 bg-white/10 text-ivory border-white/20 hover:bg-white/20">
                Learn About Verification
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;

