import React, { useEffect, useRef, useState, useCallback } from 'react';
import L from 'leaflet';
import { useTranslation } from 'react-i18next';
import { extendLeaflet, LayerConfig } from '@india-boundary-corrector/leaflet-layer';
import { formatINR } from '../../constants/theme';
import { findRegionByName } from '../../constants/regions';
import {
  translateCategory,
  translateStateName,
  buildLocalizedPropertyHeadline,
} from '../../i18n/propertyTranslator';
import {
  Layers,
  MapPin,
  LocateFixed,
  ShieldCheck,
  RotateCcw,
  Info,
  Map as MapIcon,
} from 'lucide-react';

// Extend Leaflet with Survey of India raster tile boundary correction support
extendLeaflet(L);

// Complete Survey of India Geographic Envelope (Includes Ladakh 37.1°N, Gujarat 68.1°E,
// Arunachal Pradesh 97.4°E, Kanyakumari 8.0°N, Lakshadweep & Andaman-Nicobar 6.7°N)
export const INDIA_BOUNDS = [
  [5.5, 66.5],
  [38.2, 98.5],
];

export const ALL_INDIA_DEFAULT_CENTER = [22.5, 79.0];
export const ALL_INDIA_DEFAULT_ZOOM = 5;
export const ALL_INDIA_VIEW_BOUNDS = [
  [6.5, 67.8],
  [37.3, 97.5],
];

// Pan-India & Strategic Regional Presets (including J&K, Ladakh, Delhi NCR, South, Northeast)
export const REGION_PRESETS = [
  { id: 'ALL', name: 'All India', center: [22.5, 79.0], zoom: 5, bounds: ALL_INDIA_VIEW_BOUNDS },
  { id: 'NORTH', name: 'Northern India', center: [30.8, 76.8], zoom: 6, bounds: [[26.8, 72.5], [37.2, 81.2]] },
  { id: 'JK', name: 'Jammu & Kashmir', stateFilter: 'Jammu & Kashmir', center: [33.7, 75.0], zoom: 8, bounds: [[32.25, 73.3], [35.15, 76.8]] },
  { id: 'LADAKH', name: 'Ladakh', stateFilter: 'Ladakh', center: [34.4, 77.6], zoom: 7, bounds: [[32.3, 72.5], [37.15, 80.4]] },
  { id: 'DELHI', name: 'Delhi NCR', stateFilter: 'Delhi (NCT)', center: [28.6139, 77.209], zoom: 11, bounds: [[28.35, 76.8], [28.9, 77.45]] },
  { id: 'SOUTH', name: 'Southern India', center: [13.0, 78.0], zoom: 6, bounds: [[8.0, 74.0], [19.5, 84.8]] },
  { id: 'NORTHEAST', name: 'Northeast India', center: [26.0, 92.9], zoom: 7, bounds: [[21.9, 88.0], [29.5, 97.5]] },
  { id: 'WEST', name: 'Western India', center: [20.5, 73.0], zoom: 6, bounds: [[15.5, 68.1], [24.7, 80.9]] },
  { id: 'EAST', name: 'Eastern India', center: [22.5, 86.0], zoom: 6, bounds: [[17.8, 81.3], [27.5, 89.9]] },
];

// Custom non-destructive boundary-addition LayerConfigs for Esri basemaps
const ESRI_STREETS_CONFIG = new LayerConfig({
  id: 'esri-streets-india',
  tileUrlTemplates: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}'],
  lineWidthStops: { 3: 0.9, 6: 1.4, 10: 2.2 },
  lineStyles: [
    { color: 'rgba(16, 61, 50, 0.72)', layerSuffix: 'osm', startZoom: 4, delWidthFactor: 0 },
    { color: 'rgba(16, 61, 50, 0.48)', layerSuffix: 'osm-internal', startZoom: 4, widthFraction: 0.6, dashArray: [4, 3], delWidthFactor: 0 },
  ],
});

const ESRI_TOPO_CONFIG = new LayerConfig({
  id: 'esri-topo-india',
  tileUrlTemplates: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}'],
  lineWidthStops: { 3: 0.9, 6: 1.4, 10: 2.2 },
  lineStyles: [
    { color: 'rgba(16, 61, 50, 0.72)', layerSuffix: 'osm', startZoom: 4, delWidthFactor: 0 },
    { color: 'rgba(16, 61, 50, 0.48)', layerSuffix: 'osm-internal', startZoom: 4, widthFraction: 0.6, dashArray: [4, 3], delWidthFactor: 0 },
  ],
});

