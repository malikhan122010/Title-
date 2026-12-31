import { useState } from 'react';

interface VaultMediaImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackIcon?: string;
  fallbackLabel?: string;
}

export function VaultMediaImage({
  src,
  alt,
  className = 'w-full h-28 object-cover',
  fallbackIcon = 'image',
  fallbackLabel,
}: VaultMediaImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`${className} flex flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-surface-container to-surface-container-high text-on-surface-variant p-3 text-center`}
        role="img"
        aria-label={alt}
      >
        <span className="material-symbols-outlined text-headline-md text-primary" aria-hidden="true">
          {fallbackIcon}
        </span>
        {fallbackLabel && (
          <span className="font-label text-label-sm text-on-surface-variant line-clamp-2">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
