'use client';

import { useState } from 'react';

interface RepoAvatarProps {
  src: string;
  owner: string;
  sizeClass?: string;
}

const GRADIENTS = [
  'from-cyan-500 to-blue-600',
  'from-emerald-500 to-teal-600',
  'from-violet-500 to-indigo-600',
  'from-amber-500 to-orange-600',
  'from-rose-500 to-pink-600',
  'from-sky-500 to-indigo-500',
];

function pickGradient(owner: string): string {
  let hash = 0;
  for (let i = 0; i < owner.length; i++) {
    hash = (hash * 31 + owner.charCodeAt(i)) | 0;
  }
  return GRADIENTS[Math.abs(hash) % GRADIENTS.length];
}

export function RepoAvatar({
  src,
  owner,
  sizeClass = 'h-10 w-10 rounded-xl',
}: RepoAvatarProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    const initials = owner.replace(/[^a-zA-Z0-9]/g, '').slice(0, 2).toUpperCase() || 'AI';
    return (
      <div
        className={`flex shrink-0 items-center justify-center bg-gradient-to-br ${pickGradient(
          owner
        )} font-mono text-xs font-extrabold text-white shadow-2xs ${sizeClass}`}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={owner}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`shrink-0 border border-border bg-muted object-cover ${sizeClass}`}
    />
  );
}
