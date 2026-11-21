import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { Building2, Eye, Heart, PlusCircle, ArrowUpRight, MapPin } from 'lucide-react';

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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-forest flex items-center gap-2">
            <Building2 className="w-6 h-6 text-emerald" />
            <span>My Listed Properties</span>
          </h1>
          <p className="text-xs text-charcoal-muted mt-1">
            Manage your listings, review performance metrics, and track tenant enquiries
          </p>
        </div>
        <Link to="/landlord/create-listing" className="btn-primary text-xs flex items-center gap-1.5 self-start sm:self-auto">
          <PlusCircle className="w-4 h-4" />
          <span>Add New Property</span>
        </Link>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-36 bg-softgrey animate-pulse rounded-heritage-lg" />
          ))}
        </div>
      ) : properties.length > 0 ? (
        <div className="space-y-4">
          {properties.map((p) => (
            <div
              key={p.id}
              className="bg-white p-5 rounded-heritage-xl border border-softgrey-border shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                <img
                  src={p.coverImage || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=80'}
                  alt={p.title}
                  className="w-24 h-20 rounded-heritage object-cover shrink-0 bg-softgrey"
                />
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-forest text-gold">
                      {p.category}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald/10 text-emerald">
                      {p.status}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-forest">
                    <Link to={`/properties/${p.id}`} className="hover:underline">
                      {p.title}
                    </Link>
                  </h3>
                  <p className="text-xs text-charcoal-muted flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-emerald" />
                    <span>{p.location.locality}, {p.location.city}</span>
                  </p>
                </div>
              </div>

              {/* Metrics & Action */}
              <div className="flex items-center gap-6 border-t md:border-t-0 pt-3 md:pt-0 border-softgrey-border justify-between md:justify-end">
                <div className="text-right">
                  <span className="text-lg font-extrabold text-forest">
                    ₹{p.monthlyRentRupees.toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs text-charcoal-muted block">/ month</span>
                </div>

                <div className="flex items-center gap-4 text-xs text-charcoal-muted">
                  <span className="flex items-center gap-1" title="Views">
                    <Eye className="w-4 h-4 text-emerald" />
                    {p.viewCount}
                  </span>
                  <span className="flex items-center gap-1" title="Saves">
                    <Heart className="w-4 h-4 text-semantic-danger" />
                    {p.saveCount}
                  </span>
                </div>

                <Link
                  to={`/properties/${p.id}`}
                  className="btn-secondary text-xs px-3 py-2 flex items-center gap-1"
                >
                  <span>View</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-12 text-center bg-white rounded-heritage-lg border border-softgrey-border">
          <Building2 className="w-12 h-12 text-charcoal-muted mx-auto mb-3" />
          <h2 className="text-base font-bold text-forest">No properties listed yet</h2>
          <p className="text-xs text-charcoal-muted mt-1">
            Publish your first rental listing in under 10 minutes.
          </p>
          <Link to="/landlord/create-listing" className="btn-primary text-xs mt-4 inline-flex">
            Start 8-Step Listing Wizard
          </Link>
        </div>
      )}
    </div>
  );
}

export default MyPropertiesPage;

