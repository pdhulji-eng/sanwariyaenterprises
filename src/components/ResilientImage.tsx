import { useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackIcon?: string;
  fallbackLabel?: string;
}

export function ResilientImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackIcon = 'image',
  fallbackLabel,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full bg-gradient-to-br from-crimson-container via-amber-container/60 to-light-surface-container flex flex-col items-center justify-center p-4 text-center gap-2"
      >
        <span
          className="material-symbols-outlined text-[36px] text-crimson-red"
          aria-hidden="true"
        >
          {fallbackIcon}
        </span>
        <span className="font-label text-xs font-semibold text-light-on-surface-variant line-clamp-2">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
