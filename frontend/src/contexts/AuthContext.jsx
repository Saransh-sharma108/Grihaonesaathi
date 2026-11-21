import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadUser() {
      const token = localStorage.getItem('gs_access_token');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await api.getMe();
        if (res.success && res.data) {
          setUser(res.data);
        } else {
          localStorage.removeItem('gs_access_token');
        }
      } catch (err) {
        console.warn('Session refresh check failed:', err);
        localStorage.removeItem('gs_access_token');
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, []);

  const login = async (email, password) => {
    setError(null);
    try {
      const res = await api.login({ email, password });
      if (res.success && res.data) {
        localStorage.setItem('gs_access_token', res.data.accessToken);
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
        localStorage.setItem('gs_access_token', res.data.accessToken);
        setUser(res.data.user);
        return res.data.user;
      }
    } catch (err) {
      setError(err.message || 'Registration failed');
      throw err;
    }
  };

  const switchRole = async (targetRole) => {
    try {
      const res = await api.switchRole(targetRole);
      if (res.success && res.data) {
        localStorage.setItem('gs_access_token', res.data.accessToken);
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
    } catch {
      // Ignore network errors on logout
    }
    localStorage.removeItem('gs_access_token');
    setUser(null);
  };

  // Demo shortcut login helper
  const demoLogin = async (roleType) => {
    if (roleType === 'LANDLORD') {
      return login('landlord.sharma@grihasaathi.in', 'GrihaSaathi@2026');
    } else if (roleType === 'RENTER') {
      return login('renter.verma@grihasaathi.in', 'GrihaSaathi@2026');
    } else if (roleType === 'ADMIN') {
      return login('admin@grihasaathi.in', 'GrihaSaathi@2026');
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
    switchRole,
    logout,
    demoLogin,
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

