import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api } from '../../services/api';
import {
  translateCategory,
  buildLocalizedPropertyHeadline,
} from '../../i18n/propertyTranslator';
import { 
  Building2, 
  Eye, 
  Heart, 
  PlusCircle, 
  ArrowUpRight, 
  MapPin, 
  Play, 
  Pause, 
  CheckCircle2, 
  Clock, 
  MoreVertical,
  ExternalLink
} from 'lucide-react';
import { formatINR } from '../../constants/theme';

export function MyPropertiesPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingPropertyId, setUpdatingPropertyId] = useState(null);
  const [statusError, setStatusError] = useState(null);

  const loadProperties = async () => {
    try {
      setLoading(true);
      const res = await api.getLandlordListings();
      if (res.success && res.data) {
        setProperties(res.data);
      }
    } catch (err) {
      console.error('Failed to load listings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProperties();
  }, []);

  const toggleStatus = async (property) => {
    const nextStatus = property.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    setUpdatingPropertyId(property.id);
    setStatusError(null);
    try {
      const response = await api.updatePropertyStatus(property.id, nextStatus);
      if (!response.success) throw new Error('The listing status was not updated.');
      setProperties((current) => current.map((item) => (
        item.id === property.id ? { ...item, status: response.data.status } : item
      )));
    } catch (err) {
      setStatusError(err.message || 'The listing status could not be updated. Please try again.');
    } finally {
      setUpdatingPropertyId(null);
    }
  };

  return (
    <div className="min-h-screen bg-ivory text-graphite py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-sand">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="badge-verified text-[11px] font-semibold">{t('landlord.workspaceBadge')}</span>
              <span className="text-xs text-brass-text font-medium">{t('landlord.inventoryMgmtBadge')}</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-walnut flex items-center gap-2.5">
              <Building2 className="w-7 h-7 text-forest" />
              <span>{t('landlord.myPropertiesTitle')}</span>
            </h1>
            <p className="text-xs sm:text-sm text-muted mt-1">
              {t('landlord.myPropertiesDesc')}
            </p>
          </div>

          {statusError && (
            <div role="alert" className="rounded-heritage border border-terracotta/30 bg-terracotta/10 p-3 text-sm text-terracotta">
              {statusError}
            </div>
          )}

          <Link to="/landlord/create-listing" className="btn-primary text-xs flex items-center gap-2 self-start sm:self-auto cursor-pointer shadow-subtle hover:shadow-card">
            <PlusCircle className="w-4 h-4 text-brass" />
            <span>{t('landlord.addNewProperty')}</span>
          </Link>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-28 bg-white rounded-heritage-xl border border-sand animate-pulse" />
            ))}
          </div>
        ) : properties.length > 0 ? (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block bg-white rounded-heritage-xl border border-sand shadow-card overflow-hidden">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-ivory border-b border-sand text-muted font-sans uppercase text-[11px] tracking-wider">
                    <th className="p-4 font-bold">{t('landlord.colProperty')}</th>
                    <th className="p-4 font-bold">{t('landlord.colLocation')}</th>
                    <th className="p-4 font-bold">{t('landlord.colRentDeposit')}</th>
                    <th className="p-4 font-bold">{t('landlord.colStatus')}</th>
                    <th className="p-4 font-bold">{t('landlord.colPerformance')}</th>
                    <th className="p-4 font-bold text-right">{t('landlord.colActions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand">
                  {properties.map((p) => (
                    <tr key={p.id} className="hover:bg-ivory/50 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.coverImage || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=200&q=80'}
                            alt={p.title}
                            className="w-16 h-12 rounded-heritage object-cover bg-sand shrink-0 border border-sand"
                          />
                          <div>
                            <span className="text-[10px] font-bold text-brass-text uppercase tracking-wider block">
                              {translateCategory(p.category, lang)}
                            </span>
                            <h4 className="font-serif font-bold text-sm text-walnut line-clamp-1">
                              <Link to={`/properties/${p.id}`} className="hover:text-forest transition-colors">
                                {lang === 'en' ? p.title : buildLocalizedPropertyHeadline(p, lang)}
                              </Link>
                            </h4>
                            <span className="text-[11px] text-muted">
                              {p.bedrooms || 1} {t('property.bhk')} • {p.bathrooms || 1} {t('property.baths')}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-graphite">
                        <div className="flex items-center gap-1.5 text-xs">
                          <MapPin className="w-3.5 h-3.5 text-forest shrink-0" />
                          <span className="truncate max-w-[150px]">{p.location?.locality}, {p.location?.city}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <p className="font-bold text-forest text-sm tabular-nums">
                          {formatINR(p.monthlyRentRupees)}<span className="text-xs text-muted font-normal"> {t('property.perMonth')}</span>
                        </p>
                        <p className="text-[11px] text-muted tabular-nums">
                          {t('landlord.depPrefix')} {formatINR(p.securityDepositRupees)}
                        </p>
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          p.status === 'ACTIVE'
                            ? 'bg-forest/10 text-forest border border-forest/25'
                            : 'bg-sand text-muted border border-sand'
                        }`}>
                          {p.status === 'ACTIVE' && <CheckCircle2 className="w-3 h-3" />}
                          {t(`landlord.status_${p.status}`, { defaultValue: p.status })}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-3 text-xs text-muted">
                          <span className="flex items-center gap-1" title={t('landlord.totalViewsTitle')}>
                            <Eye className="w-3.5 h-3.5 text-forest" />
                            <span className="font-semibold text-graphite tabular-nums">{p.viewCount || 0}</span>
                          </span>
                          <span className="flex items-center gap-1" title={t('landlord.savedByRentersTitle')}>
                            <Heart className="w-3.5 h-3.5 text-terracotta" />
                            <span className="font-semibold text-graphite tabular-nums">{p.saveCount || 0}</span>
                          </span>
                        </div>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => toggleStatus(p)}
                            disabled={updatingPropertyId === p.id}
                            className="p-1.5 rounded-heritage hover:bg-sand/60 text-muted hover:text-walnut transition-colors cursor-pointer"
                            title={p.status === 'ACTIVE' ? t('landlord.pauseListingTitle') : t('landlord.activateListingTitle')}
                          >
                            {p.status === 'ACTIVE' ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 text-forest" />}
                          </button>
                          <Link
                            to={`/properties/${p.id}`}
                            className="btn-secondary text-xs !py-1.5 !px-2.5 !min-h-[32px] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <span>{t('landlord.viewBtn')}</span>
                            <ExternalLink className="w-3 h-3" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden space-y-4">
              {properties.map((p) => (
                <div key={p.id} className="bg-white p-4.5 rounded-heritage-xl border border-sand shadow-card space-y-3.5">
                  <div className="flex gap-3">
                    <img
                      src={p.coverImage || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=200&q=80'}
                      alt={p.title}
                      className="w-20 h-20 rounded-heritage object-cover bg-sand shrink-0 border border-sand"
                    />
                    <div className="flex-1 overflow-hidden">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-brass-text uppercase tracking-wider">
                          {translateCategory(p.category, lang)}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          p.status === 'ACTIVE' ? 'bg-forest/10 text-forest border border-forest/20' : 'bg-sand text-muted'
                        }`}>
                          {t(`landlord.status_${p.status}`, { defaultValue: p.status })}
                        </span>
                      </div>
                      <h4 className="font-serif font-bold text-sm text-walnut truncate mt-1">
                        {lang === 'en' ? p.title : buildLocalizedPropertyHeadline(p, lang)}
                      </h4>
                      <p className="text-[11px] text-muted truncate">
                        {p.location?.locality}, {p.location?.city}
                      </p>
                      <p className="text-xs font-bold text-forest mt-1 tabular-nums">
                        {formatINR(p.monthlyRentRupees)} {t('property.perMonth')}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-sand flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3 text-muted">
                      <span className="flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5 text-forest" /> {p.viewCount || 0}
                      </span>
                      <span className="flex items-center gap-1">
                        <Heart className="w-3.5 h-3.5 text-terracotta" /> {p.saveCount || 0}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleStatus(p)}
                        disabled={updatingPropertyId === p.id}
                        className="text-xs font-semibold px-2.5 py-1 rounded-heritage bg-ivory text-graphite border border-sand hover:bg-sand/40 transition-colors cursor-pointer"
                      >
                        {p.status === 'ACTIVE' ? t('landlord.pauseBtn') : t('landlord.activateBtn')}
                      </button>
                      <Link
                        to={`/properties/${p.id}`}
                        className="btn-primary text-xs !py-1 !px-3 !min-h-[30px] cursor-pointer"
                      >
                        {t('landlord.viewBtn')}
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="p-12 text-center bg-white rounded-heritage-xl border border-sand shadow-card space-y-3.5">
            <Building2 className="w-12 h-12 text-brass mx-auto" />
            <h2 className="font-serif text-lg font-bold text-walnut">{t('landlord.noListingsTitle')}</h2>
            <p className="text-xs sm:text-sm text-muted max-w-sm mx-auto">
              {t('landlord.noListingsWizardDesc')}
            </p>
            <Link to="/landlord/create-listing" className="btn-primary text-xs mt-2 inline-flex cursor-pointer shadow-subtle hover:shadow-card">
              {t('landlord.startWizardBtn')}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default MyPropertiesPage;
