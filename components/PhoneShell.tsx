import React from 'react';

interface PhoneShellProps {
  children: React.ReactNode;
}

export default function PhoneShell({ children }: PhoneShellProps) {
  return <div className="relative mx-auto w-full rounded-3xl bg-white p-4 shadow-md ring-1 ring-slate-200">{children}</div>;
}
