import React, { useState } from 'react';
import { Compass } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  priority?: boolean;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
  priority = false,
}) => {
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0B2538] via-[#133A52] to-[#0F766E] text-[#F9F7F2] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Compass className="w-8 h-8 text-[#B8863B] mb-2 opacity-85" />
        <span className="font-display text-lg tracking-wide text-[#F9F7F2]">
          {fallbackLabel || alt || 'Sultanate of Oman'}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#E8E2D5] ${className}`}>
      {!isLoaded && (
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#E8E2D5] via-[#F2EDE2] to-[#E8E2D5] animate-pulse"
          aria-hidden="true"
        />
      )}
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        onLoad={() => setIsLoaded(true)}
        onError={() => setHasError(true)}
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
};
