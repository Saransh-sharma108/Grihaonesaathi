import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { ShieldCheck, UserCheck, Building, Lock, AlertCircle, Sparkles } from 'lucide-react';

export function AuthPage() {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const [isRegister, setIsRegister] = useState(initialMode === 'register');
  const navigate = useNavigate();
  const { login, register, demoLogin } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedRole, setSelectedRole] = useState('RENTER'); // 'RENTER' or 'LANDLORD'
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isRegister) {
        if (!termsAccepted) {
          setError('You must accept the Terms of Service & Privacy Policy.');
          setLoading(false);
          return;
        }
        await register({
          email,
          password,
          fullName,
          phone: phone || undefined,
          role: selectedRole,
          termsAccepted: true,
        });
      } else {
        await login(email, password);
      }

      // Navigate to respective dashboard
      if (selectedRole === 'LANDLORD') {
        navigate('/landlord/dashboard');
      } else {
        navigate('/renter/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (role) => {
    setError(null);
    setLoading(true);
    try {
      await demoLogin(role);
      if (role === 'LANDLORD') {
        navigate('/landlord/dashboard');
      } else if (role === 'ADMIN') {
        navigate('/admin');
      } else {
        navigate('/renter/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Demo login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 bg-ivory">
      <div className="max-w-md w-full space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-heritage-lg bg-forest text-gold flex items-center justify-center mx-auto shadow-card">
            <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 21h18" />
              <path d="M5 21V11a7 7 0 0 1 14 0v10" />
              <path d="M9 21V13a3 3 0 0 1 6 0v8" />
              <circle cx="12" cy="7" r="1" fill="#C6A66B" />
            </svg>
          </div>
          <h1 className="font-display text-2xl font-bold text-forest">GRIHA SAATHI</h1>
          <p className="text-xs text-charcoal-muted">
            Indian Rental Property Discovery & Trust Ecosystem
          </p>
        </div>

        {/* Auth Card */}
        <div className="bg-white p-6 sm:p-8 rounded-heritage-xl border border-softgrey-border shadow-elevated">
          {/* Mode Tabs */}
          <div className="grid grid-cols-2 p-1 bg-ivory rounded-heritage mb-6 text-xs font-bold border border-softgrey-border/60">
            <button
              onClick={() => { setIsRegister(false); setError(null); }}
              className={`py-2.5 rounded-md transition-all min-h-[44px] ${
                !isRegister ? 'bg-forest text-gold shadow-sm' : 'text-charcoal-muted hover:text-charcoal'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setIsRegister(true); setError(null); }}
              className={`py-2.5 rounded-md transition-all min-h-[44px] ${
                isRegister ? 'bg-forest text-gold shadow-sm' : 'text-charcoal-muted hover:text-charcoal'
              }`}
            >
              Register New Account
            </button>
          </div>

          {error && (
            <div className="p-3 bg-semantic-danger-bg text-semantic-danger rounded-heritage text-xs flex items-center gap-2 mb-4">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">
                    Select Your Starting Role *
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedRole('RENTER')}
                      className={`p-3 rounded-heritage border text-xs font-bold flex flex-col items-center gap-1 transition-all min-h-[44px] ${
                        selectedRole === 'RENTER'
                          ? 'border-emerald bg-emerald/10 text-forest shadow-subtle'
                          : 'border-softgrey-border text-charcoal-muted hover:bg-ivory'
                      }`}
                    >
                      <UserCheck className="w-4 h-4 text-emerald" />
                      <span>Renter / Tenant</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedRole('LANDLORD')}
                      className={`p-3 rounded-heritage border text-xs font-bold flex flex-col items-center gap-1 transition-all min-h-[44px] ${
                        selectedRole === 'LANDLORD'
                          ? 'border-emerald bg-emerald/10 text-forest shadow-subtle'
                          : 'border-softgrey-border text-charcoal-muted hover:bg-ivory'
                      }`}
                    >
                      <Building className="w-4 h-4 text-emerald" />
                      <span>Landlord / Owner</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">
                    Full Legal Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ananya Verma"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="input-heritage text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">
                    Mobile Phone Number
                  </label>
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="input-heritage text-sm"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">
                Email Address *
              </label>
              <input
                type="email"
                required
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-heritage text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">
                Password *
              </label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-heritage text-sm"
              />
            </div>

            {isRegister && (
              <div className="flex items-start gap-2 pt-1">
                <input
                  type="checkbox"
                  id="terms"
                  required
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded text-forest focus:ring-emerald border-softgrey-border"
                />
                <label htmlFor="terms" className="text-xs text-charcoal-muted leading-tight">
                  I explicitly consent to Griha Saathi’s Terms of Service and Privacy Policy under the Digital Personal Data Protection (DPDP) Act 2023.
                </label>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full text-sm py-3 mt-2"
            >
              {loading ? 'Processing...' : isRegister ? 'Complete Registration' : 'Sign In to Workspace'}
            </button>
          </form>

          {/* Quick Demo Accounts for Immediate Review */}
          <div className="mt-8 pt-6 border-t border-softgrey-border">
            <p className="text-[11px] font-bold uppercase tracking-wider text-charcoal-muted text-center mb-3">
              ⚡ Instant Demo Logins (One-Click)
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleDemoLogin('LANDLORD')}
                className="p-2 rounded-heritage bg-ivory hover:bg-emerald/10 border border-softgrey-border text-center transition-all min-h-[44px]"
                title="Login as Landlord Vikram Sharma (Delhi & Gurugram)"
              >
                <Building className="w-4 h-4 text-emerald mx-auto mb-1" />
                <span className="block text-[11px] font-bold text-forest">Landlord</span>
                <span className="block text-[9px] text-charcoal-muted">V. Sharma</span>
              </button>

              <button
                type="button"
                onClick={() => handleDemoLogin('RENTER')}
                className="p-2 rounded-heritage bg-ivory hover:bg-emerald/10 border border-softgrey-border text-center transition-all min-h-[44px]"
                title="Login as Renter Ananya Verma"
              >
                <UserCheck className="w-4 h-4 text-emerald mx-auto mb-1" />
                <span className="block text-[11px] font-bold text-forest">Renter</span>
                <span className="block text-[9px] text-charcoal-muted">A. Verma</span>
              </button>

              <button
                type="button"
                onClick={() => handleDemoLogin('ADMIN')}
                className="p-2 rounded-heritage bg-ivory hover:bg-semantic-danger-bg border border-softgrey-border text-center transition-all min-h-[44px]"
                title="Login as Super Administrator"
              >
                <ShieldCheck className="w-4 h-4 text-semantic-danger mx-auto mb-1" />
                <span className="block text-[11px] font-bold text-semantic-danger">Admin</span>
                <span className="block text-[9px] text-charcoal-muted">Platform</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthPage;

