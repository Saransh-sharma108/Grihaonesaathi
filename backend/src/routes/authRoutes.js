import { Router } from 'express';
import AuthController from '../controllers/authController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import {
  registerSchema,
  predefinedAccountClaimSchema,
  loginSchema,
  roleSwitchSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyEmailOtpSchema,
  resendEmailOtpSchema
} from '../validators/authValidators.js';

const router = Router();

router.get('/predefined-accounts', authLimiter, AuthController.getPredefinedAccounts);
router.post('/predefined-accounts/claim', authLimiter, validate(predefinedAccountClaimSchema), AuthController.claimPredefinedAccount);
router.post('/register', authLimiter, validate(registerSchema), AuthController.register);
router.post('/login', authLimiter, validate(loginSchema), AuthController.login);
router.post('/refresh', authLimiter, AuthController.refreshToken);
router.post('/forgot-password', authLimiter, validate(forgotPasswordSchema), AuthController.forgotPassword);
router.post('/reset-password', authLimiter, validate(resetPasswordSchema), AuthController.resetPassword);

// Legacy Google OAuth endpoints; email authentication uses the generic OTP routes below.
router.get('/google/status', AuthController.getGoogleOAuthStatus);
router.get('/google/url', authLimiter, AuthController.getGoogleAuthUrl);
router.get('/google/callback', authLimiter, AuthController.handleGoogleCallback);
router.post('/email/verify-otp', authLimiter, validate(verifyEmailOtpSchema), AuthController.verifyEmailOtp);
router.post('/email/resend-otp', authLimiter, validate(resendEmailOtpSchema), AuthController.resendEmailOtp);
router.post('/google/verify-otp', authLimiter, validate(verifyEmailOtpSchema), AuthController.verifyEmailOtp);
router.post('/google/resend-otp', authLimiter, validate(resendEmailOtpSchema), AuthController.resendEmailOtp);

router.post('/switch-role', authenticate, validate(roleSwitchSchema), AuthController.switchRole);
router.get('/me', authenticate, AuthController.getMe);
router.get('/sessions', authenticate, AuthController.getSessions);
router.delete('/sessions/:sessionId', authenticate, AuthController.revokeSession);
router.get('/activity', authenticate, AuthController.getAccountActivity);
router.post('/logout', authLimiter, AuthController.logout);

export default router;

