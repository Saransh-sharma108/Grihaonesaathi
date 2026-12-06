import AuthService from '../services/authService.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';
import { recordAuditLog } from '../middleware/auditLogger.js';
import config from '../config/env.js';

const authCookiePath = `/api/${config.apiVersion}/auth`;

function authCookieOptions(maxAge, path) {
  return {
    httpOnly: true,
    secure: config.nodeEnv === 'production',
    sameSite: 'strict',
    maxAge,
    path,
  };
}

function setAuthCookies(res, result) {
  res.cookie('refresh_token', result.refreshToken, authCookieOptions(7 * 24 * 3600 * 1000, authCookiePath));
  res.cookie('access_token', result.accessToken, authCookieOptions(15 * 60 * 1000, '/'));
}

function setOtpCookie(res, sessionToken) {
  res.cookie('otp_session', sessionToken, authCookieOptions(5 * 60 * 1000, authCookiePath));
}

function clearAuthCookies(res) {
  res.clearCookie('access_token', authCookieOptions(undefined, '/'));
  res.clearCookie('refresh_token', authCookieOptions(undefined, authCookiePath));
  res.clearCookie('otp_session', authCookieOptions(undefined, authCookiePath));
}

function requestContext(req) {
  return {
    ipAddress: req.ip,
    userAgent: req.get('user-agent') || null,
  };
}

function publicAuthResult(result) {
  const { accessToken, refreshToken, sessionToken, sessionId, ...publicData } = result;
  return publicData;
}

export class AuthController {
  static async getPredefinedAccounts(req, res, next) {
    try {
      const profiles = await AuthService.getPredefinedAccounts();
      return successResponse(res, profiles);
    } catch (err) {
      next(err);
    }
  }

  static async claimPredefinedAccount(req, res, next) {
    try {
      const result = await AuthService.claimPredefinedAccount(req.validatedBody);
      setOtpCookie(res, result.sessionToken);
      return successResponse(res, publicAuthResult(result), 202);
    } catch (err) {
      next(err);
    }
  }

  static async register(req, res, next) {
    try {
      const result = await AuthService.register(req.validatedBody);
      setOtpCookie(res, result.sessionToken);
      return successResponse(res, publicAuthResult(result), 202);
    } catch (err) {
      next(err);
    }
  }

  static async login(req, res, next) {
    try {
      const result = await AuthService.login({ ...req.validatedBody, sessionInfo: requestContext(req) });
      if (result.requiresEmailVerification) {
        setOtpCookie(res, result.sessionToken);
      } else {
        setAuthCookies(res, result);
      }
      return successResponse(res, publicAuthResult(result), result.requiresEmailVerification ? 202 : 200);
    } catch (err) {
      next(err);
    }
  }

  static switchRole(req, res, next) {
    try {
      const { targetRole } = req.validatedBody;
      const result = AuthService.switchRole(req.user.id, targetRole);

      recordAuditLog(req.user, 'ROLE_SWITCH', 'USER', req.user.id, { from: req.user.activeRole, to: targetRole }, req);
      return successResponse(res, publicAuthResult(result));
    } catch (err) {
      next(err);
    }
  }

  static getMe(req, res, next) {
    try {
      const user = AuthService.getMe(req.user.id);
      if (!user) {
        return errorResponse(res, 'User profile not found.', 'NOT_FOUND', 404);
      }
      return successResponse(res, user);
    } catch (err) {
      next(err);
    }
  }

  static logout(req, res) {
    try {
      AuthService.logout({
        accessToken: req.cookies?.access_token,
        refreshToken: req.cookies?.refresh_token,
      });
    } finally {
      clearAuthCookies(res);
    }
    return successResponse(res, { message: 'Logged out successfully.' });
  }

  static async forgotPassword(req, res, next) {
    try {
      const { email } = req.validatedBody;
      const result = await AuthService.forgotPassword(email);
      return successResponse(res, result);
    } catch (err) {
      next(err);
    }
  }

