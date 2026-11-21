import React, { useEffect, useRef } from 'react';
import L from 'leaflet';

// Fix Leaflet default icon URL paths for bundlers
const defaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

export function PropertyMap({
  properties = [],
  center = [28.6139, 77.2090], // Default New Delhi
  zoom = 11,
  selectable = false,
  onLocationSelect = null,
  singlePropertyMode = false,
  approximateCircle = false,
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerGroupRef = useRef(null);
  const selectedMarkerRef = useRef(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Initialize map instance once
    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center,
        zoom,
        scrollWheelZoom: !singlePropertyMode,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors | Griha Saathi Maps',
        maxZoom: 19,
      }).addTo(map);

      markerGroupRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;

      // Handle map clicks for landlord listing pin-drop
      if (selectable && onLocationSelect) {
        map.on('click', (e) => {
          const { lat, lng } = e.latlng;
          if (selectedMarkerRef.current) {
            selectedMarkerRef.current.setLatLng([lat, lng]);
          } else {
            selectedMarkerRef.current = L.marker([lat, lng], { icon: defaultIcon, draggable: true })
              .addTo(map)
              .on('dragend', (evt) => {
                const pos = evt.target.getLatLng();
                onLocationSelect(pos.lat, pos.lng);
              });
          }
          onLocationSelect(lat, lng);
        });
      }
    }

    const map = mapInstanceRef.current;
    const markerGroup = markerGroupRef.current;

    // Clear previous markers
    markerGroup.clearLayers();

    if (properties.length > 0) {
      const bounds = [];

      properties.forEach((prop) => {
        const lat = prop.location?.latitude || prop.latitude;
        const lng = prop.location?.longitude || prop.longitude;
        if (!lat || !lng) return;

        bounds.push([lat, lng]);

        if (approximateCircle || prop.location?.isApproximate) {
          // Add 300m privacy circle
          L.circle([lat, lng], {
            color: '#173D32',
            fillColor: '#245C49',
            fillOpacity: 0.2,
            radius: 350,
          }).addTo(markerGroup);
        }

        const rent = prop.monthlyRentRupees ? `₹${prop.monthlyRentRupees.toLocaleString('en-IN')}` : '';
        const popupContent = `
          <div style="font-family: 'Plus Jakarta Sans', sans-serif; min-width: 200px;">
            <div style="font-weight: 700; color: #173D32; font-size: 14px; margin-bottom: 4px;">
              ${prop.title}
            </div>
            <div style="color: #626C66; font-size: 12px; margin-bottom: 6px;">
              ${prop.location?.locality || ''}, ${prop.location?.city || ''}
            </div>
            <div style="font-weight: 800; color: #245C49; font-size: 15px; margin-bottom: 8px;">
              ${rent} <span style="font-size: 11px; font-weight: normal; color: #626C66;">/ month</span>
            </div>
            <a href="/properties/${prop.id}" style="display: block; text-align: center; background: #173D32; color: #FFFFFF; font-size: 12px; font-weight: 600; padding: 6px 12px; border-radius: 6px; text-decoration: none;">
              View Details
            </a>
          </div>
        `;

        const marker = L.marker([lat, lng], { icon: defaultIcon })
          .bindPopup(popupContent)
          .addTo(markerGroup);
      });

      if (bounds.length > 1 && !singlePropertyMode) {
        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
      } else if (bounds.length === 1) {
        map.setView(bounds[0], zoom || 13);
      }
    }

    return () => {
      // Cleanup on unmount handled gracefully
    };
  }, [properties, center, zoom, selectable, approximateCircle, singlePropertyMode]);

  return (
    <div className="relative w-full h-full min-h-[350px] rounded-heritage-lg overflow-hidden border border-softgrey-border shadow-card bg-ivory">
      <div ref={mapContainerRef} className="w-full h-full min-h-[350px] z-10" />
      {approximateCircle && (
        <div className="absolute bottom-3 left-3 z-20 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-heritage text-xs font-medium text-forest border border-softgrey-border shadow-md">
          🔒 Circle indicates approximate 350m neighborhood radius for privacy.
        </div>
      )}
      {selectable && (
        <div className="absolute top-3 right-3 z-20 bg-forest text-gold px-3.5 py-1.5 rounded-heritage text-xs font-bold shadow-md">
          📍 Click on the map to place listing location
        </div>
      )}
    </div>
  );
}

export default PropertyMap;

