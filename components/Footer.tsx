"use client";
import React from 'react';
import { settings } from '@/lib/data';

export default function Footer() {
  const [siteTitle, setSiteTitle] = React.useState(settings.siteTitle);
  React.useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("ebm:settings") || "null");
      if (stored?.siteTitle) setSiteTitle(stored.siteTitle);
    } catch {}
  }, []);
  
  return (
    <footer className="border-t border-slate-200 bg-white/50 py-4 mt-auto">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex flex-col items-center justify-between gap-2 text-sm text-slate-500 md:flex-row">
          <p>© 2025 {siteTitle}. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-slate-900 transition-colors">Privacy</a>
            <a href="#" className="hover:text-slate-900 transition-colors">Terms</a>
            <a href="#" className="hover:text-slate-900 transition-colors">Contact</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
