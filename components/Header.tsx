"use client";
import React from 'react';
import Logo from './Logo';
import InitialsAvatar from './InitialsAvatar';
import { useAuth } from '@/lib/hooks/useAuth';
import { useRouter, usePathname } from 'next/navigation';
import { settings } from '@/lib/data';

interface HeaderProps {
  activePage?: string;
  showNavigation?: boolean;
  userName?: string;
  onProfileClick?: () => void;
}

export default function Header({ activePage = '', showNavigation = true, userName, onProfileClick }: HeaderProps) {
  const { user, isAuthenticated, logout, hasRole } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  
  // Load site title from localStorage or use default
  const [siteTitle, setSiteTitle] = React.useState(settings.siteTitle);
  React.useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("ebm:settings") || "null");
      if (stored?.siteTitle) setSiteTitle(stored.siteTitle);
    } catch {}
  }, []);
  
  // Use user from auth context if available, otherwise use prop
  const displayName = user?.name || userName;
  
  // Check if user has admin or moderator role
  const canAccessAdmin = hasRole('admin') || hasRole('moderator');
  
  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  // Don't show header on login/signup pages
  if (pathname === '/login' || pathname === '/signup') {
    return null;
  }

  // Mobile menu state
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <a href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <Logo />
          <span className="text-lg md:text-xl font-bold text-slate-900">{siteTitle}</span>
        </a>
        
        {/* Mobile: User info and menu button */}
        <div className="flex md:hidden items-center gap-3">
          {isAuthenticated && displayName && (
            <>
              <div onClick={onProfileClick} className="cursor-pointer hover:opacity-80 transition-opacity">
                <InitialsAvatar name={displayName} size={28} />
              </div>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
                aria-label="Toggle menu"
              >
                <svg className="h-5 w-5 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {mobileMenuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                  )}
                </svg>
              </button>
            </>
          )}
          
          {!isAuthenticated && (
            <div className="flex items-center gap-2">
              <a 
                href="/login" 
                className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-bottle-green transition-colors"
              >
                Login
              </a>
              <a 
                href="/signup" 
                className="px-3 py-1.5 text-xs font-medium text-white bg-bottle-green rounded-lg hover:bg-bottle-green-dark transition-colors"
              >
                Sign Up
              </a>
            </div>
          )}
        </div>
        
        {/* Desktop: Navigation and user info */}
        <div className="hidden md:flex items-center gap-6">
          {showNavigation && (
            <nav className="flex items-center gap-6">
              <a 
                href="/" 
                className={`text-sm font-medium transition-colors ${
                  activePage === 'home' ? 'text-bottle-green' : 'text-slate-600 hover:text-bottle-green'
                }`}
              >
                User Dashboard
              </a>
              {canAccessAdmin && activePage !== 'admin' && (
                <a 
                  href="/admin" 
                  className={`text-sm font-medium transition-colors ${
                    activePage === 'admin' ? 'text-bottle-green' : 'text-slate-600 hover:text-bottle-green'
                  }`}
                >
                  Admin
                </a>
              )}
            </nav>
          )}
          
          {isAuthenticated && displayName && (
            <div className="flex items-center gap-3">
              {canAccessAdmin && activePage !== 'admin' && (
                <a href="/admin" className="chip">Admin</a>
              )}
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-600">
                  Welcome, <span className="font-semibold text-slate-900">{displayName.split(" ")[0]}</span>!
                </span>
                <div onClick={onProfileClick} className="cursor-pointer hover:opacity-80 transition-opacity">
                  <InitialsAvatar name={displayName} size={32} />
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="text-sm font-medium text-slate-600 hover:text-red-600 transition-colors"
              >
                Logout
              </button>
            </div>
          )}
          
          {!isAuthenticated && (
            <div className="flex items-center gap-3">
              <a 
                href="/login" 
                className="text-sm font-medium text-slate-600 hover:text-bottle-green transition-colors"
              >
                Login
              </a>
              <a 
                href="/signup" 
                className="px-4 py-2 text-sm font-medium text-white bg-bottle-green rounded-lg hover:bg-bottle-green-dark transition-colors"
              >
                Sign Up
              </a>
            </div>
          )}
        </div>
      </div>
      
      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && isAuthenticated && (
        <div className="md:hidden border-t border-slate-200 bg-white">
          <div className="px-4 py-3 space-y-2">
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-50">
              <InitialsAvatar name={displayName || ''} size={32} />
              <div className="flex-1">
                <div className="text-sm font-semibold text-slate-900">{displayName}</div>
                <div className="text-xs text-slate-500">{user?.role || 'user'}</div>
              </div>
            </div>
            
            {canAccessAdmin && activePage !== 'admin' && (
              <a 
                href="/admin"
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                <svg className="h-5 w-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span className="text-sm font-medium text-slate-700">Admin</span>
              </a>
            )}
            
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                handleLogout();
              }}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-red-50 transition-colors text-red-600"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              <span className="text-sm font-medium">Logout</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
