import React from 'react';

interface StatCardProps {
  title: string;
  leftLabel: string;
  leftValue: string;
  rightLabel: string;
  rightValue: string;
  main: string;
}

export default function StatCard({ title, leftLabel, leftValue, rightLabel, rightValue, main }: StatCardProps) {
  return (
    <div className="rounded-3xl bg-bottle-green p-6 text-white shadow-lg">
      <div className="flex flex-col gap-3">
        <div className="text-sm font-medium opacity-90">{title}</div>
        <div className="text-4xl font-bold tracking-tight">{main}</div>
        <div className="mt-2 flex items-center gap-6 text-sm">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <div>
              <div className="text-xs opacity-80">{leftLabel}</div>
              <div className="font-semibold">{leftValue}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
              </svg>
            </div>
            <div>
              <div className="text-xs opacity-80">{rightLabel}</div>
              <div className="font-semibold">{rightValue}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
