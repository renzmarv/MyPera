"use client";
import React from 'react';
import { settings } from '@/lib/data';

interface LogoProps {
  className?: string;
  withText?: boolean;
}

export default function Logo({ className = '', withText = false }: LogoProps) {
  const [siteTitle, setSiteTitle] = React.useState(settings.siteTitle);
  React.useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("ebm:settings") || "null");
      if (stored?.siteTitle) setSiteTitle(stored.siteTitle);
    } catch {}
  }, []);
  
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {/* Simple book/ledger icon */}
      <svg 
        className="h-8 w-8" 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="2" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      >
        <rect x="3" y="3" width="18" height="18" rx="2"/>
        <path d="M9 3v18M9 9h12M9 15h12"/>
      </svg>
      {withText && (
        <span className="text-lg font-semibold tracking-tight">{siteTitle}</span>
      )}
    </div>
  );
}
