import React from 'react';

interface LogoProps {
  size?: number;
  showWordmark?: boolean;
  showTagline?: boolean;
}

export const Logo: React.FC<LogoProps> = ({
  size = 38,
  showWordmark = true,
  showTagline = false,
}) => {
  return (
    <div className="inline-flex items-center gap-3 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="64"
          height="64"
          rx="18"
          style={{ fill: 'var(--bg-lavender)' }}
        />
        <rect
          x="13"
          y="17"
          width="38"
          height="35"
          rx="10"
          style={{
            fill: 'var(--bg-surface)',
            stroke: 'var(--accent-primary)',
          }}
          strokeWidth="2.4"
        />
        <path
          d="M23 13v8M41 13v8"
          style={{ stroke: 'var(--accent-primary)' }}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M32 43V28"
          style={{ stroke: 'var(--text-plum)' }}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M32 34.5c-5.5 0-9-3.6-9-8.2 5 0 9 3.3 9 8.2Z"
          style={{
            fill: 'var(--bg-pastel-pink)',
            stroke: 'var(--text-plum)',
          }}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M32 31.5c5.5 0 9-3.6 9-8.2-5 0-9 3.3-9 8.2Z"
          style={{
            fill: 'var(--accent-soft)',
            stroke: 'var(--text-plum)',
          }}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
      {showWordmark && (
        <div className="flex flex-col leading-tight">
          <span
            className="font-display text-2xl font-semibold tracking-tight"
            style={{ color: 'var(--text-plum)' }}
          >
            Your 2027
          </span>
          {showTagline && (
            <span
              className="text-xs italic"
              style={{ color: 'var(--text-muted)' }}
            >
              A little space to grow, one day at a time ♡
            </span>
          )}
        </div>
      )}
    </div>
  );
};
