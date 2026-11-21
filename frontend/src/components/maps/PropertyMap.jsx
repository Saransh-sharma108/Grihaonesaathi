import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { formatINR } from '../../constants/theme';

export function PropertyMap({
  properties = [],
  center = [28.6139, 77.2090], // Default New Delhi
  zoom = 11,
  selectable = false,
  onLocationSelect = null,
  singlePropertyMode = false,
  approximateCircle = false,
  selectedPropertyId = null,
  onPropertySelect = null,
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

      // Warm, muted OpenStreetMap tile provider
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> | Griha Saathi Maps',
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
            const pinIcon = L.divIcon({
              className: 'custom-pin',
              html: `<div style="background: #633747; color: #FFFFFF; width: 32px; height: 32px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(0,0,0,0.3); border: 2px solid #FFFFFF;"><span style="transform: rotate(45deg); font-size: 14px;">📍</span></div>`,
              iconSize: [32, 32],
              iconAnchor: [16, 32],
            });
            selectedMarkerRef.current = L.marker([lat, lng], { icon: pinIcon, draggable: true })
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
        const isSelected = selectedPropertyId === prop.id;

        // Privacy protection circle for approximate listings
        if (approximateCircle || prop.location?.isApproximate) {
          L.circle([lat, lng], {
            color: '#633747',
            weight: 1.5,
            fillColor: '#465747',
            fillOpacity: 0.15,
            radius: 350,
          }).addTo(markerGroup);
        }

        const rentFormatted = formatINR(prop.monthlyRentRupees);
        const customPriceIcon = L.divIcon({
          className: 'price-pill-marker',
          html: `
            <div style="
              background: ${isSelected ? '#B39562' : '#633747'};
              color: #FFFFFF;
              font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
              font-size: 11px;
              font-weight: 700;
              padding: 4px 10px;
              border-radius: 9999px;
              box-shadow: 0 4px 12px rgba(73, 55, 46, 0.25);
              border: 1.5px solid #FFFFFF;
              white-space: nowrap;
              cursor: pointer;
              transition: transform 0.15s ease, background 0.15s ease;
            ">
              ${rentFormatted}
            </div>
          `,
          iconSize: [60, 26],
          iconAnchor: [30, 13],
        });

        const popupContent = `
          <div style="font-family: 'Plus Jakarta Sans', system-ui, sans-serif; min-width: 220px; padding: 4px;">
            <div style="font-family: 'Playfair Display', Georgia, serif; font-weight: 700; color: #49372E; font-size: 14px; margin-bottom: 4px; line-height: 1.3;">
              ${prop.title}
            </div>
            <div style="color: #636662; font-size: 11px; margin-bottom: 6px;">
              ${prop.location?.locality || ''}, ${prop.location?.city || ''}
            </div>
            <div style="font-weight: 800; color: #633747; font-size: 15px; margin-bottom: 8px;">
              ${rentFormatted} <span style="font-size: 11px; font-weight: normal; color: #636662;">/ month</span>
            </div>
            <a href="/properties/${prop.id}" style="display: block; text-align: center; background: #633747; color: #FFFFFF; font-size: 11px; font-weight: 600; padding: 8px 12px; border-radius: 8px; text-decoration: none;">
              View Details & Negotiate
            </a>
          </div>
        `;

        const marker = L.marker([lat, lng], { icon: customPriceIcon })
          .bindPopup(popupContent)
          .addTo(markerGroup);

        marker.on('click', () => {
          if (onPropertySelect) onPropertySelect(prop);
        });
      });

      if (bounds.length > 1 && !singlePropertyMode) {
        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
      } else if (bounds.length === 1) {
        map.setView(bounds[0], zoom || 13);
      }
    }

    return () => {
      // Map instance preserved
    };
  }, [properties, center, zoom, selectable, approximateCircle, singlePropertyMode, selectedPropertyId]);

  return (
    <div className="relative w-full h-full min-h-[350px] rounded-heritage-lg overflow-hidden border border-softstone shadow-card bg-ivory">
      <div ref={mapContainerRef} className="w-full h-full min-h-[350px] z-10" />
      {approximateCircle && (
        <div className="absolute bottom-3 left-3 z-20 bg-white/95 backdrop-blur-sm px-3.5 py-1.5 rounded-heritage text-xs font-semibold text-walnut border border-softstone shadow-md flex items-center gap-1.5">
          <span>🔒</span>
          <span>Circle indicates approximate 350m neighborhood radius for resident privacy.</span>
        </div>
      )}
      {selectable && (
        <div className="absolute top-3 right-3 z-20 bg-burgundy text-ivory px-3.5 py-1.5 rounded-heritage text-xs font-bold shadow-md border border-brass/40">
          📍 Click on the map to set property location
        </div>
      )}
    </div>
  );
}

export default PropertyMap;
