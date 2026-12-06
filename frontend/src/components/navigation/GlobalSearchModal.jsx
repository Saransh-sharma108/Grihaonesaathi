import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api } from '../../services/api';
import { formatINR } from '../../constants/theme';
import { LAUNCH_REGIONS } from '../../constants/regions';
import {
  translateCategory,
  translateStateName,
  buildLocalizedPropertyHeadline,
} from '../../i18n/propertyTranslator';
import {
  Search,
  X,
  MapPin,
  Building2,
  Clock,
  ArrowRight,
  Sparkles,
  Compass,
  PlusCircle,
  HelpCircle,
  ShieldCheck,
  Scale,
  FileText,
  CornerDownLeft,
  ChevronRight,
  TrendingUp,
  Tag
} from 'lucide-react';

const RECENT_SEARCHES_KEY = 'gs_recent_searches';
const MAX_RECENT = 5;

const QUICK_PAGE_DEFS = [
  { labelKey: 'command.pageExplore', path: '/search', icon: Search, categoryKey: 'command.catDiscovery' },
  { labelKey: 'command.pageMap', path: '/map', icon: Compass, categoryKey: 'command.catDiscovery' },
  { labelKey: 'command.pageNearby', path: '/nearby', icon: MapPin, categoryKey: 'command.catDiscovery' },
  { labelKey: 'command.pageCreateListing', path: '/landlord/create-listing', icon: PlusCircle, categoryKey: 'command.catLandlord' },
  { labelKey: 'command.pageSaved', path: '/renter/saved', icon: Sparkles, categoryKey: 'command.catRenter' },
  { labelKey: 'command.pageNegotiations', path: '/renter/negotiations', icon: Scale, categoryKey: 'command.catAgreements' },
  { labelKey: 'command.pageDeals', path: '/renter/deals', icon: FileText, categoryKey: 'command.catAgreements' },
  { labelKey: 'command.pageVerification', path: '/renter/verification', icon: ShieldCheck, categoryKey: 'command.catTrust' },
  { labelKey: 'command.pageHelp', path: '/help', icon: HelpCircle, categoryKey: 'command.catSupport' },
];

const PROPERTY_CATEGORY_DEFS = [
  { id: 'APARTMENT', descKey: 'command.descApartment' },
  { id: 'INDEPENDENT_HOUSE', descKey: 'command.descHouse' },
  { id: 'PG', descKey: 'command.descPg' },
  { id: 'ROOM', descKey: 'command.descRoom' },
  { id: 'STUDIO', descKey: 'command.descStudio' },
  { id: 'SHARED', descKey: 'command.descShared' },
];

