import { z } from 'zod';

export const initiateVerificationSchema = z.object({
  dealId: z.string().optional(),
  propertyId: z.string().min(1, 'Property ID is required'),
  tenantId: z.string().min(1, 'Tenant ID is required'),
  targetState: z.string().min(2, 'State jurisdiction is required'),
  targetPoliceStation: z.string().min(5, 'Local Police Station is required'),
});

export const tenantConsentSchema = z.object({
  consentGiven: z.literal(true, {
    errorMap: () => ({ message: 'Informed consent is mandatory under the DPDP Act 2023 to proceed with verification.' }),
  }),
  consentVersion: z.string().default('DPDP-2023-V1.2'),
});

export const submitPoliceReferenceSchema = z.object({
  officialReferenceNumber: z.string().min(4, 'Official acknowledgement/reference number is required'),
  officialPortalUrl: z.string().url('A valid official portal URL is required'),
  submissionDate: z.string().min(1, 'Submission date is required'),
});