export const TILE_PROVIDERS = {
  osm: {
    id: 'osm',
    name: 'OpenStreetMap (India Corrected)',
    labelKey: 'mapControls.styleOsm',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors &bull; Survey of India Reference Boundaries',
    maxZoom: 19,
    useBoundaryCorrector: true,
    layerConfig: 'osm-carto',
  },
  esri_streets: {
    id: 'esri_streets',
    name: 'Esri World Street',
    labelKey: 'mapControls.styleStreets',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri &bull; Survey of India Reference Boundaries',
    maxZoom: 18,
    useBoundaryCorrector: true,
    layerConfig: ESRI_STREETS_CONFIG,
  },
  esri_topo: {
    id: 'esri_topo',
    name: 'Esri Topographic',
    labelKey: 'mapControls.styleTopo',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri &bull; Survey of India Reference Boundaries',
    maxZoom: 18,
    useBoundaryCorrector: true,
    layerConfig: ESRI_TOPO_CONFIG,
  },
  esri_imagery: {
    id: 'esri_imagery',
    name: 'Satellite & Imagery',
    labelKey: 'mapControls.styleImagery',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri, Maxar, Earthstar Geographics &bull; Survey of India Reference Boundaries',
    maxZoom: 18,
    useBoundaryCorrector: false,
  },
};

const UNION_TERRITORY_GEO_NAMES = new Set([
  'Jammu and Kashmir',
  'Ladakh',
  'Delhi',
  'Chandigarh',
  'Andaman and Nicobar Islands',
  'Lakshadweep',
  'Puducherry',
  'Dadra and Nagar Haveli and Daman and Diu',
]);

// Key cartographic reference labels shown at pan-India / regional overview zooms (4..7)
const KEY_GEO_LABELS = [
  { name: 'Ladakh', sub: 'UT', lat: 34.65, lng: 77.75 },
  { name: 'Jammu & Kashmir', sub: 'UT', lat: 33.85, lng: 74.95 },
  { name: 'Himachal Pradesh', lat: 31.95, lng: 77.25 },
  { name: 'Punjab', lat: 31.1, lng: 75.35 },
  { name: 'Haryana', lat: 29.15, lng: 76.1 },
  { name: 'Delhi (NCT)', sub: 'UT', lat: 28.62, lng: 77.22 },
  { name: 'Uttarakhand', lat: 30.15, lng: 79.15 },
  { name: 'Rajasthan', lat: 26.8, lng: 73.8 },
  { name: 'Gujarat', lat: 22.6, lng: 71.5 },
  { name: 'Uttar Pradesh', lat: 27.0, lng: 80.5 },
  { name: 'Madhya Pradesh', lat: 23.5, lng: 78.4 },
  { name: 'Maharashtra', lat: 19.6, lng: 75.7 },
  { name: 'Karnataka', lat: 14.8, lng: 75.8 },
  { name: 'Telangana', lat: 17.9, lng: 79.1 },
  { name: 'Tamil Nadu', lat: 11.1, lng: 78.6 },
  { name: 'Kerala', lat: 10.5, lng: 76.3 },
  { name: 'West Bengal', lat: 23.4, lng: 87.8 },
  { name: 'Assam', lat: 26.2, lng: 92.8 },
  { name: 'Arunachal Pradesh', lat: 28.15, lng: 94.6 },
];

const PMTILES_URL = '/geo/india_boundary_corrections.pmtiles';
const INDIA_GEOJSON_URL = '/geo/india_states_ut.geojson';

/**
 * Validates whether coordinates fall strictly within India's sovereign extent
 * (including Lakshadweep, Andaman & Nicobar Islands, Ladakh, J&K, and Arunachal Pradesh).
 */
export function isValidIndiaCoordinate(lat, lng) {
  if (typeof lat !== 'number' || typeof lng !== 'number') return false;
  if (isNaN(lat) || isNaN(lng)) return false;
  return lat >= 6.0 && lat <= 37.6 && lng >= 67.5 && lng <= 97.8;
}

export function getRentRupees(prop) {
  if (prop?.monthlyRentRupees !== undefined && prop?.monthlyRentRupees !== null) {
    return Number(prop.monthlyRentRupees);
  }
  if (prop?.monthlyRentPaise !== undefined && prop?.monthlyRentPaise !== null) {
    return Number(prop.monthlyRentPaise) / 100;
  }
  return 0;
}

function createBaseTileLayer(provider) {
  if (provider.useBoundaryCorrector && typeof L.tileLayer.indiaBoundaryCorrected === 'function') {
    return L.tileLayer.indiaBoundaryCorrected(provider.url, {
      attribution: provider.attribution,
      maxZoom: provider.maxZoom,
      keepBuffer: 4,
      crossOrigin: true,
      pmtilesUrl: PMTILES_URL,
      layerConfig: provider.layerConfig,
      fallbackOnCorrectionFailure: true,
    });
  }
  return L.tileLayer(provider.url, {
    attribution: provider.attribution,
    maxZoom: provider.maxZoom,
    keepBuffer: 4,
  });
}