export function GlobalSearchModal({ isOpen, onClose }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const resultsContainerRef = useRef(null);

  const QUICK_PAGES = useMemo(
    () =>
      QUICK_PAGE_DEFS.map((p) => ({
        ...p,
        label: t(p.labelKey),
        category: t(p.categoryKey),
      })),
    [t]
  );

  const PROPERTY_CATEGORIES = useMemo(
    () =>
      PROPERTY_CATEGORY_DEFS.map((c) => ({
        ...c,
        name: translateCategory(c.id, lang),
        desc: t(c.descKey),
      })),
    [t, lang]
  );

  const [query, setQuery] = useState('');
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Load recent searches on mount / open
  useEffect(() => {
    if (isOpen) {
      try {
        const stored = JSON.parse(localStorage.getItem(RECENT_SEARCHES_KEY) || '[]');
        setRecentSearches(stored);
      } catch {
        setRecentSearches([]);
      }
      setQuery('');
      setProperties([]);
      setSelectedIndex(0);
      // Auto focus input
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  // Debounced API property search
  useEffect(() => {
    if (!query.trim()) {
      setProperties([]);
      setLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.searchProperties({ q: query.trim(), limit: 5 });
        if (res.success && res.data) {
          setProperties(res.data);
        } else {
          setProperties([]);
        }
      } catch (err) {
        console.warn('Command search query error:', err);
        setProperties([]);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  const saveRecentSearch = (term) => {
    if (!term || !term.trim()) return;
    const trimmed = term.trim();
    const updated = [trimmed, ...recentSearches.filter((s) => s.toLowerCase() !== trimmed.toLowerCase())].slice(0, MAX_RECENT);
    setRecentSearches(updated);
    try {
      localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
    } catch {}
  };

  const removeRecentSearch = (e, term) => {
    e.stopPropagation();
    const updated = recentSearches.filter((s) => s !== term);
    setRecentSearches(updated);
    try {
      localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
    } catch {}
  };

  const clearAllRecent = () => {
    setRecentSearches([]);
    localStorage.removeItem(RECENT_SEARCHES_KEY);
  };

  const handleSelectPage = (path, label) => {
    if (label) saveRecentSearch(label);
    onClose();
    navigate(path);
  };

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;
    saveRecentSearch(query);
    onClose();
    navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  // Keyboard navigation through flat items
  const flatItems = query.trim()
    ? [
        ...properties.map((p) => ({ type: 'PROPERTY', data: p })),
        ...QUICK_PAGES.filter((p) => p.label.toLowerCase().includes(query.toLowerCase())).map((p) => ({
          type: 'PAGE',
          data: p,
        })),
        ...LAUNCH_REGIONS.filter((r) => r.name.toLowerCase().includes(query.toLowerCase())).map((r) => ({
          type: 'REGION',
          data: r,
        })),
      ]
    : [];

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (flatItems.length ? (prev + 1) % flatItems.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (flatItems.length ? (prev - 1 + flatItems.length) % flatItems.length : 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (flatItems.length > 0 && flatItems[selectedIndex]) {
          const item = flatItems[selectedIndex];
          if (item.type === 'PROPERTY') {
            saveRecentSearch(item.data.title);
            onClose();
            navigate(`/properties/${item.data.id}`);
          } else if (item.type === 'PAGE') {
            saveRecentSearch(item.data.label);
            onClose();
            navigate(item.data.path);
          } else if (item.type === 'REGION') {
            saveRecentSearch(item.data.name);
            onClose();
            navigate(`/search?state=${encodeURIComponent(item.data.name)}`);
          }
        } else if (query.trim()) {
          handleSearchSubmit();
        }
      }
    },
    [flatItems, selectedIndex, query, onClose, navigate]
  );

  useEffect(() => {
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, handleKeyDown]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-14 sm:pt-20 px-3 sm:px-4 animate-fade-in">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-deepGreen/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Command Dialogue Container */}
      <div
        className="relative w-full max-w-2xl bg-white rounded-heritage-xl border border-sand shadow-modal overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
        aria-label={t('command.ariaLabel')}
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-sand bg-ivory/50">
          <Search className="w-5 h-5 text-forest shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder={t('command.placeholder')}
            className="w-full bg-transparent text-graphite placeholder-muted text-sm sm:text-base outline-none font-medium"
          />
          {loading && (
            <div className="w-4 h-4 border-2 border-forest border-t-brass rounded-full animate-spin shrink-0" />
          )}
          {query && !loading && (
            <button
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              className="p-1 text-muted hover:text-walnut transition-colors cursor-pointer"
              aria-label={t('command.clearAria')}
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-white border border-sand text-[10px] font-semibold text-muted font-mono shadow-xs">
            ESC
          </kbd>
        </div>

        {/* Scrollable Results Area */}
        <div
          ref={resultsContainerRef}
          className="flex-1 overflow-y-auto p-3 sm:p-4 divide-y divide-sand/60 space-y-4"
        >
          {/* Query Active: Live Results */}
          {query.trim() ? (
            <div className="space-y-4">
              {/* 1. Live Property Matches */}
              {properties.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between px-2 text-[11px] font-bold text-forest uppercase tracking-wider">
                    <span>{t('command.verifiedResidences', { count: properties.length })}</span>
                    <span className="text-muted lowercase">{t('command.pressEnter')}</span>
                  </div>
                  <div className="space-y-1">
                    {properties.map((p, idx) => {
                      const isSelected = selectedIndex === idx;
                      return (
                        <div
                          key={p.id}
                          onClick={() => {
                            saveRecentSearch(p.title);
                            onClose();
                            navigate(`/properties/${p.id}`);
                          }}
                          className={`flex items-center justify-between p-2.5 rounded-heritage border transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-forest/10 border-forest/40 shadow-xs'
                              : 'bg-white border-sand hover:bg-ivory hover:border-forest/30'
                          }`}
                        >
                          <div className="flex items-center gap-3 overflow-hidden">
                            <div className="w-12 h-12 rounded-heritage overflow-hidden bg-sand shrink-0">
                              <img
                                src={p.primaryImage || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=200&q=80'}
                                alt=""
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="overflow-hidden">
                              <div className="flex items-center gap-2">
                                <span className="font-serif font-bold text-xs sm:text-sm text-walnut truncate">
                                  {lang === 'en' ? p.title : buildLocalizedPropertyHeadline(p, lang)}
                                </span>
                                {p.isVerified && (
                                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-forest text-white shrink-0">
                                    <ShieldCheck className="w-2.5 h-2.5" /> {t('verification.PROPERTY_VERIFIED')}
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-muted flex items-center gap-1 mt-0.5 truncate">
                                <MapPin className="w-3 h-3 text-forest shrink-0" />
                                <span>{p.locality ? `${p.locality}, ${p.city || ''}` : p.city || 'North India'}</span>
                                <span>•</span>
                                <span>{translateCategory(p.category, lang)}</span>
                              </p>
                            </div>
                          </div>
                          <div className="text-right shrink-0 pl-2">
                            <span className="font-serif font-bold text-xs sm:text-sm text-forest block">
                              {formatINR(p.monthlyRentRupees || (p.monthlyRentPaise ? p.monthlyRentPaise / 100 : 0))}
                            </span>
                            <span className="text-[10px] text-muted">{t('property.perMonth')}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 2. Direct Query Action */}
              <div className="pt-2">
                <button
                  onClick={handleSearchSubmit}
                  className="w-full flex items-center justify-between p-3 rounded-heritage bg-forest text-white hover:bg-forest-deep transition-all font-semibold text-xs sm:text-sm shadow-subtle cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <Search className="w-4 h-4 text-brass" />
                    <span>{t('command.searchAllFor', { query })}</span>
                  </div>
                  <div className="flex items-center gap-1 text-brass text-xs">
                    <span>{t('command.exploreResults')}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </button>
              </div>

              {/* 3. Matching Launch Regions */}
              {LAUNCH_REGIONS.filter((r) => r.name.toLowerCase().includes(query.toLowerCase())).length > 0 && (
                <div className="space-y-1.5 pt-2">
                  <span className="text-[11px] font-bold text-brass-text uppercase tracking-wider px-2 block">
                    {t('command.matchingRegions')}
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {LAUNCH_REGIONS.filter((r) => r.name.toLowerCase().includes(query.toLowerCase())).map((reg) => (
                      <button
                        key={reg.code}
                        onClick={() => {
                          saveRecentSearch(reg.name);
                          onClose();
                          navigate(`/search?state=${encodeURIComponent(reg.name)}`);
                        }}
                        className="flex items-center justify-between p-2.5 rounded-heritage bg-white border border-sand hover:border-forest/40 hover:bg-ivory text-left transition-colors cursor-pointer"
                      >
                        <div>
                          <span className="font-serif font-bold text-xs text-walnut block">{translateStateName(reg.name, lang)}</span>
                          <span className="text-[10px] text-muted">{reg.cities.join(', ')}</span>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-brass" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Empty result state */}
              {!loading && properties.length === 0 && (
                <div className="text-center py-8">
                  <Building2 className="w-8 h-8 text-brass mx-auto mb-2 opacity-60" />
                  <p className="font-serif font-bold text-sm text-walnut">{t('command.noMatchTitle', { query })}</p>
                  <p className="text-xs text-muted mt-1 max-w-sm mx-auto">
                    {t('command.noMatchDesc')}
                  </p>
                </div>
              )}
            </div>
          ) : (
            /* Query Empty: Command Center Hub */
            <div className="space-y-5">
              {/* Recent Searches */}
              {recentSearches.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-[11px] font-bold text-brass-text uppercase tracking-wider flex items-center gap-1.5">
                      <Clock className="w-3 h-3 text-brass" />
                      {t('command.recentSearches')}
                    </span>
                    <button
                      onClick={clearAllRecent}
                      className="text-[11px] text-muted hover:text-walnut transition-colors cursor-pointer"
                    >
                      {t('command.clear')}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {recentSearches.map((term) => (
                      <span
                        key={term}
                        onClick={() => setQuery(term)}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-ivory border border-sand hover:border-forest/40 hover:bg-white text-xs text-graphite transition-all cursor-pointer group"
                      >
                        <Search className="w-3 h-3 text-muted group-hover:text-forest" />
                        <span>{term}</span>
                        <X
                          onClick={(e) => removeRecentSearch(e, term)}
                          className="w-3 h-3 text-muted hover:text-rose-600 transition-colors ml-0.5"
                        />
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick Navigation Commands */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-forest uppercase tracking-wider px-1 block flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-brass" />
                  {t('command.navigation')}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {QUICK_PAGES.map((page) => {
                    const Icon = page.icon;
                    return (
                      <button
                        key={page.path}
                        onClick={() => handleSelectPage(page.path, page.label)}
                        className="flex items-center justify-between p-2 rounded-heritage bg-white border border-sand hover:border-forest/40 hover:bg-ivory text-left transition-all cursor-pointer group"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-heritage bg-forest/10 text-forest flex items-center justify-center shrink-0 group-hover:bg-forest group-hover:text-white transition-colors">
                            <Icon className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <span className="font-semibold text-xs text-walnut block group-hover:text-forest transition-colors">
                              {page.label}
                            </span>
                            <span className="text-[10px] text-muted">{page.category}</span>
                          </div>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-sand-dark group-hover:translate-x-0.5 transition-transform" />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Popular Categories */}
              <div className="space-y-2 pt-2">
                <span className="text-[11px] font-bold text-brass-text uppercase tracking-wider px-1 block flex items-center gap-1.5">
                  <Tag className="w-3 h-3 text-brass" />
                  {t('command.browseByType')}
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {PROPERTY_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => {
                        saveRecentSearch(cat.name);
                        onClose();
                        navigate(`/search?category=${cat.id}`);
                      }}
                      className="p-2.5 rounded-heritage bg-white border border-sand hover:border-forest/40 hover:bg-ivory text-left transition-all cursor-pointer group"
                    >
                      <span className="font-serif font-bold text-xs text-walnut group-hover:text-forest block">
                        {cat.name}
                      </span>
                      <span className="text-[10px] text-muted mt-0.5 block">{cat.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Launch Regions */}
              <div className="space-y-2 pt-2">
                <span className="text-[11px] font-bold text-forest uppercase tracking-wider px-1 block flex items-center gap-1.5">
                  <Compass className="w-3 h-3 text-brass" />
                  {t('command.launchRegions')}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {LAUNCH_REGIONS.map((reg) => (
                    <button
                      key={reg.code}
                      onClick={() => {
                        saveRecentSearch(reg.name);
                        onClose();
                        navigate(`/search?state=${encodeURIComponent(reg.name)}`);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-sand hover:border-forest/40 hover:bg-ivory text-xs font-semibold text-graphite transition-all cursor-pointer"
                    >
                      <MapPin className="w-3 h-3 text-forest" />
                      <span>{translateStateName(reg.name, lang)}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Guidance Bar */}
        <div className="px-4 py-2.5 bg-ivory border-t border-sand flex items-center justify-between text-[11px] text-muted">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white border border-sand font-mono text-[9px] shadow-xs">↑</kbd>
              <kbd className="px-1.5 py-0.5 rounded bg-white border border-sand font-mono text-[9px] shadow-xs">↓</kbd>
              <span>{t('command.toNavigate')}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white border border-sand font-mono text-[9px] shadow-xs">↵</kbd>
              <span>{t('command.toSelect')}</span>
            </span>
          </div>
          <span className="font-semibold text-brass-text">{t('command.barBrand')}</span>
        </div>
      </div>
    </div>
  );
}

export default GlobalSearchModal;

