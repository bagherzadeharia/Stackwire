import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AUTH_CHANGED_EVENT, api } from '../services/apiClient';
import { JWTTokens, RegisterResult, User } from '../types/api';

interface AuthContextType {
  user: User | null;
  tokens: JWTTokens | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password?: string) => Promise<void>;
  register: (payload: {
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    full_name?: string;
    password?: string;
    confirm_password?: string;
  }) => Promise<RegisterResult>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [tokens, setTokens] = useState<JWTTokens | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const hydratedTokenRef = useRef<string | null>(null);
  const syncingRef = useRef<boolean>(false);

  const syncAuthFromCookies = useCallback(async (forceProfileFetch = false) => {
    const cookieTokens = api.getTokens();

    if (!cookieTokens?.access) {
      hydratedTokenRef.current = null;
      setTokens(null);
      setUser(null);
      if (api.getCurrentUser()) {
        api.setCurrentUser(null);
      }
      setIsLoading(false);
      return;
    }

    setTokens(cookieTokens);
    const savedUser = api.getCurrentUser();
    if (savedUser) {
      setUser((prev) => prev ?? savedUser);
    }

    if (api.getConfig().mode !== 'live') {
      hydratedTokenRef.current = cookieTokens.access;
      setIsLoading(false);
      return;
    }

    const tokenChanged = hydratedTokenRef.current !== cookieTokens.access;
    if (!forceProfileFetch && !tokenChanged && savedUser) {
      setIsLoading(false);
      return;
    }

    if (syncingRef.current) return;
    syncingRef.current = true;
    try {
      const freshUser = await api.getUserProfile();
      hydratedTokenRef.current = cookieTokens.access;
      setUser(freshUser);
      setTokens(api.getTokens());
    } catch {
      if (!api.getTokens()) {
        hydratedTokenRef.current = null;
        setUser(null);
        setTokens(null);
      }
    } finally {
      syncingRef.current = false;
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Check auth cookies immediately on mount (any page)
    void syncAuthFromCookies(true);

    const handleSync = () => {
      void syncAuthFromCookies(false);
    };

    // Check auth cookies whenever navigating to any page (back/forward or SPA pushState/replaceState)
    const originalPushState = window.history.pushState.bind(window.history);
    const originalReplaceState = window.history.replaceState.bind(window.history);

    window.history.pushState = function (...args) {
      originalPushState(...args);
      handleSync();
    };
    window.history.replaceState = function (...args) {
      originalReplaceState(...args);
      handleSync();
    };

    window.addEventListener('popstate', handleSync);
    window.addEventListener('focus', handleSync);
    window.addEventListener(AUTH_CHANGED_EVENT, handleSync);

    return () => {
      window.history.pushState = originalPushState;
      window.history.replaceState = originalReplaceState;
      window.removeEventListener('popstate', handleSync);
      window.removeEventListener('focus', handleSync);
      window.removeEventListener(AUTH_CHANGED_EVENT, handleSync);
    };
  }, [syncAuthFromCookies]);

  const login = async (email: string, password?: string) => {
    const res = await api.login(email, password);
    hydratedTokenRef.current = res.tokens.access;
    setUser(res.user);
    setTokens(res.tokens);
  };

  const register = async (payload: {
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    full_name?: string;
    password?: string;
    confirm_password?: string;
  }): Promise<RegisterResult> => {
    return api.register(payload);
  };

  const logout = async () => {
    hydratedTokenRef.current = null;
    await api.logout();
    setUser(null);
    setTokens(null);
  };

  const updateProfile = async (updates: Partial<User>) => {
    const updated = await api.updateUserProfile(updates);
    setUser(updated);
  };

  const refreshProfile = async () => {
    try {
      const freshUser = await api.getUserProfile();
      setUser(freshUser);
      setTokens(api.getTokens());
    } catch {
      if (!api.getTokens()) {
        setUser(null);
        setTokens(null);
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        tokens,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        updateProfile,
        refreshProfile,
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
