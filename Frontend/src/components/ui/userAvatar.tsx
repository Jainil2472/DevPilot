import React, { useState } from 'react';

interface UserAvatarProps {
  src?: string | null;
  name: string;
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}

const SIZE_MAP = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-9 h-9 text-xs',
  md: 'w-11 h-11 text-sm',
};

const getInitials = (name?: string | null): string => {
  const safeName = typeof name === "string" ? name.trim() : "";
  if (!safeName) return "?";

  const parts = safeName.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export const UserAvatar: React.FC<UserAvatarProps> = ({
  src,
  name,
  size = 'sm',
  className = '',
}) => {
  const [hasError, setHasError] = useState(false);
  const showImage = Boolean(src) && !hasError;

  if (showImage) {
    return (
      <img
        src={src!}
        alt={name}
        onError={() => setHasError(true)}
        className={`${SIZE_MAP[size]} rounded-full object-cover ring-2 ring-[#0d0b16] shrink-0 ${className}`}
      />
    );
  }

  return (
    <div
      title={name}
      className={`${SIZE_MAP[size]} rounded-full bg-gradient-to-br from-purple-600/80 to-indigo-600/80 border border-purple-400/40 text-white font-bold flex items-center justify-center ring-2 ring-[#0d0b16] shrink-0 select-none ${className}`}
    >
      {getInitials(name)}
    </div>
  );
};