// Griha Saathi — Location Validation Service
// Strictly enforces Indian geographic boundaries and prevents fabricated coordinates

import { INDIAN_STATES_AND_UTS, INDIA_GEO_BOUNDS } from '../constants/geoData.js';
import { validateApprovedRegionAndCity } from '../../../constants/regions.js';

export class LocationValidationService {
  /**
   * Normalizes any input state/UT name to its official Census of India standard name
   * @param {string} stateInput
   * @returns {{ valid: boolean, stateName: string|null, stateCode: string|null, isUT: boolean }}
   */
  static normalizeState(stateInput) {
    if (!stateInput || typeof stateInput !== 'string') {
      return { valid: false, stateName: null, stateCode: null, isUT: false };
    }

    const cleanInput = stateInput.trim().toLowerCase();

    for (const [code, info] of Object.entries(INDIAN_STATES_AND_UTS)) {
      if (info.name.toLowerCase() === cleanInput || code.toLowerCase() === cleanInput) {
        return { valid: true, stateName: info.name, stateCode: code, isUT: info.type === 'UT' };
      }
      if (info.aliases && info.aliases.some(alias => alias.toLowerCase() === cleanInput)) {
        return { valid: true, stateName: info.name, stateCode: code, isUT: info.type === 'UT' };
      }
    }

    // Fuzzy matching for common state abbreviations / compound names
    if (cleanInput.includes('delhi')) {
      return { valid: true, stateName: 'Delhi', stateCode: 'DL', isUT: true };
    }
    if (cleanInput.includes('kashmir') || cleanInput.includes('jammu')) {
      return { valid: true, stateName: 'Jammu and Kashmir', stateCode: 'JK', isUT: true };
    }
    if (cleanInput.includes('himachal')) {
      return { valid: true, stateName: 'Himachal Pradesh', stateCode: 'HP', isUT: false };
    }
    if (cleanInput.includes('chandigarh')) {
      return { valid: true, stateName: 'Chandigarh', stateCode: 'CH', isUT: true };
    }

    return { valid: false, stateName: null, stateCode: null, isUT: false };
  }

  /**
   * Validates whether geographic coordinates reside strictly within the sovereign territory of India
   * @param {number|string} latitude
   * @param {number|string} longitude
   * @returns {{ valid: boolean, lat: number|null, lng: number|null, reason: string|null }}
   */
  static validateCoordinates(latitude, longitude) {
    const lat = typeof latitude === 'string' ? parseFloat(latitude) : latitude;
    const lng = typeof longitude === 'string' ? parseFloat(longitude) : longitude;

    if (lat === null || lat === undefined || lng === null || lng === undefined) {
      return { valid: false, lat: null, lng: null, reason: 'Coordinates are missing' };
    }

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return { valid: false, lat: null, lng: null, reason: 'Coordinates are not finite numbers' };
    }

    // Rejection of null island / default 0,0 coordinates
    if (Math.abs(lat) < 0.0001 && Math.abs(lng) < 0.0001) {
      return { valid: false, lat: null, lng: null, reason: 'Coordinates are placed at Null Island (0, 0)' };
    }

    // India geographic envelope bounding check
    if (lat < INDIA_GEO_BOUNDS.minLat || lat > INDIA_GEO_BOUNDS.maxLat) {
      return {
        valid: false,
        lat,
        lng,
        reason: `Latitude ${lat} is outside Indian sovereign bounding envelope [${INDIA_GEO_BOUNDS.minLat}, ${INDIA_GEO_BOUNDS.maxLat}]`
      };
    }

    if (lng < INDIA_GEO_BOUNDS.minLng || lng > INDIA_GEO_BOUNDS.maxLng) {
      return {
        valid: false,
        lat,
        lng,
        reason: `Longitude ${lng} is outside Indian sovereign bounding envelope [${INDIA_GEO_BOUNDS.minLng}, ${INDIA_GEO_BOUNDS.maxLng}]`
      };
    }

    return { valid: true, lat, lng, reason: null };
  }

  /**
   * Validates Indian Postal Index Number (PIN Code)
   * Must be 6 digits, first digit cannot be 0
   * @param {string|number} pinCode
   * @returns {{ valid: boolean, formatted: string|null }}
   */
  static validatePinCode(pinCode) {
    if (!pinCode) {
      return { valid: false, formatted: null };
    }

    const cleanPin = String(pinCode).trim().replace(/\s+/g, '');
    const pinRegex = /^[1-9][0-9]{5}$/;

    if (!pinRegex.test(cleanPin)) {
      return { valid: false, formatted: null };
    }

    return { valid: true, formatted: cleanPin };
  }

  /**
   * Full location structure validation
   */
  static validateLocation(location) {
    const errors = [];

    if (!location) {
      return { valid: false, errors: ['Location object missing'], normalized: null };
    }

    const stateResult = this.normalizeState(location.state);
    const regionCityResult = validateApprovedRegionAndCity(location.state, location.city);

    if (!stateResult.valid || !regionCityResult.valid) {
      errors.push(
        regionCityResult.reason ||
          `Region '${location.state}' is outside approved areas (Jammu & Kashmir, Delhi, Punjab, Himachal Pradesh, Haryana)`
      );
    }

    if (!location.city || typeof location.city !== 'string' || location.city.trim().length < 2) {
      errors.push('City name is required and must be at least 2 characters');
    }

    if (!location.locality || typeof location.locality !== 'string' || location.locality.trim().length < 2) {
      errors.push('Locality name is required and must be at least 2 characters');
    }

    const pinResult = this.validatePinCode(location.postalCode || location.pinCode);
    if (!pinResult.valid) {
      errors.push(`Invalid 6-digit Indian PIN Code: '${location.postalCode || location.pinCode}'`);
    }

    const geoResult = this.validateCoordinates(location.latitude, location.longitude);
    if (!geoResult.valid) {
      errors.push(`Invalid geographic coordinates: ${geoResult.reason}`);
    }

    if (errors.length > 0) {
      return { valid: false, errors, normalized: null };
    }

    return {
      valid: true,
      errors: [],
      normalized: {
        country: 'India',
        state: regionCityResult.region.name,
        stateCode: regionCityResult.region.code,
        isUT: regionCityResult.region.type === 'Union Territory',
        district: location.district ? location.district.trim() : null,
        city: regionCityResult.normalizedCity || location.city.trim(),
        locality: location.locality.trim(),
        subLocality: location.subLocality ? location.subLocality.trim() : null,
        postalCode: pinResult.formatted,
        exactAddress: location.exactAddress ? location.exactAddress.trim() : null,
        landmark: location.landmark ? location.landmark.trim() : null,
        latitude: geoResult.lat,
        longitude: geoResult.lng,
      }
    };
  }
}

export default LocationValidationService;

