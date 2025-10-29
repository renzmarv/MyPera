import React from 'react';

interface InitialsAvatarProps {
  name: string;
  size?: number;
}

export default function InitialsAvatar({ name, size = 36 }: InitialsAvatarProps) {
  const initials = name.split(" ").map(p => p[0]).join("").slice(0, 2).toUpperCase();
  return (
    <div style={{ width: size, height: size }} className="grid place-items-center rounded-full bg-slate-800 text-white">
      <span className="text-xs font-semibold">{initials}</span>
    </div>
  );
}
