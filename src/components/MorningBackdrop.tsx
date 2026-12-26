import React from 'react';

interface MorningBackdropProps {
  /** Optional ambient dim opacity (0 to 1) controlled by Haven lighting */
  dimOpacity?: number;
}

/**
 * Full-page Pinterest Morning Aesthetic backdrop.
 * Uses the reference photograph with translucent ivory/blush overlays,
 * soft windowpane & floral shadows, sheer curtain edge, and delicate
 * corner botanicals while keeping the central area uncluttered.
 */
export const MorningBackdrop: React.FC<MorningBackdropProps> = ({
  dimOpacity = 0,
}) => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* 1. Reference photo full-bleed background (cover + center) */}
      <div className="morning-bg-layer absolute inset-0" />

      {/* 2. Translucent cream, blush-pink & champagne-beige readability overlay */}
      <div className="morning-overlay absolute inset-0" />

      {/* 3. Soft natural sunlight entering from the window */}
      <div className="morning-sunlight absolute inset-0" />

      {/* 4. Subtle diagonal windowpane shadows */}
      <div className="morning-window-shadows absolute inset-0" />

      {/* 5. Translucent sheer curtain edge on the right */}
      <div className="morning-sheer-curtain absolute inset-y-0 right-0 w-24 sm:w-44 md:w-64 opacity-85" />

      {/* 6. Soft organic floral shadow silhouettes on outer left edges */}
      <svg
        className="absolute -top-6 -left-6 w-48 h-48 sm:w-72 sm:h-72 opacity-20 blur-[2px]"
        viewBox="0 0 200 200"
        fill="none"
      >
        <path
          d="M12 165C36 118 68 74 128 32"
          stroke="#8a686e"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <ellipse
          cx="64"
          cy="94"
          rx="18"
          ry="7"
          transform="rotate(-38 64 94)"
          fill="#8a686e"
          opacity="0.45"
        />
        <ellipse
          cx="96"
          cy="64"
          rx="16"
          ry="6"
          transform="rotate(-24 96 64)"
          fill="#8a686e"
          opacity="0.4"
        />
        <circle cx="128" cy="32" r="7" fill="#8a686e" opacity="0.35" />
        <circle cx="110" cy="44" r="5" fill="#8a686e" opacity="0.3" />
      </svg>

      {/* 7. Delicate corner botanicals: baby's-breath, greenery, satin bow, sparkles & hearts */}
      {/* Top-left corner spray */}
      <svg
        className="absolute top-2 left-2 sm:top-4 sm:left-5 w-24 h-24 sm:w-36 sm:h-36 opacity-45"
        viewBox="0 0 140 140"
        fill="none"
      >
        {/* Delicate greenery stems */}
        <path
          d="M14 114C26 76 54 44 102 22"
          stroke="#9d847c"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M36 78C46 60 66 48 88 46"
          stroke="#a89486"
          strokeWidth="1"
          strokeLinecap="round"
        />
        <path
          d="M52 58C44 42 46 28 54 16"
          stroke="#a89486"
          strokeWidth="1"
          strokeLinecap="round"
        />
        {/* Subtle greenery leaves */}
        <path
          d="M28 92C20 84 22 74 32 76C34 84 32 89 28 92Z"
          fill="#c4cbb8"
          opacity="0.65"
        />
        <path
          d="M62 46C56 36 62 28 70 34C70 42 66 45 62 46Z"
          fill="#c4cbb8"
          opacity="0.55"
        />
        {/* Baby's-breath florets */}
        <circle cx="102" cy="22" r="3" fill="#fdf9f4" stroke="#e4cfd2" strokeWidth="0.7" />
        <circle cx="88" cy="46" r="2.6" fill="#fdf9f4" stroke="#e4cfd2" strokeWidth="0.7" />
        <circle cx="54" cy="16" r="2.5" fill="#f8e4e6" stroke="#d4969e" strokeWidth="0.6" />
        <circle cx="76" cy="30" r="2.2" fill="#fdf9f4" />
        <circle cx="64" cy="40" r="2" fill="#f8e4e6" />
        <circle cx="44" cy="64" r="2" fill="#fdf9f4" />
        {/* Tiny 4-point sparkle */}
        <path
          d="M116 34L117.6 38.4L122 40L117.6 41.6L116 46L114.4 41.6L110 40L114.4 38.4L116 34Z"
          fill="#d4969e"
          opacity="0.7"
        />
        {/* Tiny delicate heart */}
        <path
          d="M24 28C24 25.8 27 24.8 28.5 26.8C30 24.8 33 25.8 33 28C33 30.8 28.5 33.4 28.5 33.4C28.5 33.4 24 30.8 24 28Z"
          fill="#d4969e"
          opacity="0.55"
        />
      </svg>

      {/* Bottom-right corner spray with dainty satin bow */}
      <svg
        className="absolute bottom-2 right-2 sm:bottom-4 sm:right-5 w-28 h-28 sm:w-40 sm:h-40 opacity-45"
        viewBox="0 0 160 160"
        fill="none"
      >
        <path
          d="M144 26C130 68 98 104 42 132"
          stroke="#9d847c"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M112 72C96 82 82 84 64 82"
          stroke="#a89486"
          strokeWidth="1"
          strokeLinecap="round"
        />
        <path
          d="M92 98C98 112 96 124 88 136"
          stroke="#a89486"
          strokeWidth="1"
          strokeLinecap="round"
        />
        {/* Greenery */}
        <path
          d="M128 52C136 44 142 52 134 60C128 58 126 55 128 52Z"
          fill="#c4cbb8"
          opacity="0.6"
        />
        <path
          d="M74 114C66 120 60 112 68 104C74 106 76 110 74 114Z"
          fill="#c4cbb8"
          opacity="0.55"
        />
        {/* Baby's-breath florets */}
        <circle cx="42" cy="132" r="3" fill="#fdf9f4" stroke="#e4cfd2" strokeWidth="0.7" />
        <circle cx="64" cy="82" r="2.5" fill="#fdf9f4" stroke="#e4cfd2" strokeWidth="0.7" />
        <circle cx="88" cy="136" r="2.4" fill="#f8e4e6" stroke="#d4969e" strokeWidth="0.6" />
        <circle cx="144" cy="26" r="2.4" fill="#fdf9f4" />
        <circle cx="106" cy="88" r="2.2" fill="#f8e4e6" />
        <circle cx="78" cy="108" r="2" fill="#fdf9f4" />
        {/* Dainty fine-line satin bow */}
        <g transform="translate(104 92) rotate(-18)" opacity="0.78">
          <path
            d="M0 0C-8 -7 -16 -4 -14 2C-12 7 -4 5 0 0Z"
            fill="#f8e4e6"
            stroke="#c88d94"
            strokeWidth="1.1"
          />
          <path
            d="M0 0C8 -7 16 -4 14 2C12 7 4 5 0 0Z"
            fill="#f8e4e6"
            stroke="#c88d94"
            strokeWidth="1.1"
          />
          <path
            d="M-1 2C-4 9 -7 14 -10 17M1 2C4 9 7 14 10 17"
            stroke="#c88d94"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          <circle cx="0" cy="0" r="2" fill="#d4969e" />
        </g>
        {/* Tiny 4-point sparkle */}
        <path
          d="M52 102L53.4 105.6L57 107L53.4 108.4L52 112L50.6 108.4L47 107L50.6 105.6L52 102Z"
          fill="#d4969e"
          opacity="0.65"
        />
      </svg>

      {/* Top-right subtle sparkle & heart accent (hidden on very small phones) */}
      <svg
        className="hidden sm:block absolute top-5 right-6 w-20 h-20 opacity-40"
        viewBox="0 0 80 80"
        fill="none"
      >
        <path
          d="M54 16L55.8 20.8L60.6 22.6L55.8 24.4L54 29.2L52.2 24.4L47.4 22.6L52.2 20.8L54 16Z"
          fill="#d4969e"
        />
        <path
          d="M32 34C32 32.1 34.6 31.3 35.9 33C37.2 31.3 39.8 32.1 39.8 34C39.8 36.4 35.9 38.6 35.9 38.6C35.9 38.6 32 36.4 32 34Z"
          fill="#c88d94"
          opacity="0.65"
        />
        <circle cx="62" cy="44" r="1.8" fill="#fdf9f4" />
      </svg>

      {/* 8. Optional Haven room lighting dim layer */}
      {dimOpacity > 0 && (
        <div
          className="absolute inset-0 transition-opacity duration-700"
          style={{
            backgroundColor: '#3d2b2e',
            opacity: dimOpacity,
          }}
        />
      )}
    </div>
  );
};