export function PropertyMap({
  properties = [],
  center = ALL_INDIA_DEFAULT_CENTER,
  zoom = ALL_INDIA_DEFAULT_ZOOM,
  selectable = false,
  onLocationSelect = null,
  singlePropertyMode = false,
  approximateCircle = false,
  selectedPropertyId = null,
  selectedState = '',
  onPropertySelect = null,
  showRegionBar = true,
  showStyleSwitcher = true,
  className = '',
}) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerGroupRef = useRef(null);
  const circleGroupRef = useRef(null);
  const geoJsonLayerRef = useRef(null);
  const labelGroupRef = useRef(null);
  const tileLayerRef = useRef(null);
  const selectedMarkerRef = useRef(null);
  const markersByIdRef = useRef({});
  const indiaGeoDataRef = useRef(null);

  const [activeTileStyle, setActiveTileStyle] = useState('osm');
  const [activeRegion, setActiveRegion] = useState('ALL');
  const [showBoundaries, setShowBoundaries] = useState(true);
  const [styleMenuOpen, setStyleMenuOpen] = useState(false);
  const [locating, setLocating] = useState(false);
  const [unmappedCount, setUnmappedCount] = useState(0);
  const [boundaryLoaded, setBoundaryLoaded] = useState(false);

  // Style helper for India States & Union Territories GeoJSON overlay
  const getFeatureStyle = useCallback(
    (feature) => {
      const stName = feature?.properties?.st_nm || '';
      const isUT = UNION_TERRITORY_GEO_NAMES.has(stName);
      const selectedRegion = findRegionByName(selectedState);
      const isHighlighted =
        selectedRegion &&
        (selectedRegion.geoName.toLowerCase() === stName.toLowerCase() ||
          selectedRegion.name.toLowerCase() === stName.toLowerCase());

      if (isHighlighted) {
        return {
          color: '#10271E',
          weight: 2.6,
          opacity: 0.95,
          fillColor: '#C5A46D',
          fillOpacity: 0.16,
          dashArray: null,
        };
      }

      if (activeTileStyle === 'esri_imagery') {
        return {
          color: isUT ? '#F3D27A' : '#FFFFFF',
          weight: isUT ? 1.5 : 1.1,
          opacity: 0.85,
          fillColor: isUT ? '#C5A46D' : '#103D32',
          fillOpacity: isUT ? 0.06 : 0.02,
          dashArray: isUT ? '5, 3' : null,
        };
      }

      return {
        color: isUT ? '#8C6218' : '#103D32',
        weight: isUT ? 1.45 : 1.1,
        opacity: isUT ? 0.82 : 0.58,
        fillColor: isUT ? '#C5A46D' : '#103D32',
        fillOpacity: isUT ? 0.06 : 0.015,
        dashArray: isUT ? '5, 3' : null,
      };
    },
    [selectedState, activeTileStyle]
  );

  // Render or refresh India GeoJSON boundaries
  const renderIndiaBoundaries = useCallback(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (geoJsonLayerRef.current) {
      map.removeLayer(geoJsonLayerRef.current);
      geoJsonLayerRef.current = null;
    }

    if (!showBoundaries || !indiaGeoDataRef.current) return;

    const layer = L.geoJSON(indiaGeoDataRef.current, {
      pane: 'indiaBoundaryPane',
      interactive: false,
      style: getFeatureStyle,
    });

    layer.addTo(map);
    geoJsonLayerRef.current = layer;
  }, [showBoundaries, getFeatureStyle]);

  // Render crisp State & UT labels at overview zoom (4..7) without blocking clicks
  const renderRegionLabels = useCallback(() => {
    const map = mapInstanceRef.current;
    const labelGroup = labelGroupRef.current;
    if (!map || !labelGroup) return;

    labelGroup.clearLayers();
    if (!showBoundaries || singlePropertyMode) return;

    const currentZoom = map.getZoom();
    if (currentZoom < 4 || currentZoom > 7) return;

    KEY_GEO_LABELS.forEach((lbl) => {
      // At zoom 4, display major labels to keep map uncluttered; zoom 5+ displays all key states/UTs
      if (currentZoom === 4 && !['Ladakh', 'Jammu & Kashmir', 'Rajasthan', 'Maharashtra', 'Karnataka', 'Uttar Pradesh', 'Assam', 'Arunachal Pradesh'].includes(lbl.name)) {
        return;
      }

      const isNorthernUT = lbl.name === 'Ladakh' || lbl.name === 'Jammu & Kashmir';
      const icon = L.divIcon({
        className: 'india-cartographic-label',
        html: `
          <div style="
            pointer-events: none;
            font-family: 'Manrope', system-ui, sans-serif;
            font-size: ${isNorthernUT ? '10px' : '9px'};
            font-weight: ${isNorthernUT ? '800' : '700'};
            letter-spacing: 0.04em;
            text-transform: uppercase;
            color: ${activeTileStyle === 'esri_imagery' ? '#FFFFFF' : isNorthernUT ? '#10271E' : '#2C4A3E'};
            text-shadow: ${activeTileStyle === 'esri_imagery' ? '0 1px 3px rgba(0,0,0,0.9)' : '0 0 3px #FFFFFF, 0 0 6px #FFFFFF'};
            white-space: nowrap;
            transform: translate(-50%, -50%);
            user-select: none;
          ">
            ${lbl.name}${lbl.sub ? ` <span style="opacity:0.75;font-size:8px;">(${lbl.sub})</span>` : ''}
          </div>
        `,
        iconSize: [0, 0],
      });

      L.marker([lbl.lat, lbl.lng], {
        icon,
        interactive: false,
        keyboard: false,
      }).addTo(labelGroup);
    });
  }, [showBoundaries, singlePropertyMode, activeTileStyle]);

  // Initialize Map Instance
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      let initialCenter = center;
      let initialZoom = zoom;

      if (singlePropertyMode && properties.length === 1) {
        const p = properties[0];
        const lat = p.location?.latitude || p.latitude;
        const lng = p.location?.longitude || p.longitude;
        if (isValidIndiaCoordinate(lat, lng)) {
          initialCenter = [lat, lng];
          initialZoom = 14;
        }
      }

      const map = L.map(mapContainerRef.current, {
        center: initialCenter,
        zoom: initialZoom,
        minZoom: 4, // Allows full India view including Ladakh, Kanyakumari, Andaman & Nicobar
        maxZoom: 19,
        maxBounds: INDIA_BOUNDS,
        maxBoundsViscosity: 1.0,
        scrollWheelZoom: !singlePropertyMode,
        zoomControl: false,
      });

      // Custom panes so vector boundary lines sit cleanly between basemap tiles and property markers
      const boundaryPane = map.createPane('indiaBoundaryPane');
      boundaryPane.style.zIndex = '350';
      boundaryPane.style.pointerEvents = 'none';

      const labelPane = map.createPane('indiaLabelPane');
      labelPane.style.zIndex = '360';
      labelPane.style.pointerEvents = 'none';

      L.control.zoom({ position: 'topright' }).addTo(map);

      const provider = TILE_PROVIDERS[activeTileStyle] || TILE_PROVIDERS.osm;
      const layer = createBaseTileLayer(provider);

      layer.on('tileerror', (err) => {
        console.warn('Basemap tile failed to load, keeping buffer:', err.tile?.src);
      });

      layer.addTo(map);
      tileLayerRef.current = layer;

      labelGroupRef.current = L.layerGroup([], { pane: 'indiaLabelPane' }).addTo(map);
      circleGroupRef.current = L.layerGroup().addTo(map);
      markerGroupRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;

      // Load Authoritative 36 States & Union Territories GeoJSON overlay
      fetch(INDIA_GEOJSON_URL)
        .then((res) => (res.ok ? res.json() : null))
        .then((geo) => {
          if (geo && mapInstanceRef.current) {
            indiaGeoDataRef.current = geo;
            setBoundaryLoaded(true);
          }
        })
        .catch((err) => {
          console.warn('Could not load India States/UT GeoJSON overlay:', err);
        });

      // Click to drop / move pin in Landlord Create Listing mode
      if (selectable && onLocationSelect) {
        map.on('click', (e) => {
          const { lat, lng } = e.latlng;
          if (!isValidIndiaCoordinate(lat, lng)) return;

          if (selectedMarkerRef.current) {
            selectedMarkerRef.current.setLatLng([lat, lng]);
          } else {
            const pinIcon = L.divIcon({
              className: 'custom-pin-drop',
              html: `
                <div style="position: relative; width: 38px; height: 38px; display: flex; align-items: center; justify-content: center;">
                  <div style="background: #10271E; color: #FFFFFF; width: 32px; height: 32px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 14px rgba(7, 26, 20, 0.4); border: 2px solid #FFFFFF;">
                    <span style="transform: rotate(45deg); font-size: 14px; font-weight: bold; color: #C5A46D;">📍</span>
                  </div>
                </div>
              `,
              iconSize: [38, 38],
              iconAnchor: [19, 38],
            });

            selectedMarkerRef.current = L.marker([lat, lng], { icon: pinIcon, draggable: true })
              .addTo(map)
              .on('dragend', (evt) => {
                const pos = evt.target.getLatLng();
                if (isValidIndiaCoordinate(pos.lat, pos.lng)) {
                  onLocationSelect(pos.lat, pos.lng);
                }
              });
          }
          onLocationSelect(lat, lng);
        });
      }

      setTimeout(() => {
        map.invalidateSize();
      }, 150);
    }

    const resizeObserver = new ResizeObserver(() => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize();
      }
    });

    if (mapContainerRef.current) {
      resizeObserver.observe(mapContainerRef.current);
    }

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  // Refresh GeoJSON boundaries whenever loaded, state filter changes, or boundary toggle changes
  useEffect(() => {
    if (boundaryLoaded) {
      renderIndiaBoundaries();
    }
  }, [boundaryLoaded, renderIndiaBoundaries]);

  // Refresh cartographic labels on zoom / style / boundary toggle
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    renderRegionLabels();
    map.on('zoomend', renderRegionLabels);
    return () => {
      map.off('zoomend', renderRegionLabels);
    };
  }, [renderRegionLabels]);

  // Update Tile Layer when style changes
  useEffect(() => {
    if (!mapInstanceRef.current || !tileLayerRef.current) return;
    const provider = TILE_PROVIDERS[activeTileStyle] || TILE_PROVIDERS.osm;

    mapInstanceRef.current.removeLayer(tileLayerRef.current);
    const newLayer = createBaseTileLayer(provider);
    newLayer.on('tileerror', (err) => {
      console.warn('Basemap tile failed to load, keeping buffer:', err.tile?.src);
    });
    newLayer.addTo(mapInstanceRef.current);
    tileLayerRef.current = newLayer;
  }, [activeTileStyle]);

  // Sync map view when external selectedState filter changes
  useEffect(() => {
    if (!mapInstanceRef.current || singlePropertyMode) return;
    const map = mapInstanceRef.current;

    if (!selectedState) {
      setActiveRegion('ALL');
      return;
    }

    const reg = findRegionByName(selectedState);
    if (reg?.bounds) {
      const matchingPreset = REGION_PRESETS.find(
        (p) => p.stateFilter && p.stateFilter.toLowerCase() === reg.name.toLowerCase()
      );
      setActiveRegion(matchingPreset ? matchingPreset.id : '');
      map.fitBounds(reg.bounds, { padding: [30, 30], maxZoom: reg.zoom || 11, animate: true });
    }
  }, [selectedState, singlePropertyMode]);

  // Plot Markers & Spatial Clustering
  const renderMarkers = useCallback(() => {
    if (!mapInstanceRef.current || !markerGroupRef.current) return;

    const map = mapInstanceRef.current;
    const markerGroup = markerGroupRef.current;
    const circleGroup = circleGroupRef.current;

    markerGroup.clearLayers();
    circleGroup.clearLayers();
    markersByIdRef.current = {};

    const currentZoom = map.getZoom();
    const validProps = [];
    let unmapped = 0;

    properties.forEach((prop) => {
      const lat = prop.location?.latitude ?? prop.latitude;
      const lng = prop.location?.longitude ?? prop.longitude;
      if (isValidIndiaCoordinate(lat, lng)) {
        validProps.push({ ...prop, _lat: lat, _lng: lng });
      } else {
        unmapped++;
      }
    });

    setUnmappedCount(unmapped);
    if (validProps.length === 0) return;

    if (approximateCircle) {
      validProps.forEach((prop) => {
        L.circle([prop._lat, prop._lng], {
          color: '#20543F',
          weight: 1.5,
          fillColor: '#19A77C',
          fillOpacity: 0.12,
          radius: 350,
        }).addTo(circleGroup);
      });
    }

    const CLUSTER_PIXEL_RADIUS = 55;
    const clusters = [];
    const visited = new Set();

    validProps.forEach((p, idx) => {
      if (visited.has(p.id)) return;

      const pPoint = map.latLngToLayerPoint([p._lat, p._lng]);
      const group = [p];
      visited.add(p.id);

      if (!singlePropertyMode && currentZoom < 12) {
        for (let j = idx + 1; j < validProps.length; j++) {
          const other = validProps[j];
          if (visited.has(other.id)) continue;

          const otherPoint = map.latLngToLayerPoint([other._lat, other._lng]);
          const dist = pPoint.distanceTo(otherPoint);
          if (dist < CLUSTER_PIXEL_RADIUS) {
            group.push(other);
            visited.add(other.id);
          }
        }
      }

      clusters.push(group);
    });

    clusters.forEach((group) => {
      if (group.length > 1) {
        const minRent = Math.min(...group.map((p) => getRentRupees(p)));
        const centerLat = group.reduce((sum, p) => sum + p._lat, 0) / group.length;
        const centerLng = group.reduce((sum, p) => sum + p._lng, 0) / group.length;
        const containsSelected = group.some((p) => p.id === selectedPropertyId);

        const clusterIcon = L.divIcon({
          className: 'sovereign-cluster-marker',
          html: `
            <div style="
              display: inline-flex;
              align-items: center;
              gap: 6px;
              background-color: ${containsSelected ? '#C5A46D' : '#10271E'};
              color: ${containsSelected ? '#071A14' : '#F4F7F3'};
              font-family: 'Manrope', system-ui, sans-serif;
              font-size: 11px;
              font-weight: 700;
              padding: 4px 10px;
              border-radius: 9999px;
              border: 2px solid #FFFFFF;
              box-shadow: 0 4px 14px rgba(7, 26, 20, 0.4);
              cursor: pointer;
              white-space: nowrap;
              transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
            ">
              <span style="
                background-color: ${containsSelected ? '#10271E' : '#C5A46D'};
                color: ${containsSelected ? '#F4F7F3' : '#071A14'};
                width: 18px;
                height: 18px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 10px;
                font-weight: 800;
              ">${group.length}</span>
              <span>${group.length} Homes &bull; from ${formatINR(minRent)}</span>
            </div>
          `,
          iconSize: [120, 32],
          iconAnchor: [60, 16],
        });

        const clusterMarker = L.marker([centerLat, centerLng], {
          icon: clusterIcon,
          zIndexOffset: containsSelected ? 1000 : 200,
        }).addTo(markerGroup);

        clusterMarker.on('click', () => {
          const groupBounds = L.latLngBounds(group.map((p) => [p._lat, p._lng]));
          map.fitBounds(groupBounds, { padding: [60, 60], maxZoom: 14, animate: true });
        });

        group.forEach((p) => {
          markersByIdRef.current[p.id] = clusterMarker;
        });
      } else {
        const prop = group[0];
        const isSelected = selectedPropertyId === prop.id;
        const rentRupees = getRentRupees(prop);
        const rentFormatted = formatINR(rentRupees);

        const markerBg = isSelected ? '#C5A46D' : '#10271E';
        const markerText = isSelected ? '#071A14' : '#F4F7F3';
        const zIndex = isSelected ? 10000 : 100;

        const customPriceIcon = L.divIcon({
          className: 'sovereign-price-marker',
          html: `
            <div style="
              position: relative;
              display: inline-flex;
              flex-direction: column;
              align-items: center;
              cursor: pointer;
              filter: drop-shadow(0 3px 6px rgba(7, 26, 20, 0.35));
              transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
              transform: ${isSelected ? 'scale(1.14)' : 'scale(1)'};
            ">
              <div style="
                background-color: ${markerBg};
                color: ${markerText};
                font-family: 'Manrope', system-ui, -apple-system, sans-serif;
                font-size: 11px;
                font-weight: 700;
                padding: 4px 9px;
                border-radius: 9999px;
                border: 1.8px solid #FFFFFF;
                white-space: nowrap;
                letter-spacing: -0.01em;
                display: flex;
                align-items: center;
                gap: 3px;
                box-shadow: ${isSelected ? '0 0 0 3px rgba(197, 164, 109, 0.50)' : 'none'};
              ">
                ${isSelected ? '★ ' : ''}${rentFormatted}
              </div>
              <div style="
                width: 0;
                height: 0;
                border-left: 5px solid transparent;
                border-right: 5px solid transparent;
                border-top: 6px solid ${markerBg};
                margin-top: -1px;
              "></div>
            </div>
          `,
          iconSize: [76, 32],
          iconAnchor: [38, 30],
          popupAnchor: [0, -32],
        });

        const popupContent = `
          <div style="font-family: 'Manrope', system-ui, sans-serif; min-width: 230px; max-width: 260px; padding: 2px;">
            <div style="position: relative; width: 100%; height: 110px; border-radius: 8px; overflow: hidden; margin-bottom: 8px; background-color: #E8E2D5;">
              <img 
                src="${prop.coverImage || prop.primaryImage || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=400&q=80'}" 
                alt="${prop.title}" 
                style="width: 100%; height: 100%; object-fit: cover;" 
              />
              <div style="position: absolute; top: 6px; left: 6px; background-color: #10271E; color: #F4F7F3; font-size: 9px; font-weight: 700; padding: 2px 6px; border-radius: 9999px; text-transform: uppercase;">
                ${prop.category ? translateCategory(prop.category, lang) : t('verification.PROPERTY_VERIFIED')}
              </div>
            </div>
            <div style="font-family: 'DM Serif Display', Georgia, serif; font-weight: 700; color: #10271E; font-size: 13px; margin-bottom: 3px; line-height: 1.35; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;">
              ${lang === 'en' ? prop.title : buildLocalizedPropertyHeadline(prop, lang)}
            </div>
            <div style="color: #52675C; font-size: 11px; margin-bottom: 6px; display: flex; align-items: center; gap: 3px;">
              <span>📍</span>
              <span>${prop.location?.locality || ''}, ${prop.location?.city || ''}</span>
            </div>
            <div style="font-weight: 800; color: #10271E; font-size: 14px; margin-bottom: 8px;">
              ${rentFormatted} <span style="font-size: 10px; font-weight: normal; color: #52675C;">${t('property.perMonth')}</span>
            </div>
            <a href="/properties/${prop.id}" style="display: block; text-align: center; background-color: #10271E; color: #F4F7F3; font-size: 11px; font-weight: 600; padding: 7px 12px; border-radius: 6px; text-decoration: none; box-shadow: 0 2px 6px rgba(7, 26, 20, 0.25);">
              ${t('mapControls.viewDetailsTerms')} &rarr;
            </a>
          </div>
        `;

        const marker = L.marker([prop._lat, prop._lng], {
          icon: customPriceIcon,
          zIndexOffset: zIndex,
        })
          .bindPopup(popupContent, {
            maxWidth: 280,
            className: 'sovereign-leaflet-popup',
          })
          .addTo(markerGroup);

        marker.on('click', () => {
          if (onPropertySelect) onPropertySelect(prop);
        });

        markersByIdRef.current[prop.id] = marker;
      }
    });
  }, [properties, selectedPropertyId, approximateCircle, singlePropertyMode, onPropertySelect, lang, t]);

  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    renderMarkers();
    const handleZoomOrMove = () => renderMarkers();

    map.on('zoomend', handleZoomOrMove);
    return () => {
      map.off('zoomend', handleZoomOrMove);
    };
  }, [renderMarkers]);

  // Initial bounds auto-fit (only fit single property or filtered state properties; default Pan-India shows full India)
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    const validBounds = properties
      .map((p) => [p.location?.latitude ?? p.latitude, p.location?.longitude ?? p.longitude])
      .filter(([lat, lng]) => isValidIndiaCoordinate(lat, lng));

    if (singlePropertyMode && validBounds.length === 1) {
      map.setView(validBounds[0], 14, { animate: true });
    } else if (validBounds.length > 0 && selectedState) {
      const boundsObj = L.latLngBounds(validBounds);
      map.fitBounds(boundsObj, { padding: [50, 50], maxZoom: 13, animate: true });
    }
  }, [properties.length, singlePropertyMode, selectedState]);

  // Focus map when selectedPropertyId changes from outside
  useEffect(() => {
    if (!selectedPropertyId || !mapInstanceRef.current) return;
    const selectedProp = properties.find((p) => p.id === selectedPropertyId);
    if (!selectedProp) return;

    const lat = selectedProp.location?.latitude ?? selectedProp.latitude;
    const lng = selectedProp.location?.longitude ?? selectedProp.longitude;

    if (isValidIndiaCoordinate(lat, lng)) {
      const map = mapInstanceRef.current;
      map.flyTo([lat, lng], Math.max(map.getZoom(), 13), {
        animate: true,
        duration: 0.8,
      });

      const marker = markersByIdRef.current[selectedPropertyId];
      if (marker && marker.openPopup && typeof marker.openPopup === 'function') {
        marker.openPopup();
      }
    }
  }, [selectedPropertyId, properties]);

  // Fly to Region Preset
  const handleRegionSelect = (preset) => {
    setActiveRegion(preset.id);
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    if (preset.bounds) {
      map.fitBounds(preset.bounds, { padding: [25, 25], maxZoom: 13, animate: true, duration: 1.0 });
    } else if (preset.center) {
      map.flyTo(preset.center, preset.zoom, { animate: true, duration: 1.2 });
    }
  };

  // Browser GPS Geolocation Handler
  const handleMyLocation = () => {
    if (!navigator.geolocation || !mapInstanceRef.current) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;

        if (!isValidIndiaCoordinate(lat, lng)) {
          alert('Your current location appears outside of India.');
          return;
        }

        const map = mapInstanceRef.current;
        map.flyTo([lat, lng], 13, { animate: true, duration: 1.2 });

        const deviceIcon = L.divIcon({
          className: 'device-location-dot',
          html: `
            <div style="position: relative; width: 20px; height: 20px; display: flex; align-items: center; justify-content: center;">
              <div style="position: absolute; width: 100%; height: 100%; border-radius: 50%; background: #103D32; opacity: 0.3; animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
              <div style="width: 12px; height: 12px; border-radius: 50%; background: #103D32; border: 2.5px solid #FFFFFF; box-shadow: 0 2px 6px rgba(0,0,0,0.3);"></div>
            </div>
          `,
          iconSize: [20, 20],
          iconAnchor: [10, 10],
        });
        L.marker([lat, lng], { icon: deviceIcon }).addTo(map).bindPopup(`<b>${t('mapControls.youAreHere')}</b>`).openPopup();
      },
      () => {
        setLocating(false);
        alert('Could not retrieve device location. Use the region bar or State/UT filter to explore anywhere in India.');
      },
      { timeout: 8000 }
    );
  };

  // Reset to Full India View
  const handleResetView = () => {
    setActiveRegion('ALL');
    if (!mapInstanceRef.current) return;
    mapInstanceRef.current.fitBounds(ALL_INDIA_VIEW_BOUNDS, { padding: [20, 20], animate: true, duration: 1.0 });
  };

  const getPresetLabel = (preset) => {
    if (preset.stateFilter) return translateStateName(preset.stateFilter, lang);
    const keyMap = {
      ALL: 'mapControls.presetAll',
      NORTH: 'mapControls.presetNorth',
      SOUTH: 'mapControls.presetSouth',
      NORTHEAST: 'mapControls.presetNortheast',
      WEST: 'mapControls.presetWest',
      EAST: 'mapControls.presetEast',
    };
    return keyMap[preset.id] ? t(keyMap[preset.id]) : preset.name;
  };

  return (
    <div className={`relative w-full h-full min-h-[380px] rounded-heritage-xl overflow-hidden border border-sand shadow-card bg-ivory flex flex-col ${className}`}>
      {/* 1. TOP REGIONAL QUICK-JUMP CHIPS */}
      {showRegionBar && !singlePropertyMode && (
        <div className="absolute top-3 left-3 right-14 z-20 flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none pointer-events-auto">
          <div className="flex items-center gap-1.5 p-1 bg-white/95 backdrop-blur-md rounded-full border border-sand shadow-elevated">
            {REGION_PRESETS.map((preset) => {
              const isActive = activeRegion === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleRegionSelect(preset)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    isActive
                      ? 'bg-forest text-white shadow-xs'
                      : 'text-graphite hover:text-forest hover:bg-ivory'
                  }`}
                >
                  {getPresetLabel(preset)}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. TOP RIGHT TOOLBAR: Layer Switcher, Boundaries Toggle & GPS Locator */}
      <div className="absolute top-3 right-3 z-20 flex flex-col items-end gap-1.5 pointer-events-auto">
        <button
          type="button"
          onClick={handleMyLocation}
          disabled={locating}
          title={t('mapControls.zoomMyLocation')}
          className="w-9 h-9 rounded-full bg-white border border-sand shadow-elevated flex items-center justify-center text-forest hover:bg-ivory transition-colors cursor-pointer"
          aria-label={t('mapControls.zoomMyLocation')}
        >
          <LocateFixed className={`w-4 h-4 ${locating ? 'animate-spin text-brass' : ''}`} />
        </button>

        <button
          type="button"
          onClick={handleResetView}
          title={t('mapControls.resetFullIndia')}
          className="w-9 h-9 rounded-full bg-white border border-sand shadow-elevated flex items-center justify-center text-forest hover:bg-ivory transition-colors cursor-pointer"
          aria-label={t('mapControls.resetFullIndia')}
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        {!singlePropertyMode && (
          <button
            type="button"
            onClick={() => setShowBoundaries((v) => !v)}
            title={showBoundaries ? t('mapControls.hideBoundaries') : t('mapControls.showBoundaries')}
            className={`w-9 h-9 rounded-full border shadow-elevated flex items-center justify-center transition-colors cursor-pointer ${
              showBoundaries
                ? 'bg-forest text-white border-forest'
                : 'bg-white text-forest border-sand hover:bg-ivory'
            }`}
            aria-label={t('mapControls.showBoundaries')}
          >
            <MapIcon className="w-4 h-4" />
          </button>
        )}

        {showStyleSwitcher && (
          <div className="relative">
            <button
              type="button"
              onClick={() => setStyleMenuOpen(!styleMenuOpen)}
              title={t('mapControls.changeStyle')}
              className="w-9 h-9 rounded-full bg-white border border-sand shadow-elevated flex items-center justify-center text-forest hover:bg-ivory transition-colors cursor-pointer"
              aria-label={t('mapControls.changeStyle')}
            >
              <Layers className="w-4 h-4" />
            </button>

            {styleMenuOpen && (
              <div className="absolute right-0 top-11 w-56 bg-white rounded-heritage border border-sand shadow-elevated p-1.5 z-30 animate-in fade-in slide-in-from-top-1">
                <span className="text-[10px] font-bold text-muted uppercase tracking-wider px-2 block mb-1">
                  {t('mapControls.cartographyLayer')}
                </span>
                {Object.values(TILE_PROVIDERS).map((provider) => (
                  <button
                    key={provider.id}
                    type="button"
                    onClick={() => {
                      setActiveTileStyle(provider.id);
                      setStyleMenuOpen(false);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                      activeTileStyle === provider.id
                        ? 'bg-forest/10 text-forest'
                        : 'text-graphite hover:bg-ivory'
                    }`}
                  >
                    <span>{provider.labelKey ? t(provider.labelKey) : provider.name}</span>
                    {activeTileStyle === provider.id && <span className="w-1.5 h-1.5 rounded-full bg-brass" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 3. LEAFLET MAP CONTAINER */}
      <div ref={mapContainerRef} className="w-full flex-1 z-10" />

      {/* 4. BOTTOM STATUS BAR: Cartographic Integrity, Legend & Privacy Notice */}
      <div className="absolute bottom-2 left-2 right-2 z-20 pointer-events-none flex flex-wrap items-center justify-between gap-2">
        {approximateCircle && (
          <div className="bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-heritage text-[11px] font-medium text-graphite border border-sand shadow-subtle flex items-center gap-1.5 pointer-events-auto">
            <ShieldCheck className="w-3.5 h-3.5 text-forest shrink-0" />
            <span>{t('mapControls.privacyRing')}</span>
          </div>
        )}

        {selectable && (
          <div className="bg-forest text-white px-3.5 py-1.5 rounded-heritage text-xs font-bold shadow-card border border-brass/40 flex items-center gap-1.5 pointer-events-auto">
            <MapPin className="w-3.5 h-3.5 text-brass" />
            <span>{t('mapControls.clickToPin')}</span>
          </div>
        )}

        {unmappedCount > 0 && (
          <div className="bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-heritage text-[10px] font-semibold text-muted border border-sand shadow-subtle flex items-center gap-1 pointer-events-auto">
            <Info className="w-3 h-3 text-brass" />
            <span>{t('mapControls.coordsPending', { count: unmappedCount })}</span>
          </div>
        )}

        <div className="bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-heritage text-[10px] font-semibold text-forest border border-sand shadow-subtle flex items-center gap-2 pointer-events-auto ml-auto">
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-0.5 bg-forest inline-block" />
            <span>{t('mapControls.statesLegend')}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-0.5 border-b border-dashed border-[#8C6218] inline-block" />
            <span>{t('mapControls.utsLegend')}</span>
          </span>
          <span className="hidden sm:inline text-muted">&bull;</span>
          <span className="hidden sm:inline font-bold">Survey of India Reference</span>
        </div>
      </div>
    </div>
  );
}

export default PropertyMap;
