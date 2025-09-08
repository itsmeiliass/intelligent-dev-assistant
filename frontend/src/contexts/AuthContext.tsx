// src/contexts/AuthContext.tsx
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

interface User {
  public_id: string;
  email: string;
  username: string;
  name: string;
  avatar_url: string;
  github_id: string;
  created_at: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: () => void; // GitHub OAuth login
  loginWithEmail: (email: string, password: string) => Promise<void>; // Traditional login
  registerWithEmail: (email: string, password: string, username: string, name?: string) => Promise<void>; // Traditional register
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
  }, []);

  const verifyToken = useCallback(
    async (token: string) => {
      try {
        const response = await fetch('http://localhost:8000/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!response.ok) {
          throw new Error('Token invalid');
        }

        const userData = await response.json();
        setUser(userData);
        localStorage.setItem('auth_user', JSON.stringify(userData));
      } catch (error) {
        logout();
      }
    },
    [logout]
  );

  useEffect(() => {
    // Check for stored token and user on mount
    const storedToken = localStorage.getItem('auth_token');
    const storedUser = localStorage.getItem('auth_user');

    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
      verifyToken(storedToken);
    }
    setIsLoading(false);
  }, [verifyToken]);

  // ---------------------------
  // GitHub OAuth login
  // ---------------------------
  const login = () => {
    window.location.href = 'http://localhost:8000/api/auth/github';
  };

  // ---------------------------
  // Traditional Auth
  // ---------------------------
  const loginWithEmail = async (email: string, password: string) => {
    try {
      const response = await fetch('http://localhost:8000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Login failed');
      }

      const data = await response.json();
      setToken(data.access_token);
      setUser(data.user);
      localStorage.setItem('auth_token', data.access_token);
      localStorage.setItem('auth_user', JSON.stringify(data.user));
    } catch (error) {
      throw error;
    }
  };

  const registerWithEmail = async (email: string, password: string, username: string, name?: string) => {
    try {
      const response = await fetch('http://localhost:8000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, username, name })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Registration failed');
      }

      const data = await response.json();
      setToken(data.access_token);
      setUser(data.user);
      localStorage.setItem('auth_token', data.access_token);
      localStorage.setItem('auth_user', JSON.stringify(data.user));
    } catch (error) {
      throw error;
    }
  };

  // ---------------------------
  // Context Value
  // ---------------------------
  const value: AuthContextType = {
    user,
    token,
    login,              // GitHub OAuth
    loginWithEmail,     // Traditional login
    registerWithEmail,  // Traditional register
    logout,
    isLoading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
