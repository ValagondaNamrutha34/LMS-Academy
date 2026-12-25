import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, getToken, setToken } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const profile = await api.get('/auth/me');
      setUser(profile);
    } catch {
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (email, password, expectedRole = null) => {
    const res = await api.post('/auth/login', { email, password });
    if (expectedRole && res.role !== expectedRole) {
      const actualLabel = res.role === 'ROLE_ADMIN' ? 'Admin' : res.role === 'ROLE_FACULTY' ? 'Faculty' : 'Student';
      const wantedLabel = expectedRole === 'ROLE_ADMIN' ? 'Admin' : expectedRole === 'ROLE_FACULTY' ? 'Faculty' : 'Student';
      setToken(null);
      setUser(null);
      throw new Error(`This account is registered as ${actualLabel}, not ${wantedLabel}. Please switch to the ${actualLabel} tab to sign in.`);
    }
    setToken(res.token);
    await loadUser();
    return res;
  };

  const register = async (payload) => {
    const res = await api.post('/auth/register', payload);
    setToken(res.token);
    await loadUser();
    return res;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
  };

  const getDashboardPath = (role = user?.role) => {
    if (role === 'ROLE_ADMIN') return '/admin';
    if (role === 'ROLE_FACULTY') return '/faculty';
    return '/student';
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, getDashboardPath, refreshUser: loadUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
