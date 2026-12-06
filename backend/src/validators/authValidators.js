import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').max(254),
  password: z.string()
    .min(8, 'Password must be at least 8 characters long')
    .max(72, 'Password must be at most 72 characters long')
    .refine((password) => Buffer.byteLength(password, 'utf8') <= 72, 'Password is too long'),
  confirmPassword: z.string().min(1, 'Please confirm your password'),
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(100),
  phone: z.string()
    .trim()
    .min(10, 'Enter a valid Indian mobile number')
    .max(16, 'Enter a valid Indian mobile number')
    .refine((phone) => /^(?:\+?91)?[6-9]\d{9}$/.test(phone.replace(/[\s()-]/g, '')), 'Enter a valid Indian mobile number'),
  role: z.enum(['RENTER', 'LANDLORD']).default('RENTER'),
  termsAccepted: z.literal(true, {
    errorMap: () => ({ message: 'You must accept the Terms of Service & Privacy Policy to create an account' }),
  }),
}).superRefine(({ password, confirmPassword }, context) => {
  if (password !== confirmPassword) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['confirmPassword'],
      message: 'Passwords do not match',
    });
  }
});

export const predefinedAccountClaimSchema = z.object({
  accountId: z.string().trim().min(1).max(100),
  password: z.string()
    .min(8, 'Password must be at least 8 characters long')
    .max(72, 'Password must be at most 72 characters long')
    .refine((password) => Buffer.byteLength(password, 'utf8') <= 72, 'Password is too long'),
  confirmPassword: z.string().min(1, 'Please confirm your password'),
  phone: z.string()
    .trim()
    .min(10, 'Enter a valid Indian mobile number')
    .max(16, 'Enter a valid Indian mobile number')
    .refine((phone) => /^(?:\+?91)?[6-9]\d{9}$/.test(phone.replace(/[\s()-]/g, '')), 'Enter a valid Indian mobile number'),
  termsAccepted: z.literal(true, {
    errorMap: () => ({ message: 'You must accept the Terms of Service & Privacy Policy to create an account' }),
  }),
}).superRefine(({ password, confirmPassword }, context) => {
  if (password !== confirmPassword) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['confirmPassword'],
      message: 'Passwords do not match',
    });
  }
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').max(254).optional(),
  identifier: z.string().trim().min(1).max(254).optional(),
  password: z.string().min(1, 'Password is required'),
}).refine(({ email, identifier }) => Boolean(identifier || email), {
  message: 'Email address or username is required',
  path: ['identifier'],
});

export const roleSwitchSchema = z.object({
  targetRole: z.enum(['RENTER', 'LANDLORD', 'ADMIN']),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').max(254),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Password reset token is required'),
  newPassword: z.string()
    .min(8, 'New password must be at least 8 characters long')
    .max(72, 'Password must be at most 72 characters long')
    .refine((password) => Buffer.byteLength(password, 'utf8') <= 72, 'Password is too long'),
});

export const verifyEmailOtpSchema = z.object({
  otp: z.string().length(6, 'Verification code must be exactly 6 digits').regex(/^\d{6}$/, 'Verification code must be 6 numeric digits'),
});

export const resendEmailOtpSchema = z.object({});

