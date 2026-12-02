import { useState } from 'react';

interface ShoeVisualProps {
  src: string;
  alt: string;
  className?: string;
}

function StudioShoeSvg({ variant }: { variant: string }) {
  const isBoot = variant === 'boot';
  const isLoafer = variant === 'loafer';

  return (
    <div
      className="w-full h-full flex flex-col items-center justify-center p-6 select-none"
      style={{
        background: 'linear-gradient(145deg, var(--bg-subtle) 0%, var(--bg-canvas) 100%)',
        color: 'var(--fg-primary)',
      }}
    >
      <svg
        viewBox="0 0 240 150"
        className="w-4/5 max-w-[200px] h-auto drop-shadow-sm"
        fill="none"
        aria-hidden="true"
      >
        <ellipse cx="120" cy="128" rx="88" ry="8" fill="currentColor" fillOpacity="0.08" />
        {isBoot ? (
          <>
            <path
              d="M52 34h46l6 44c14 10 38 14 78 16 10 1 16 8 16 17v10H46V98l6-64Z"
              fill="currentColor"
              fillOpacity="0.88"
            />
            <rect x="64" y="48" width="22" height="32" rx="6" fill="var(--accent)" fillOpacity="0.45" />
            <path d="M44 118h156v9H44v-9Z" fill="var(--accent)" />
          </>
        ) : isLoafer ? (
          <>
            <path
              d="M42 82c12-10 30-16 46-12 16 4 30 22 66 24 22 1 38 7 42 18v8H40l2-38Z"
              fill="currentColor"
              fillOpacity="0.9"
            />
            <path d="M84 72c12 8 24 14 36 14" stroke="var(--accent)" strokeWidth="4" strokeLinecap="round" />
            <path d="M38 117h160v8H38v-8Z" fill="var(--accent)" />
          </>
        ) : (
          <>
            <path
              d="M40 76c14-14 26-22 40-18 14 4 28 24 68 26 24 1 40 8 44 22v10H38l2-40Z"
              fill="currentColor"
              fillOpacity="0.86"
            />
            <path d="M92 66l12 14M106 72l10 12" stroke="var(--bg-surface)" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M36 112h160v12H36v-12Z" fill="var(--bg-surface)" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2" />
            <path d="M48 118h60" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" />
          </>
        )}
      </svg>
    </div>
  );
}

export function ShoeVisual({ src, alt, className = '' }: ShoeVisualProps) {
  const [failed, setFailed] = useState(false);

  if (!src || src.startsWith('svg:') || failed) {
    const variant = src?.startsWith('svg:') ? src.slice(4) : 'sneaker';
    return (
      <div className={`overflow-hidden ${className}`}>
        <StudioShoeSvg variant={variant} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
