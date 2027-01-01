import { useState } from 'react';
import { Scissors } from 'lucide-react';

interface MediaImageProps {
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  objectPosition?: string;
  fallbackTitle?: string;
}

export function MediaImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  style,
  objectPosition = 'center',
  fallbackTitle,
}: MediaImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EFEAE1] via-[#E5DDD0] to-[#D8D0C4] text-[#5F5A52] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Scissors className="w-6 h-6 mb-2 text-[#B4925A]" strokeWidth={1.25} />
        <span className="font-serif-display text-lg text-[#1C1A18]">{fallbackTitle || alt}</span>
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
      style={{ objectPosition, ...style }}
      loading="eager"
    />
  );
}
