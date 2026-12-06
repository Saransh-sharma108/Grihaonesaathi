import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import NavigationDropdown from './NavigationDropdown';
import { LAUNCH_REGIONS } from '../../constants/regions';
import {
  Home,
  Search,
  MapPin,
  PlusCircle,
  HelpCircle,
  Building2,
  Sparkles,
  Compass,
  LocateFixed,
  ShieldCheck,
  FileText,
  ChevronRight,
  ExternalLink,
  Layers,
  HomeIcon,
  Tag
} from 'lucide-react';

const CATEGORIES = [
  { id: 'APARTMENT', name: 'Apartments', desc: 'Flats & Highrises' },
  { id: 'INDEPENDENT_HOUSE', name: 'Independent Houses', desc: 'Villas & Kothis' },
  { id: 'PG', name: 'PG Accommodations', desc: 'Paying Guest & Meals' },
  { id: 'ROOM', name: 'Private Rooms', desc: 'Single & Attached Bath' },
  { id: 'STUDIO', name: 'Studio Flats', desc: 'Compact 1 RK' },
];

export function CommandBar() {
  const { t } = useTranslation();
  const location = useLocation();
  const { isAuthenticated, activeRole } = useAuth();

  const isHomeActive = location.pathname === '/';
  const isSearchActive = location.pathname.startsWith('/search') || location.pathname.startsWith('/properties');
  const isMapActive = location.pathname === '/map' || location.pathname === '/nearby';
  const isHelpActive = location.pathname === '/help';

  const listPropertyPath = isAuthenticated
    ? (activeRole === 'LANDLORD' ? '/landlord/create-listing' : '/landlord/create-listing')
    : '/get-started#account-selection';

  return (
    <nav className="hidden lg:flex items-center" aria-label="Command Bar Navigation">
      {/* Continuous Architectural Segmented Navigation Track */}
      <div className="inline-flex items-center p-1 rounded-full bg-sand/60 border border-sand shadow-xs gap-0.5">
        
        {/* 1. HOME */}
        <Link
          to="/"
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs transition-all duration-200 select-none ${
            isHomeActive
              ? 'bg-white text-forest shadow-xs font-bold'
              : 'text-graphite hover:text-forest hover:bg-white/60 font-medium'
          }`}
        >
          {isHomeActive && <span className="w-1.5 h-1.5 rounded-full bg-brass shrink-0 animate-fade-in" />}
          <Home className={`w-3.5 h-3.5 shrink-0 ${isHomeActive ? 'text-forest' : 'text-muted'}`} />
          <span>{t('nav.home', 'Home')}</span>
        </Link>

        {/* 2. FIND PROPERTY DROPDOWN */}
        <NavigationDropdown
          label={t('nav.findProperty', 'Find Property')}
          icon={Search}
          to="/search"
          isActive={isSearchActive}
        >
          {({ close }) => (
            <div className="w-[420px] p-2 space-y-3">
              {/* Primary Direct Link */}
              <Link
                to="/search"
                onClick={close}
                className="flex items-center justify-between p-2.5 rounded-heritage bg-forest/5 hover:bg-forest/10 border border-forest/20 text-forest transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Search className="w-4 h-4 text-forest" />
                  <span className="font-bold text-xs">Browse All Verified Properties</span>
                </div>
                <div className="flex items-center gap-1 text-[11px] font-semibold text-brass-text">
                  <span>Explore Catalog</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </Link>

              {/* Categories */}
              <div>
                <span className="text-[10px] font-bold text-brass-text uppercase tracking-wider px-1 block mb-1.5 flex items-center gap-1">
                  <Tag className="w-3 h-3 text-brass" />
                  Property Types
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {CATEGORIES.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/search?category=${cat.id}`}
                      onClick={close}
                      className="p-2 rounded-heritage bg-ivory/60 hover:bg-ivory hover:border-forest/30 border border-sand/60 transition-colors block text-left"
                    >
                      <span className="font-serif font-bold text-xs text-walnut block hover:text-forest">
                        {cat.name}
                      </span>
                      <span className="text-[10px] text-muted">{cat.desc}</span>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Launch Regions */}
              <div className="pt-2 border-t border-sand">
                <span className="text-[10px] font-bold text-forest uppercase tracking-wider px-1 block mb-1.5 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-forest" />
                  Key Launch States
                </span>
                <div className="flex flex-wrap gap-1">
                  {LAUNCH_REGIONS.map((r) => (
                    <Link
                      key={r.code}
                      to={`/search?state=${encodeURIComponent(r.name)}`}
                      onClick={close}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-sand hover:border-forest/40 hover:bg-forest/5 text-[11px] font-semibold text-graphite transition-colors"
                    >
                      <span>{r.name}</span>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Authenticated Saved Link */}
              {isAuthenticated && (
                <div className="pt-2 border-t border-sand">
                  <Link
                    to="/renter/saved"
                    onClick={close}
                    className="flex items-center justify-between p-2 rounded-heritage hover:bg-ivory text-xs text-graphite hover:text-forest transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <Sparkles className="w-3.5 h-3.5 text-brass" />
                      <span>My Saved Shortlist</span>
                    </span>
                    <ChevronRight className="w-3 h-3 text-sand-dark" />
                  </Link>
                </div>
              )}
            </div>
          )}
        </NavigationDropdown>

        {/* 3. MAP SEARCH DROPDOWN */}
        <NavigationDropdown
          label={t('nav.mapSearch', 'Map Search')}
          icon={MapPin}
          to="/map"
          isActive={isMapActive}
        >
          {({ close }) => (
            <div className="w-72 p-2 space-y-2">
              <Link
                to="/map"
                onClick={close}
                className="flex items-start gap-2.5 p-2.5 rounded-heritage hover:bg-ivory border border-transparent hover:border-sand transition-colors"
              >
                <div className="w-8 h-8 rounded-heritage bg-forest text-white flex items-center justify-center shrink-0">
                  <Compass className="w-4 h-4 text-brass" />
                </div>
                <div>
                  <span className="font-serif font-bold text-xs text-walnut block">Interactive Map View</span>
                  <span className="text-[11px] text-muted leading-tight block">
                    Pan, zoom & filter properties on the synchronized map
                  </span>
                </div>
              </Link>

              <Link
                to="/nearby"
                onClick={close}
                className="flex items-start gap-2.5 p-2.5 rounded-heritage hover:bg-ivory border border-transparent hover:border-sand transition-colors"
              >
                <div className="w-8 h-8 rounded-heritage bg-forest/10 text-forest flex items-center justify-center shrink-0">
                  <LocateFixed className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-serif font-bold text-xs text-walnut block">Proximity Radar (Near Me)</span>
                  <span className="text-[11px] text-muted leading-tight block">
                    Detect homes within 10km to 50km of your device GPS
                  </span>
                </div>
              </Link>
            </div>
          )}
        </NavigationDropdown>

        {/* 4. PROMINENT LIST PROPERTY ACTION */}
        <Link
          to={listPropertyPath}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-forest text-white hover:bg-forest-deep shadow-xs transition-all duration-200 ml-0.5 group cursor-pointer"
        >
          <PlusCircle className="w-3.5 h-3.5 text-brass group-hover:rotate-90 transition-transform duration-300" />
          <span>{t('nav.listProperty', 'List Property')}</span>
        </Link>

        {/* 5. HELP DROPDOWN */}
        <NavigationDropdown
          label={t('nav.help', 'Help')}
          icon={HelpCircle}
          to="/help"
          isActive={isHelpActive}
        >
          {({ close }) => (
            <div className="w-80 p-2 space-y-2">
              <Link
                to="/help"
                onClick={close}
                className="flex items-start gap-2.5 p-2.5 rounded-heritage hover:bg-ivory border border-transparent hover:border-sand transition-colors"
              >
                <div className="w-8 h-8 rounded-heritage bg-forest/10 text-forest flex items-center justify-center shrink-0">
                  <HelpCircle className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-serif font-bold text-xs text-walnut block">Help & Support Centre</span>
                  <span className="text-[11px] text-muted leading-tight block">
                    Step-by-step guidance for renters and property owners
                  </span>
                </div>
              </Link>

              <Link
                to="/help"
                onClick={close}
                className="flex items-start gap-2.5 p-2.5 rounded-heritage hover:bg-ivory border border-transparent hover:border-sand transition-colors"
              >
                <div className="w-8 h-8 rounded-heritage bg-forest/10 text-forest flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4 text-forest" />
                </div>
                <div>
                  <span className="font-serif font-bold text-xs text-walnut block">State Police Verification</span>
                  <span className="text-[11px] text-muted leading-tight block">
                    Official state police portal directory & DPDP 2023 compliance
                  </span>
                </div>
              </Link>
            </div>
          )}
        </NavigationDropdown>
      </div>
    </nav>
  );
}

export default CommandBar;

