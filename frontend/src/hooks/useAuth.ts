import { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { API_URL } from '@/utils/constants';

interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    loading: true,
  });
  const verified = useRef(false);

  useEffect(() => {
    if (verified.current) return;
    verified.current = true;
    const token = localStorage.getItem('access_token');
    if (!token) {
      setState(s => ({ ...s, loading: false }));
      return;
    }
    axios
      .get(`${API_URL}/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then(res => {
        setState({ user: res.data, isAuthenticated: true, loading: false });
      })
      .catch(() => {
        localStorage.removeItem('access_token');
        setState({ user: null, isAuthenticated: false, loading: false });
      });
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await axios.post(`${API_URL}/auth/login`, { email, password });
    localStorage.setItem('access_token', res.data.access_token);
    setState({ user: res.data.user, isAuthenticated: true, loading: false });
    return res.data.user as User;
  }, []);

  const signup = useCallback(async (email: string, password: string, name?: string) => {
    const res = await axios.post(`${API_URL}/auth/signup`, { email, password, name });
    localStorage.setItem('access_token', res.data.access_token);
    setState({ user: res.data.user, isAuthenticated: true, loading: false });
    return res.data.user as User;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('access_token');
    setState({ user: null, isAuthenticated: false, loading: false });
  }, []);

  return {
    user: state.user,
    isAuthenticated: state.isAuthenticated,
    loading: state.loading,
    login,
    signup,
    logout,
  };
}
