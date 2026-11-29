import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/apiClient';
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

  useEffect(() => {
    // Restore session on mount
    const savedUser = api.getCurrentUser();
    const savedTokens = api.getTokens();
    if (savedUser && savedTokens) {
      setUser(savedUser);
      setTokens(savedTokens);
    }

    if (savedTokens && api.getConfig().mode === 'live') {
      api
        .getUserProfile()
        .then((freshUser) => {
          setUser(freshUser);
          setTokens(api.getTokens());
        })
        .catch(() => {
          // If token refresh failed and liveFetch cleared tokens, reflect signed-out state
          if (!api.getTokens()) {
            setUser(null);
            setTokens(null);
          }
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = async (email: string, password?: string) => {
    const res = await api.login(email, password);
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
    const res = await api.register(payload);
    if (!res.requiresActivation && res.user && res.tokens) {
      setUser(res.user);
      setTokens(res.tokens);
    }
    return res;
  };

  const logout = async () => {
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
