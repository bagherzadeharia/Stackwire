import React, { useEffect, useState } from 'react';
import { Layers } from 'lucide-react';

interface SafeImageProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src?: string | null;
  fallbackText?: string;
  fallbackVariant?: 'cover' | 'avatar';
}

function getInitials(text?: string): string {
  if (!text) return 'S';
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'S';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt = '',
  className = '',
  fallbackText,
  fallbackVariant = 'cover',
  referrerPolicy = 'no-referrer',
  onError,
  ...rest
}) => {
  const normalizedSrc =
    typeof src === 'string' && src.trim() !== '' ? src.trim() : null;
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [normalizedSrc]);

  if (!normalizedSrc || hasError) {
    if (fallbackVariant === 'avatar') {
      return (
        <span
          role="img"
          aria-label={alt || fallbackText || 'User avatar'}
          className={`inline-flex items-center justify-center bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold text-xs select-none ${className}`}
        >
          {getInitials(fallbackText || alt)}
        </span>
      );
    }

    return (
      <div
        role="img"
        aria-label={alt || fallbackText || 'Article cover'}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-zinc-100 via-zinc-50 to-indigo-50/70 dark:from-zinc-900 dark:via-zinc-900 dark:to-indigo-950/40 text-zinc-400 dark:text-zinc-500 p-4 text-center select-none ${className}`}
      >
        <Layers className="w-6 h-6 text-indigo-500/70 dark:text-indigo-400/70 shrink-0" />
        {fallbackText && (
          <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 line-clamp-2 max-w-[16rem]">
            {fallbackText}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      {...rest}
      src={normalizedSrc}
      alt={alt}
      className={className}
      referrerPolicy={referrerPolicy}
      onError={(e) => {
        setHasError(true);
        onError?.(e);
      }}
    />
  );
};
