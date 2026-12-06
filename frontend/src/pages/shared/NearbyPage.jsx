import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../../services/api';
import PropertyCard from '../../components/property/PropertyCard';
import { Navigation, MapPin, AlertCircle, Compass } from 'lucide-react';

export function NearbyPage() {
  const { t } = useTranslation();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(false);
  const [radiusKm, setRadiusKm] = useState(25);
  const [userCoords, setUserCoords] = useState({ lat: 28.5494, lng: 77.2001 }); // Hauz Khas default
  const [locationStatus, setLocationStatus] = useState('Using Delhi Central Landmark coordinates');

  const requestBrowserLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus('Geolocation is not supported by your browser. Using landmark coordinates.');
      return;
    }

    setLocationStatus('Detecting device location...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserCoords(coords);
        setLocationStatus(`Using your current GPS coordinates (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})`);
        fetchNearby(coords.lat, coords.lng, radiusKm);
      },
      (err) => {
        setLocationStatus('Location access denied. Using standard North India regional coordinate presets.');
        fetchNearby(userCoords.lat, userCoords.lng, radiusKm);
      }
    );
  };

  const fetchNearby = async (lat, lng, radius) => {
    setLoading(true);
    try {
      const res = await api.getNearbyProperties(lat, lng, radius);
      if (res.success && res.data) {
        setProperties(res.data);
      }
    } catch (err) {
      console.error('Failed to load nearby listings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNearby(userCoords.lat, userCoords.lng, radiusKm);
  }, [userCoords, radiusKm]);

  return (
    <div className="min-h-screen bg-ivory text-graphite py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Control Card */}
        <div className="bg-white p-6 rounded-heritage-xl border border-sand shadow-card">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="badge-verified text-[11px] font-semibold">{t('nav.nearMe')}</span>
                <span className="text-xs text-brass-text font-medium">{t('search.verifiedDiscovery')}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Compass className="w-7 h-7 text-forest" />
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-walnut">{t('map.nearbyTitle')}</h1>
              </div>
              <p className="text-xs text-muted mt-1.5 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-forest shrink-0" />
                <span>{t('map.nearbySubtitle')} ({userCoords.lat.toFixed(4)}, {userCoords.lng.toFixed(4)})</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={requestBrowserLocation}
                className="btn-primary text-xs flex items-center gap-2 cursor-pointer shadow-subtle hover:shadow-card"
              >
                <Navigation className="w-4 h-4 text-brass" />
                <span>{t('hero.useLocation')}</span>
              </button>

              <div className="flex items-center gap-2 bg-ivory px-3.5 py-2 rounded-heritage border border-sand text-xs">
                <label className="font-semibold text-graphite">{t('map.radiusLabel')}:</label>
                <select
                  value={radiusKm}
                  onChange={(e) => setRadiusKm(Number(e.target.value))}
                  className="bg-transparent font-bold text-forest outline-none cursor-pointer"
                >
                  <option value="10">10 km</option>
                  <option value="25">25 km</option>
                  <option value="50">50 km</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-80 bg-white rounded-heritage-xl border border-sand animate-pulse" />
            ))}
          </div>
        ) : properties.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((p) => (
              <div key={p.id} className="relative group">
                {p.distanceKm !== undefined && (
                  <div className="absolute top-3 left-3 z-20 bg-deepGreen/90 backdrop-blur-sm text-brass px-2.5 py-1 rounded-md text-[11px] font-bold shadow-md border border-brass/40">
                    📍 ~{p.distanceKm} km away
                  </div>
                )}
                <PropertyCard property={p} />
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center bg-white rounded-heritage-xl border border-sand shadow-card space-y-3.5">
            <AlertCircle className="w-12 h-12 text-brass mx-auto" />
            <h2 className="font-serif text-lg font-bold text-walnut">No properties within {radiusKm} km</h2>
            <p className="text-xs sm:text-sm text-muted max-w-sm mx-auto">
              Try increasing your radius slider or explore other launch cities across Delhi NCR, Haryana, UP, Punjab, Rajasthan, and Chandigarh.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default NearbyPage;
