import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import PropertyCard from '../../components/property/PropertyCard';
import { Navigation, MapPin, AlertCircle, Compass } from 'lucide-react';

export function NearbyPage() {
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="bg-white p-6 rounded-heritage-xl border border-softstone shadow-card">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Compass className="w-6 h-6 text-burgundy" />
              <h1 className="font-serif text-2xl font-bold text-walnut">Nearby Verified Properties</h1>
            </div>
            <p className="text-xs text-charcoal-muted mt-1 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-olive shrink-0" />
              <span>{locationStatus}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={requestBrowserLocation}
              className="btn-primary text-xs flex items-center gap-1.5"
            >
              <Navigation className="w-4 h-4 text-brass" />
              <span>Use My Device GPS</span>
            </button>

            <div className="flex items-center gap-2 bg-ivory px-3 py-1.5 rounded-heritage border border-softstone text-xs">
              <label className="font-semibold text-charcoal">Radius:</label>
              <select
                value={radiusKm}
                onChange={(e) => setRadiusKm(Number(e.target.value))}
                className="bg-transparent font-bold text-burgundy outline-none cursor-pointer"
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
            <div key={n} className="h-80 bg-white rounded-heritage-lg border border-softstone animate-pulse" />
          ))}
        </div>
      ) : properties.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {properties.map((p) => (
            <div key={p.id} className="relative">
              {p.distanceKm !== undefined && (
                <div className="absolute top-2 left-2 z-20 bg-walnut/90 backdrop-blur-sm text-brass px-2.5 py-1 rounded-md text-xs font-bold shadow-md border border-brass/30">
                  📍 ~{p.distanceKm} km away
                </div>
              )}
              <PropertyCard property={p} />
            </div>
          ))}
        </div>
      ) : (
        <div className="p-12 text-center bg-white rounded-heritage-lg border border-softstone space-y-3">
          <AlertCircle className="w-12 h-12 text-brass mx-auto" />
          <h2 className="font-serif text-lg font-bold text-walnut">No properties within {radiusKm} km</h2>
          <p className="text-xs text-charcoal-muted max-w-sm mx-auto">
            Try increasing your radius or exploring other cities in our launch regions.
          </p>
        </div>
      )}
    </div>
  );
}

export default NearbyPage;
