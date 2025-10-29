import React from 'react';

interface NavItem {
  label: string;
  icon: React.ReactNode;
  href: string;
  active?: boolean;
}

interface MobileBottomNavProps {
  items: NavItem[];
}

export default function MobileBottomNav({ items }: MobileBottomNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white md:hidden">
      <div className="flex justify-around px-2 py-2">
        {items.map((item, index) => (
          <a
            key={index}
            href={item.href}
            className={`flex flex-col items-center gap-1 rounded-lg px-4 py-2 transition-colors ${
              item.active
                ? 'text-slate-900'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <div className="h-5 w-5">{item.icon}</div>
            <span className="text-[10px] font-medium">{item.label}</span>
          </a>
        ))}
      </div>
    </nav>
  );
}
