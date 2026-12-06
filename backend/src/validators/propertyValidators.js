import { z } from 'zod';
import { validateApprovedRegionAndCity } from '../constants/regions.js';

export const propertyCreateSchema = z.object({
  title: z.string().min(10, 'Title must be at least 10 characters').max(200),
  description: z.string().min(30, 'Description must be at least 30 characters'),
  category: z.enum([
    'APARTMENT',
    'INDEPENDENT_HOUSE',
    'FLAT',
    'PG',
    'ROOM',
    'SHARED_ACCOMMODATION',
    'HOSTEL',
    'STUDIO',
    'COMMERCIAL',
  ]),
  monthlyRentRupees: z.number().positive('Monthly rent must be greater than zero'),
  securityDepositRupees: z.number().nonnegative('Security deposit cannot be negative'),
  maintenanceRupees: z.number().nonnegative().default(0),
  furnishing: z.enum(['UNFURNISHED', 'SEMI_FURNISHED', 'FULLY_FURNISHED']).default('UNFURNISHED'),
  bedrooms: z.number().int().min(1).max(20).default(1),
  bathrooms: z.number().int().min(1).max(20).default(1),
  balconies: z.number().int().min(0).max(10).default(0),
  carpetAreaSqft: z.number().positive('Carpet area must be greater than zero'),
  floorNumber: z.number().int().min(0).default(0),
  totalFloors: z.number().int().min(1).default(1),
  preferredTenants: z.array(z.string()).default([]),
  availableFrom: z.string().min(1, 'Available from date is required'),
  location: z.object({
    state: z.string().min(2, 'State is required'),
    district: z.string().optional(),
    city: z.string().min(2, 'City is required'),
    locality: z.string().min(2, 'Locality is required'),
    subLocality: z.string().optional(),
    postalCode: z.string().min(4, 'Valid PIN code is required'),
    exactAddress: z.string().min(5, 'Exact address is required'),
    landmark: z.string().optional(),
    latitude: z.number(),
    longitude: z.number(),
  }).superRefine((loc, ctx) => {
    const check = validateApprovedRegionAndCity(loc.state, loc.city);
    if (!check.valid) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: check.reason,
        path: check.region ? ['city'] : ['state'],
      });
    }
  }),
  amenities: z.array(z.string()).default([]),
  images: z.array(z.string().url()).min(1, 'At least one property photo is required'),
});

export const propertySearchSchema = z.object({
  state: z.string().optional(),
  city: z.string().optional(),
  locality: z.string().optional(),
  category: z.string().optional(),
  minRent: z.string().optional(),
  maxRent: z.string().optional(),
  bedrooms: z.string().optional(),
  furnishing: z.string().optional(),
  sortBy: z.enum(['latest', 'rent_asc', 'rent_desc', 'relevance']).default('latest'),
  page: z.string().optional().default('1'),
  limit: z.string().optional().default('12'),
});

export const propertyStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'PAUSED']),
});

export const nearbySearchSchema = z.object({
  lat: z.string(),
  lng: z.string(),
  radiusKm: z.string().optional().default('25'),
});

