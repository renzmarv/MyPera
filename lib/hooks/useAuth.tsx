"use client";
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { seed } from '@/lib/data';
import { saveSession, getSession, clearSession, AuthUser, AuthError, hasRole as checkHasRole, canAccess as checkCanAccess } from '@/lib/auth';
import { validateEmail, validateText } from '@/lib/validation';

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthError | null>;
  signup: (name: string, email: string, password: string) => Promise<AuthError | null>;
  logout: () => void;
  hasRole: (role: string) => boolean;
  canAccess: (action: string) => boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Initialize auth state from session
  useEffect(() => {
    const session = getSession();
    if (session) {
      setUser(session);
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<AuthError | null> => {
    try {
      // Validate inputs
      const emailValidation = validateEmail(email);
      if (!emailValidation.isValid) {
        return { message: emailValidation.error || 'Invalid email', code: 'invalid_email' };
      }

      if (!password || password.length < 6) {
        return { message: 'Password must be at least 6 characters', code: 'invalid_password' };
      }

      // Find user in seed data (in production, query Supabase)
      const foundUser = seed.users.find(u => u.email === email);
      
      if (!foundUser) {
        return { message: 'Invalid email or password', code: 'invalid_credentials' };
      }

      // Check password (in production, compare hashed passwords)
      if (foundUser.password !== password) {
        return { message: 'Invalid email or password', code: 'invalid_credentials' };
      }

      // Create user object without password
      const { password: _, ...userWithoutPassword } = foundUser;
      const authUser: AuthUser = {
        ...userWithoutPassword,
        lastLoginAt: new Date().toISOString()
      };

      // Save session
      saveSession(authUser);
      setUser(authUser);

      return null;
    } catch (error) {
      console.error('Login error:', error);
      return { message: 'An error occurred during login', code: 'login_error' };
    }
  }, []);

  const signup = useCallback(async (name: string, email: string, password: string): Promise<AuthError | null> => {
    try {
      // Validate inputs
      const nameValidation = validateText(name, { minLength: 2, maxLength: 100, required: true });
      if (!nameValidation.isValid) {
        return { message: nameValidation.error || 'Invalid name', code: 'invalid_name' };
      }

      const emailValidation = validateEmail(email);
      if (!emailValidation.isValid) {
        return { message: emailValidation.error || 'Invalid email', code: 'invalid_email' };
      }

      if (!password || password.length < 6) {
        return { message: 'Password must be at least 6 characters', code: 'invalid_password' };
      }

      // Check if email already exists
      const existingUser = seed.users.find(u => u.email === email);
      if (existingUser) {
        return { message: 'Email already registered', code: 'email_exists' };
      }

      // Create new user (in production, insert into Supabase)
      const newUser: AuthUser = {
        id: `u${Date.now()}`,
        name,
        email,
        role: 'user',
        emailVerified: false,
        createdAt: new Date().toISOString(),
        lastLoginAt: null
      };

      // Add to users array (for mock - in production this would be in Supabase)
      seed.users.push({
        ...newUser,
        password // Store password for mock (Supabase handles this)
      });

      // Save session and login
      saveSession(newUser);
      setUser(newUser);

      return null;
    } catch (error) {
      console.error('Signup error:', error);
      return { message: 'An error occurred during signup', code: 'signup_error' };
    }
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
  }, []);

  const hasRole = useCallback((role: string): boolean => {
    return checkHasRole(user, role);
  }, [user]);

  const canAccess = useCallback((action: string): boolean => {
    return checkCanAccess(user, action);
  }, [user]);

  const value: AuthContextType = {
    user,
    loading,
    login,
    signup,
    logout,
    hasRole,
    canAccess,
    isAuthenticated: !!user
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
