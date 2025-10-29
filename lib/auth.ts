// Authentication utilities
import { validateEmail, validateText } from './validation';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
  emailVerified: boolean;
  createdAt: string;
  lastLoginAt: string | null;
}

export interface AuthError {
  message: string;
  code?: string;
}

// Session management
export const sessionKey = 'ebm:session';

export function saveSession(user: AuthUser): void {
  try {
    localStorage.setItem(sessionKey, JSON.stringify(user));
  } catch (error) {
    console.error('Failed to save session:', error);
  }
}

export function getSession(): AuthUser | null {
  try {
    const session = localStorage.getItem(sessionKey);
    return session ? JSON.parse(session) : null;
  } catch (error) {
    console.error('Failed to get session:', error);
    return null;
  }
}

export function clearSession(): void {
  try {
    localStorage.removeItem(sessionKey);
  } catch (error) {
    console.error('Failed to clear session:', error);
  }
}

// Check if user has required role
export function hasRole(user: AuthUser | null, requiredRole: string): boolean {
  if (!user) return false;
  
  const roleHierarchy: Record<string, number> = {
    'user': 1,
    'pro_user': 2,
    'moderator': 3,
    'admin': 4
  };
  
  const userLevel = roleHierarchy[user.role] || 0;
  const requiredLevel = roleHierarchy[requiredRole] || 0;
  
  return userLevel >= requiredLevel;
}

// Check if user can access resource
export function canAccess(user: AuthUser | null, action: string): boolean {
  if (!user) return false;
  
  // Admin has full access
  if (user.role === 'admin') return true;
  
  // Moderator has most access except admin settings
  if (user.role === 'moderator') {
    return action !== 'admin_settings';
  }
  
  // Pro users have extended access
  if (user.role === 'pro_user') {
    return ['view', 'create', 'edit', 'delete_own'].includes(action);
  }
  
  // Regular users have basic access
  if (user.role === 'user') {
    return ['view', 'create', 'edit_own', 'delete_own'].includes(action);
  }
  
  return false;
}
