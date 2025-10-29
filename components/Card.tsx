import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export default function Card({ children, className = "" }: CardProps) {
  return <div className={`rounded-2xl bg-white p-4 shadow-soft hover:shadow-card transition-all duration-200 ${className}`}>{children}</div>;
}
