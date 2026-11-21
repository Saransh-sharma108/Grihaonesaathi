import { z } from 'zod';

export const createNegotiationSchema = z.object({
  propertyId: z.string().min(1, 'Property ID is required'),
  proposedRentRupees: z.number().positive('Proposed rent must be positive'),
  proposedDepositRupees: z.number().nonnegative('Proposed deposit cannot be negative'),
  proposedMoveIn: z.string().min(1, 'Proposed move-in date is required'),
  note: z.string().optional(),
});

export const counterofferSchema = z.object({
  proposedRentRupees: z.number().positive('Counter rent must be positive'),
  proposedDepositRupees: z.number().nonnegative('Counter deposit cannot be negative'),
  proposedMoveIn: z.string().min(1, 'Counter move-in date is required'),
  note: z.string().optional(),
});

