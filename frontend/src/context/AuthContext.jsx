import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('ols_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async () => {
    const token = api.getToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const data = await api.get('/auth/profile/');
      setUser(data);
      localStorage.setItem('ols_user', JSON.stringify(data));
    } catch (err) {
      console.error('Session expired or profile fetch failed:', err);
      api.clearTokens();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const login = async (username, password) => {
    const data = await api.post('/auth/login/', { username, password });
    api.setTokens(data.access, data.refresh);
    setUser(data.user);
    localStorage.setItem('ols_user', JSON.stringify(data.user));
    return data.user;
  };

  const register = async (formData) => {
    const data = await api.post('/auth/register/', formData);
    api.setTokens(data.access, data.refresh);
    setUser(data.user);
    localStorage.setItem('ols_user', JSON.stringify(data.user));
    return data.user;
  };

  const logout = () => {
    api.clearTokens();
    setUser(null);
  };

  const isAdmin = Boolean(user && (user.role === 'admin' || user.is_administrator));
  const isStudent = Boolean(user && (user.role === 'student' || user.is_student));
  const isAuthenticated = Boolean(user);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        refreshProfile: fetchProfile,
        isAuthenticated,
        isAdmin,
        isStudent,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
