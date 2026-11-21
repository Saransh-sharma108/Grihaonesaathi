import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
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
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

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

  const toggleStatus = (id) => {
    setProperties(prev => prev.map(p => {
      if (p.id === id) {
        const nextStatus = p.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
        return { ...p, status: nextStatus };
      }
      return p;
    }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-softstone">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="badge-burgundy text-[11px]">Landlord Workspace</span>
            <span className="text-xs text-brass-text font-semibold">Inventory Management</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-walnut flex items-center gap-2">
            <Building2 className="w-6 h-6 text-brass" />
            <span>My Listed Properties</span>
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-muted mt-1">
            Track views, bookmark metrics, manage availability status, and view listings
          </p>
        </div>

        <Link to="/landlord/create-listing" className="btn-primary text-xs flex items-center gap-1.5 self-start sm:self-auto">
          <PlusCircle className="w-4 h-4 text-brass" />
          <span>Add New Property</span>
        </Link>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-28 bg-white rounded-heritage-lg border border-softstone animate-pulse" />
          ))}
        </div>
      ) : properties.length > 0 ? (
        <>
          {/* Desktop Table View */}
          <div className="hidden md:block bg-white rounded-heritage-xl border border-softstone shadow-card overflow-hidden">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-ivory border-b border-softstone text-charcoal-muted font-serif">
                  <th className="p-4 font-bold">Property</th>
                  <th className="p-4 font-bold">Location</th>
                  <th className="p-4 font-bold">Rent & Deposit</th>
                  <th className="p-4 font-bold">Status</th>
                  <th className="p-4 font-bold">Performance</th>
                  <th className="p-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-softstone">
                {properties.map((p) => (
                  <tr key={p.id} className="hover:bg-ivory/50 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.coverImage || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=200&q=80'}
                          alt={p.title}
                          className="w-16 h-12 rounded-heritage object-cover bg-ivory shrink-0"
                        />
                        <div>
                          <span className="text-[10px] font-bold text-brass-text uppercase">
                            {p.category}
                          </span>
                          <h4 className="font-serif font-bold text-sm text-walnut line-clamp-1">
                            <Link to={`/properties/${p.id}`} className="hover:text-burgundy">
                              {p.title}
                            </Link>
                          </h4>
                          <span className="text-[11px] text-charcoal-muted">
                            {p.bedrooms || 1} BHK • {p.bathrooms || 1} Bath
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-charcoal">
                      <div className="flex items-center gap-1 text-xs">
                        <MapPin className="w-3.5 h-3.5 text-olive shrink-0" />
                        <span className="truncate max-w-[150px]">{p.location?.locality}, {p.location?.city}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <p className="font-bold text-burgundy text-sm tabular-nums">
                        {formatINR(p.monthlyRentRupees)}<span className="text-xs text-charcoal-muted font-normal">/mo</span>
                      </p>
                      <p className="text-[11px] text-charcoal-muted tabular-nums">
                        Dep: {formatINR(p.securityDepositRupees)}
                      </p>
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        p.status === 'ACTIVE'
                          ? 'bg-olive/15 text-olive border border-olive/30'
                          : 'bg-softstone text-charcoal-muted border border-softstone-border'
                      }`}>
                        {p.status === 'ACTIVE' && <CheckCircle2 className="w-3 h-3" />}
                        {p.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-3 text-xs text-charcoal-muted">
                        <span className="flex items-center gap-1" title="Total Views">
                          <Eye className="w-3.5 h-3.5 text-olive" />
                          <span className="font-semibold text-charcoal tabular-nums">{p.viewCount || 0}</span>
                        </span>
                        <span className="flex items-center gap-1" title="Saved by Renters">
                          <Heart className="w-3.5 h-3.5 text-semantic-danger" />
                          <span className="font-semibold text-charcoal tabular-nums">{p.saveCount || 0}</span>
                        </span>
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => toggleStatus(p.id)}
                          className="p-1.5 rounded-heritage hover:bg-ivory text-charcoal-muted hover:text-charcoal transition-colors"
                          title={p.status === 'ACTIVE' ? 'Pause Listing' : 'Activate Listing'}
                        >
                          {p.status === 'ACTIVE' ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 text-olive" />}
                        </button>
                        <Link
                          to={`/properties/${p.id}`}
                          className="btn-secondary text-xs !py-1.5 !px-2.5 !min-h-[32px] inline-flex items-center gap-1"
                        >
                          <span>View</span>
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
              <div key={p.id} className="bg-white p-4 rounded-heritage-lg border border-softstone shadow-card space-y-3">
                <div className="flex gap-3">
                  <img
                    src={p.coverImage || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=200&q=80'}
                    alt={p.title}
                    className="w-20 h-20 rounded-heritage object-cover bg-ivory shrink-0"
                  />
                  <div className="flex-1 overflow-hidden">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-brass-text uppercase">
                        {p.category}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        p.status === 'ACTIVE' ? 'bg-olive/15 text-olive' : 'bg-softstone text-charcoal'
                      }`}>
                        {p.status}
                      </span>
                    </div>
                    <h4 className="font-serif font-bold text-sm text-walnut truncate mt-1">
                      {p.title}
                    </h4>
                    <p className="text-[11px] text-charcoal-muted truncate">
                      {p.location?.locality}, {p.location?.city}
                    </p>
                    <p className="text-xs font-bold text-burgundy mt-1 tabular-nums">
                      {formatINR(p.monthlyRentRupees)} / month
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-softstone flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3 text-charcoal-muted">
                    <span className="flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5 text-olive" /> {p.viewCount || 0}
                    </span>
                    <span className="flex items-center gap-1">
                      <Heart className="w-3.5 h-3.5 text-semantic-danger" /> {p.saveCount || 0}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleStatus(p.id)}
                      className="text-xs font-semibold px-2.5 py-1 rounded bg-ivory text-charcoal border border-softstone"
                    >
                      {p.status === 'ACTIVE' ? 'Pause' : 'Activate'}
                    </button>
                    <Link
                      to={`/properties/${p.id}`}
                      className="btn-primary text-xs !py-1 !px-3 !min-h-[30px]"
                    >
                      View
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="p-12 text-center bg-white rounded-heritage-lg border border-softstone space-y-3">
          <Building2 className="w-12 h-12 text-brass mx-auto" />
          <h2 className="font-serif text-lg font-bold text-walnut">No properties listed yet</h2>
          <p className="text-xs text-charcoal-muted max-w-sm mx-auto">
            Publish your first rental property in under 10 minutes with our guided multi-step wizard.
          </p>
          <Link to="/landlord/create-listing" className="btn-primary text-xs mt-2 inline-flex">
            Start 8-Step Listing Wizard
          </Link>
        </div>
      )}
    </div>
  );
}

export default MyPropertiesPage;
