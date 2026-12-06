import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadUser() {
      try {
        const res = await api.getMe();
        if (res.success && res.data) {
          setUser(res.data);
        }
      } catch (err) {
        if (err.status !== 401) console.warn('Session check failed.');
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, []);

  const login = async (identifier, password) => {
    setError(null);
    try {
      const res = await api.login({ identifier, password });
      if (res.success && res.data) {
        if (res.data.requiresEmailVerification) return res.data;
        setUser(res.data.user);
        return res.data.user;
      }
    } catch (err) {
      setError(err.message || 'Login failed');
      throw err;
    }
  };

  const register = async (payload) => {
    setError(null);
    try {
      const res = await api.register(payload);
      if (res.success && res.data) {
        return res.data;
      }
    } catch (err) {
      setError(err.message || 'Registration failed');
      throw err;
    }
  };

  const claimPredefinedAccount = async (payload) => {
    setError(null);
    try {
      const res = await api.claimPredefinedAccount(payload);
      if (res.success && res.data) {
        return res.data;
      }
    } catch (err) {
      setError(err.message || 'Account claim failed');
      throw err;
    }
  };

  const switchRole = async (targetRole) => {
    try {
      const res = await api.switchRole(targetRole);
      if (res.success && res.data) {
        setUser(res.data.user);
        return res.data.user;
      }
    } catch (err) {
      console.error('Role switch failed:', err);
      throw err;
    }
  };

  const logout = async () => {
    try {
      await api.logout();
    } finally {
      setUser(null);
    }
  };

  const forgotPassword = async (email) => {
    return api.forgotPassword({ email });
  };

  const resetPassword = async (token, newPassword) => {
    return api.resetPassword({ token, newPassword });
  };

  const verifyEmailOtp = async (otp) => {
    setError(null);
    try {
      const res = await api.verifyEmailOtp({ otp });
      if (res.success && res.data) {
        if (res.data.registrationExists) return res.data;
        setUser(res.data.user);
        return res.data.user;
      }
    } catch (err) {
      setError(err.message || 'Verification failed');
      throw err;
    }
  };

  const value = {
    user,
    isAuthenticated: !!user,
    activeRole: user?.activeRole || 'RENTER',
    roles: user?.roles || [],
    loading,
    error,
    login,
    register,
    claimPredefinedAccount,
    switchRole,
    logout,
    forgotPassword,
    resetPassword,
    verifyEmailOtp,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;