  static async resetPassword(req, res, next) {
    try {
      const { token, newPassword } = req.validatedBody;
      const result = await AuthService.resetPassword({ token, newPassword });
      clearAuthCookies(res);
      return successResponse(res, result);
    } catch (err) {
      next(err);
    }
  }

  static async refreshToken(req, res, next) {
    try {
      const result = await AuthService.refreshToken(req.cookies?.refresh_token, requestContext(req));
      setAuthCookies(res, result);
      return successResponse(res, publicAuthResult(result));
    } catch (err) {
      next(err);
    }
  }

  static getGoogleOAuthStatus(req, res) {
    const status = AuthService.getGoogleOAuthStatus();
    return successResponse(res, status);
  }

  static getGoogleAuthUrl(req, res, next) {
    try {
      const role = req.query.role || 'RENTER';
      const intent = req.query.intent === 'register' ? 'register' : 'login';
      const termsAccepted = req.query.termsAccepted === 'true';
      const result = AuthService.getGoogleAuthUrl(role, { intent, termsAccepted });
      return successResponse(res, result);
    } catch (err) {
      next(err);
    }
  }

  static async handleGoogleCallback(req, res) {
    try {
      if (req.query.error) throw new Error('Google authorization was not completed.');
      const { code, state } = req.query;
      const result = await AuthService.handleGoogleCallback({ code, state });
      setOtpCookie(res, result.sessionToken);
      const targetUrl = new URL('/auth', config.frontendUrl);
      targetUrl.searchParams.set('step', 'verify-otp');
      targetUrl.searchParams.set('email', result.email);
      res.set('Cache-Control', 'no-store');
      res.set('Referrer-Policy', 'no-referrer');
      return res.redirect(targetUrl.toString());
    } catch (err) {
      const targetUrl = new URL('/auth', config.frontendUrl);
      res.clearCookie('otp_session', authCookieOptions(undefined, authCookiePath));
      targetUrl.searchParams.set('error', 'google_auth_failed');
      res.set('Cache-Control', 'no-store');
      res.set('Referrer-Policy', 'no-referrer');
      return res.redirect(targetUrl.toString());
    }
  }

  static async verifyEmailOtp(req, res, next) {
    try {
      const result = await AuthService.verifyEmailOtp({
        ...req.validatedBody,
        sessionToken: req.cookies?.otp_session,
        sessionInfo: requestContext(req),
      });
      if (result.registrationExists) {
        res.clearCookie('otp_session', authCookieOptions(undefined, authCookiePath));
        return successResponse(res, result);
      }

      setAuthCookies(res, result);
      res.clearCookie('otp_session', authCookieOptions(undefined, authCookiePath));

      recordAuditLog(result.user, 'USER_EMAIL_OTP_VERIFIED', 'USER', result.user.id, { role: result.user.activeRole }, req);

      return successResponse(res, publicAuthResult(result));
    } catch (err) {
      next(err);
    }
  }

  static async resendEmailOtp(req, res, next) {
    try {
      const result = await AuthService.resendEmailOtp({ sessionToken: req.cookies?.otp_session });
      setOtpCookie(res, req.cookies?.otp_session);
      return successResponse(res, result);
    } catch (err) {
      next(err);
    }
  }

  static getSessions(req, res, next) {
    try {
      return successResponse(res, AuthService.getSessions(req.user.id, req.user.sessionId));
    } catch (err) {
      next(err);
    }
  }

  static revokeSession(req, res, next) {
    try {
      AuthService.revokeSession(req.user.id, req.params.sessionId);
      return successResponse(res, { message: 'Session revoked.' });
    } catch (err) {
      next(err);
    }
  }

  static getAccountActivity(req, res, next) {
    try {
      return successResponse(res, AuthService.getActivity(req.user.id, req.query.limit));
    } catch (err) {
      next(err);
    }
  }
}

export default AuthController;

