import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../services/api';
import {
  AlertCircle,
  Eye,
  EyeOff,
  KeyRound,
  CheckCircle,
  X,
  ShieldAlert,
  Mail,
  RotateCw,
  ArrowLeft,
} from 'lucide-react';
import { AuthBackground } from '../../components/architectural';

export function AuthPage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const requestedMode = searchParams.get('mode');
  const accountId = searchParams.get('accountId');
  const [isRegister, setIsRegister] = useState(requestedMode === 'claim' && Boolean(accountId));
  const navigate = useNavigate();
  const { login, claimPredefinedAccount, verifyEmailOtp } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState('');
  const [selectedRole, setSelectedRole] = useState('RENTER');
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(Boolean(accountId));
  const [profileError, setProfileError] = useState(null);
  const [emailVerificationStatus, setEmailVerificationStatus] = useState('not_configured');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successNotice, setSuccessNotice] = useState(null);

  // OTP Verification Flow State
  const step = searchParams.get('step');
  const urlEmail = searchParams.get('email');
  const isProfileFlow = Boolean(accountId);

  const isOtpStep = step === 'verify-otp';
  const [otpEmail, setOtpEmail] = useState(urlEmail || '');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpError, setOtpError] = useState(null);
  const [otpSuccess, setOtpSuccess] = useState(null);
  const [resendCooldown, setResendCooldown] = useState(60);
  const [expiresSeconds, setExpiresSeconds] = useState(300);
  const otpInputRefs = useRef([]);

  useEffect(() => {
    if (urlEmail) setOtpEmail(urlEmail);
  }, [urlEmail]);

  useEffect(() => {
    if (requestedMode === 'register') {
      navigate('/get-started', { replace: true });
    }
  }, [requestedMode, navigate]);

  useEffect(() => {
    if (!accountId) {
      setSelectedProfile(null);
      setProfileLoading(false);
      return undefined;
    }

    let active = true;
    setProfileLoading(true);
    setProfileError(null);
    api.getPredefinedAccounts()
      .then((response) => {
        if (!response.success || !response.data) {
          throw new Error('The selected account could not be loaded.');
        }
        const profile = response.data.accounts?.find((account) => account.id === accountId);
        if (!profile) {
          navigate('/get-started', { replace: true });
          return;
        }
        if (active) {
          setSelectedProfile(profile);
          setEmail(profile.email);
          setSelectedRole(profile.role);
          setEmailVerificationStatus(response.data.emailVerification?.status || 'not_configured');
        }
      })
      .catch((loadError) => {
        if (active) setProfileError(loadError.message || 'The selected account could not be loaded.');
      })
      .finally(() => {
        if (active) setProfileLoading(false);
      });

    return () => {
      active = false;
    };
  }, [accountId, navigate]);

  // Real-time timer countdowns for OTP step
  useEffect(() => {
    if (!isOtpStep) return;
    const timer = setInterval(() => {
      setExpiresSeconds((prev) => (prev > 0 ? prev - 1 : 0));
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [isOtpStep]);

  // Auto focus first OTP input box on step mount
  useEffect(() => {
    if (isOtpStep && otpInputRefs.current[0]) {
      otpInputRefs.current[0].focus();
    }
  }, [isOtpStep]);

  // Forgot Password Modal State
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotStep, setForgotStep] = useState('REQUEST'); // 'REQUEST' | 'RESET' | 'SENT' | 'DONE'
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState(null);
  const [forgotSuccess, setForgotSuccess] = useState(null);

  useEffect(() => {
    const resetTokenFromEmail = new URLSearchParams(window.location.hash.slice(1)).get('resetToken');
    if (!resetTokenFromEmail) return;

    setResetToken(resetTokenFromEmail);
    setForgotStep('RESET');
    setIsForgotModalOpen(true);
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessNotice(null);

    // Client-side Validation Checks
    if (isRegister) {
      if (!selectedProfile || !email.trim()) {
        setError(t('auth.errEnterEmail'));
        return;
      }
      if (!password || password.length < 8) {
        setError(t('auth.errPasswordLength'));
        return;
      }
      if (password !== confirmPassword) {
        setError(t('auth.errPasswordMismatch'));
        return;
      }
      if (!phone.trim()) {
        setError(t('auth.errPhoneRequired'));
        return;
      }
      if (!/^(?:\+?91)?[6-9]\d{9}$/.test(phone.trim().replace(/[\s()-]/g, ''))) {
        setError(t('auth.errPhoneInvalid'));
        return;
      }
      if (!termsAccepted) {
        setError(t('auth.errAcceptTerms'));
        return;
      }
    } else {
      if (!email.trim() || !password) {
        setError(t('auth.errLoginMissing'));
        return;
      }
    }

    setLoading(true);

    try {
      let authUser;
      if (isRegister) {
        authUser = await claimPredefinedAccount({
          accountId: selectedProfile.id,
          password,
          confirmPassword,
          phone: phone.trim(),
          termsAccepted: true,
        });
      } else {
        authUser = await login(email.trim(), password);
      }

      if (authUser?.requiresEmailVerification) {
        setOtpEmail(authUser.email);
        const otpParams = new URLSearchParams({
          step: 'verify-otp',
          flow: 'email',
          email: authUser.email,
        });
        if (selectedProfile) {
          otpParams.set('accountId', selectedProfile.id);
          otpParams.set('mode', 'claim');
        }
        navigate(`/auth?${otpParams.toString()}`, { replace: true });
        return;
      }

      // Navigate to respective workspace based on the authenticated user's actual active role
      const targetRole = authUser?.activeRole || selectedRole;
      if (targetRole === 'ADMIN') {
        navigate('/admin');
      } else if (targetRole === 'LANDLORD') {
        navigate('/landlord/dashboard');
      } else {
        navigate('/renter/dashboard');
      }
    } catch (err) {
      if (err.code === 'PREDEFINED_ACCOUNT_CONFLICT' && selectedProfile) {
        setIsRegister(false);
        setError(null);
        setSuccessNotice(err.message);
        navigate(`/auth?accountId=${encodeURIComponent(selectedProfile.id)}&mode=login`, { replace: true });
      } else {
        setError(err.message || t('auth.errAuthFailed'));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index, value) => {
    const cleaned = value.replace(/\D/g, '').slice(-1);
    const updated = [...otpDigits];
    updated[index] = cleaned;
    setOtpDigits(updated);
    setOtpError(null);

    if (cleaned && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;

    const updated = ['', '', '', '', '', ''];
    for (let i = 0; i < pasted.length; i++) {
      updated[i] = pasted[i];
    }
    setOtpDigits(updated);
    setOtpError(null);

    const targetFocus = Math.min(pasted.length, 5);
    otpInputRefs.current[targetFocus]?.focus();
  };

  const handleVerifyOtpSubmit = async (e) => {
    e.preventDefault();
    setOtpError(null);
    setOtpSuccess(null);

    const fullOtp = otpDigits.join('');
    if (fullOtp.length !== 6) {
      setOtpError(t('auth.errOtpLength'));
      return;
    }

    setOtpLoading(true);
    try {
      const verifiedUser = await verifyEmailOtp(fullOtp);
      if (verifiedUser?.registrationExists) {
        setSuccessNotice(verifiedUser.message || t('auth.msgAccountExistsSignIn'));
        setIsRegister(false);
        if (selectedProfile) {
          navigate(`/auth?accountId=${encodeURIComponent(selectedProfile.id)}&mode=login`, { replace: true });
        } else {
          navigate('/get-started', { replace: true });
        }
        return;
      }
      setOtpSuccess(t('auth.msgOtpConfirmed'));
      const targetRole = verifiedUser?.activeRole || 'RENTER';
      setTimeout(() => {
        if (targetRole === 'ADMIN') {
          navigate('/admin');
        } else if (targetRole === 'LANDLORD') {
          navigate('/landlord/dashboard');
        } else {
          navigate('/renter/dashboard');
        }
      }, 500);
    } catch (err) {
      setOtpError(err.message || t('auth.errOtpInvalid'));
    } finally {
      setOtpLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || otpLoading) return;
    setOtpError(null);
    setOtpSuccess(null);
    setOtpLoading(true);

    try {
      const res = await api.resendEmailOtp();
      if (res.success) {
        setOtpSuccess(t('auth.msgOtpResent'));
        setResendCooldown(60);
        setExpiresSeconds(300);
        setOtpDigits(['', '', '', '', '', '']);
        otpInputRefs.current[0]?.focus();
      }
    } catch (err) {
      setOtpError(err.message || t('auth.errOtpResendFailed'));
    } finally {
      setOtpLoading(false);
    }
  };

  const handleForgotPasswordRequest = async (e) => {
    e.preventDefault();
    setForgotError(null);
    setForgotSuccess(null);

    if (!forgotEmail.trim()) {
      setForgotError(t('auth.errEnterRegisteredEmail'));
      return;
    }

    setForgotLoading(true);
    try {
      const res = await api.forgotPassword({ email: forgotEmail.trim() });
      if (res.success && res.data) {
        setForgotSuccess(res.data.message || t('auth.msgRecoveryTokenGenerated'));
        setForgotStep('SENT');
      }
    } catch (err) {
      setForgotError(err.message || t('auth.errRecoveryFailed'));
    } finally {
      setForgotLoading(false);
    }
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    setForgotError(null);
    setForgotSuccess(null);

    if (!resetToken.trim()) {
      setForgotError(t('auth.errProvideToken'));
      return;
    }
    if (!newPassword || newPassword.length < 8) {
      setForgotError(t('auth.errNewPasswordLength'));
      return;
    }

    setForgotLoading(true);
    try {
      const res = await api.resetPassword({ token: resetToken.trim(), newPassword });
      if (res.success && res.data) {
        setForgotSuccess(res.data.message || t('auth.msgResetSuccess'));
        setForgotStep('DONE');
        setTimeout(() => {
          setIsForgotModalOpen(false);
          setIsRegister(false);
          setEmail(forgotEmail);
          setPassword('');
          setSuccessNotice(t('auth.msgPasswordUpdatedNotice'));
        }, 1500);
      }
    } catch (err) {
      setForgotError(err.message || t('auth.errResetFailed'));
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-8 sm:py-12 relative overflow-hidden">
      <AuthBackground />

      {/* Clean High-Contrast Auth Card */}
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
        {/* Desktop Left Split: Editorial Photography & Platform Trust */}
        <div className="hidden lg:block lg:col-span-5 relative">
          <div className="relative rounded-2xl overflow-hidden border border-sand shadow-card aspect-[3/4] bg-deepGreen">
            <img
              src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80"
              alt="Indian architectural sanctuary"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-deepGreen/95 via-deepGreen/40 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 text-ivory space-y-2">
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-semibold bg-white/20 text-white backdrop-blur-sm border border-white/30">
                {t('auth.platformBadge')}
              </span>
              <h2 className="font-serif font-bold text-xl text-ivory leading-tight">
                {t('auth.heroTitle')}
              </h2>
              <p className="text-xs text-ivory/80 leading-relaxed font-sans">
                {t('auth.heroDesc')}
              </p>
            </div>
          </div>
        </div>

        {/* Right Split: Authentication Form Card */}
        <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-heritage-xl border border-sand shadow-card space-y-6">
          {profileLoading ? (
            <div className="flex min-h-48 items-center justify-center gap-3 text-sm text-muted" role="status">
              <RotateCw className="h-5 w-5 animate-spin text-forest" />
              Loading selected account...
            </div>
          ) : profileError ? (
            <div role="alert" className="rounded-heritage border border-terracotta/30 bg-terracotta/10 p-4 text-sm text-terracotta">
              <p>{profileError}</p>
              <Link to="/get-started" className="mt-3 inline-flex items-center gap-1 font-semibold underline">
                <ArrowLeft className="h-3.5 w-3.5" />
                Choose an account
              </Link>
            </div>
          ) : isOtpStep ? (
            <div className="space-y-6">
              {/* Header */}
              <div className="text-left space-y-1">
                <span className="badge-verified text-[11px] inline-flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-forest" />
                  {t('auth.otpBadge')}
                </span>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-walnut">
                  {t('auth.otpTitle')}
                </h1>
                <p className="text-xs text-muted leading-relaxed">
                  {t('auth.otpSubtitle')}{' '}
                  <span className="font-semibold text-walnut">{otpEmail || t('auth.emailVerificationAddress')}</span>.
                </p>
              </div>

              {otpSuccess && (
                <div className="p-3.5 bg-emerald/10 text-emerald-800 border border-emerald/30 rounded-heritage text-xs flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 shrink-0 text-emerald-700" />
                  <span>{otpSuccess}</span>
                </div>
              )}

              {otpError && (
                <div className="p-3.5 bg-terracotta/10 text-terracotta border border-terracotta/30 rounded-heritage text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{otpError}</span>
                </div>
              )}

              {expiresSeconds === 0 && (
                <div className="p-3 bg-amber-500/10 text-amber-800 border border-amber-500/30 rounded-heritage text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
                  <span>{t('auth.otpExpiredNotice')}</span>
                </div>
              )}

              <form onSubmit={handleVerifyOtpSubmit} className="space-y-6">
                <div>
                  <label className="block text-xs font-semibold text-graphite mb-3 text-center">
                    {t('auth.enter6Digit')}
                  </label>
                  <div className="flex justify-center items-center gap-2 sm:gap-3">
                    {otpDigits.map((digit, index) => (
                      <input
                        key={index}
                        ref={(el) => (otpInputRefs.current[index] = el)}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(index, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(index, e)}
                        onPaste={handleOtpPaste}
                        className="w-11 h-14 sm:w-14 sm:h-16 text-center text-2xl font-bold font-mono rounded-heritage border border-sand bg-ivory focus:bg-white focus:border-forest focus:ring-2 focus:ring-forest/20 outline-none transition-all text-walnut shadow-xs"
                      />
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1 px-1">
                  <span className="text-muted">
                    {t('auth.codeExpiresIn')}{' '}
                    <span className={`font-mono font-bold ${expiresSeconds < 60 ? 'text-terracotta' : 'text-forest'}`}>
                      {Math.floor(expiresSeconds / 60)}:{String(expiresSeconds % 60).padStart(2, '0')}
                    </span>
                  </span>

                  {resendCooldown > 0 ? (
                    <span className="text-muted font-medium">
                      {t('auth.resendIn', { seconds: resendCooldown })}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={otpLoading}
                      className="font-semibold text-forest hover:text-emerald hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                      {t('auth.resendOtp')}
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={otpLoading || expiresSeconds === 0 || otpDigits.join('').length !== 6}
                  className="w-full btn-primary py-3 text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {otpLoading ? (
                    <>
                      <RotateCw className="w-4 h-4 animate-spin" />
                      {t('auth.verifyingCode')}
                    </>
                  ) : (
                    t('auth.verifyOtp')
                  )}
                </button>

                <div className="text-center pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsRegister(false);
                      setError(null);
                      setSuccessNotice(null);
                      setOtpDigits(['', '', '', '', '', '']);
                      navigate(
                        selectedProfile
                          ? `/auth?accountId=${encodeURIComponent(selectedProfile.id)}&mode=login`
                          : '/get-started',
                        { replace: true }
                      );
                    }}
                    className="text-xs text-muted hover:text-walnut inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    {t('auth.backToLogin')}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="text-left space-y-1">
                <span className="badge-verified text-[11px]">
                  {isRegister ? t('auth.joinGrihaSaathi') : t('auth.welcomeBackShort')}
                </span>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-walnut">
                  {isRegister ? 'Claim your account' : t('auth.signInAccount')}
                </h1>
                <p className="text-xs text-muted">
                  {isRegister
                    ? 'Verify the email address and set a password to activate this account.'
                    : t('auth.signInSubtitle')}
                </p>
              </div>

          {successNotice && (
            <div className="p-3.5 bg-emerald/10 text-emerald-800 border border-emerald/30 rounded-heritage text-xs flex items-center gap-2">
              <CheckCircle className="w-4 h-4 shrink-0 text-emerald-700" />
              <span>{successNotice}</span>
            </div>
          )}

          {error && (
            <div className="p-3.5 bg-terracotta/10 text-terracotta border border-terracotta/30 rounded-heritage text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {selectedProfile && (
            <div className="rounded-heritage border border-sand bg-ivory p-3.5">
              <p className="text-sm font-bold text-walnut">{selectedProfile.displayName}</p>
              <p className="text-xs text-muted">
                {selectedProfile.email} · {selectedProfile.role === 'LANDLORD' ? 'Property Lister' : 'Renter'}
              </p>
            </div>
          )}

          {isRegister && selectedProfile && emailVerificationStatus !== 'ready' && (
            <div role="status" className="flex items-start gap-2.5 rounded-heritage border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <span>
                {emailVerificationStatus === 'unavailable'
                  ? 'The email service is configured but its connection test failed. Account claims are unavailable until email delivery is working.'
                  : 'Email verification is not configured on this server. Account claims require working email delivery.'}
              </span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div>
                <label className="block text-xs font-semibold text-graphite mb-1">{t('auth.phoneLabel')}</label>
                <input
                  type="tel"
                  required
                  placeholder={t('auth.phonePlaceholder')}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  autoComplete="tel"
                  maxLength={16}
                  className="input-heritage text-sm"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-graphite mb-1">
                {isProfileFlow || isRegister ? t('auth.emailRequired') : t('auth.loginIdentifierRequired')}
              </label>
              <input
                type={isProfileFlow || isRegister ? 'email' : 'text'}
                required
                placeholder={isProfileFlow || isRegister ? t('auth.emailPlaceholder') : t('auth.loginIdentifierPlaceholder')}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                readOnly={isProfileFlow}
                autoComplete={isRegister || isProfileFlow ? 'email' : 'username'}
                className="input-heritage text-sm"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-graphite">{t('auth.passwordRequired')}</label>
                {!isRegister && (
                  <button
                    type="button"
                    onClick={() => {
                      setForgotEmail(email.includes('@') ? email : '');
                      setForgotError(null);
                      setForgotSuccess(null);
                      setForgotStep('REQUEST');
                      setIsForgotModalOpen(true);
                    }}
                    className="text-xs text-forest hover:underline cursor-pointer"
                  >
                    {t('auth.forgotPassword')}
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  maxLength={72}
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                  className="input-heritage text-sm pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-graphite cursor-pointer"
                  aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {isRegister && (
              <div>
                <label className="block text-xs font-semibold text-graphite mb-1">{t('auth.confirmPasswordLabel')}</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    maxLength={72}
                    autoComplete="new-password"
                    className="input-heritage text-sm pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-graphite cursor-pointer"
                    aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {isRegister && (
              <div className="space-y-2 pt-1">
                <label className="flex items-start gap-2 cursor-pointer text-xs text-graphite">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-0.5 rounded text-forest focus:ring-forest accent-forest"
                  />
                  <span>
                    {t('auth.acceptTermsPrefix')}{' '}
                    <Link to="/help" className="text-forest font-semibold underline">
                      {t('auth.termsOfService')}
                    </Link>{' '}
                    {t('auth.acceptTermsSuffix')}
                  </span>
                </label>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || (isRegister && emailVerificationStatus !== 'ready')}
              className="btn-primary w-full text-sm py-3 font-semibold cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading
                ? t('auth.authenticating')
                : isRegister
                  ? 'Verify email and claim account'
                  : t('auth.login')}
            </button>
          </form>

          <div className="text-center text-xs">
            {selectedProfile && isRegister ? (
              <button
                type="button"
                onClick={() => {
                  setIsRegister(false);
                  setError(null);
                  setConfirmPassword('');
                  setPassword('');
                  navigate(`/auth?accountId=${encodeURIComponent(selectedProfile.id)}&mode=login`);
                }}
                className="font-semibold text-forest hover:underline"
              >
                Already claimed this account? Sign in
              </button>
            ) : selectedProfile ? (
              <button
                type="button"
                onClick={() => {
                  setIsRegister(true);
                  setError(null);
                  setSuccessNotice(null);
                  setPassword('');
                  setConfirmPassword('');
                  navigate(`/auth?accountId=${encodeURIComponent(selectedProfile.id)}&mode=claim`);
                }}
                className="font-semibold text-forest hover:underline"
              >
                First time here? Verify email and claim this account
              </button>
            ) : (
              <Link to="/get-started" className="font-semibold text-forest hover:underline">
                Get Started: choose an account profile
              </Link>
            )}
          </div>

            </>
          )}
        </div>
      </div>

      {/* Forgot Password Interactive Modal */}
      {isForgotModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-graphite/80 backdrop-blur-sm animate-fade-in"
        >
          <div className="bg-white rounded-heritage-xl border border-sand shadow-elevated max-w-md w-full p-6 space-y-5 relative">
            <button
              type="button"
              onClick={() => setIsForgotModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full text-muted hover:text-walnut hover:bg-ivory transition-colors cursor-pointer"
              aria-label={t('common.close')}
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5">
              <div className="p-2.5 rounded-full bg-forest/10 text-forest">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-serif font-bold text-lg text-walnut">
                  {forgotStep === 'RESET' || forgotStep === 'DONE'
                    ? t('auth.resetModalTitle')
                    : t('auth.forgotModalTitle')}
                </h2>
                <p className="text-xs text-muted">
                  {forgotStep === 'RESET' || forgotStep === 'DONE'
                    ? t('auth.resetModalDesc')
                    : t('auth.forgotModalDesc')}
                </p>
              </div>
            </div>

            {forgotError && (
              <div className="p-3 bg-terracotta/10 text-terracotta border border-terracotta/30 rounded-heritage text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{forgotError}</span>
              </div>
            )}

            {forgotSuccess && (
              <div className="p-3 bg-emerald/10 text-emerald-800 border border-emerald/30 rounded-heritage text-xs flex items-center gap-2">
                <CheckCircle className="w-4 h-4 shrink-0 text-emerald-700" />
                <span>{forgotSuccess}</span>
              </div>
            )}

            {forgotStep === 'REQUEST' && (
              <form onSubmit={handleForgotPasswordRequest} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-graphite mb-1">{t('auth.registeredEmailRequired')}</label>
                  <input
                    type="email"
                    required
                    placeholder={t('auth.emailPlaceholder')}
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    className="input-heritage text-sm"
                  />
                </div>
                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsForgotModalOpen(false)}
                    className="btn-secondary !text-xs !py-2 cursor-pointer"
                  >
                    {t('common.cancel')}
                  </button>
                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="btn-primary !text-xs !py-2 cursor-pointer"
                  >
                    {forgotLoading ? t('auth.verifying') : t('auth.sendResetLink')}
                  </button>
                </div>
              </form>
            )}

            {forgotStep === 'RESET' && (
              <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-graphite mb-1">{t('auth.recoveryTokenRequired')}</label>
                  <input
                    type="text"
                    required
                    placeholder={t('auth.recoveryTokenPlaceholder')}
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    className="input-heritage text-sm font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-graphite mb-1">{t('auth.newPasswordLabel')}</label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      required
                      placeholder="••••••••"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      maxLength={72}
                      className="input-heritage text-sm pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-graphite cursor-pointer"
                      aria-label={showNewPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                    >
                      {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setForgotStep('REQUEST')}
                    className="text-xs text-muted hover:text-forest underline cursor-pointer"
                  >
                    &larr; {t('auth.reenterEmail')}
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsForgotModalOpen(false)}
                      className="btn-secondary !text-xs !py-2 cursor-pointer"
                    >
                      {t('common.cancel')}
                    </button>
                    <button
                      type="submit"
                      disabled={forgotLoading}
                      className="btn-primary !text-xs !py-2 cursor-pointer"
                    >
                      {forgotLoading ? t('auth.updating') : t('auth.setNewPasswordBtn')}
                    </button>
                  </div>
                </div>
              </form>
            )}

            {forgotStep === 'DONE' && (
              <div className="py-4 text-center space-y-2">
                <CheckCircle className="w-10 h-10 text-emerald mx-auto" />
                <p className="text-xs font-semibold text-walnut">{t('auth.passwordUpdatedTitle')}</p>
                <p className="text-[11px] text-muted">{t('auth.passwordUpdatedDesc')}</p>
              </div>
            )}

            {forgotStep === 'SENT' && (
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setIsForgotModalOpen(false)}
                  className="btn-primary !text-xs !py-2 cursor-pointer"
                >
                  {t('common.close')}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AuthPage;
