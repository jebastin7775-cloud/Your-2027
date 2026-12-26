import React from 'react';

export const BotanicalAccents: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-0"
    >
      <svg
        className="animate-float-slow absolute -top-6 right-8 w-36 h-36 opacity-25"
        viewBox="0 0 120 120"
        fill="none"
      >
        <path
          d="M90 15C65 25 45 50 38 88"
          stroke="var(--accent-primary)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M62 42c-12-2-20-12-20-22 12 0 22 9 20 22Z"
          fill="var(--bg-pastel-pink)"
        />
        <path
          d="M52 60c13 0 22-8 23-19-12 0-21 8-23 19Z"
          fill="var(--bg-lavender)"
        />
      </svg>
      <svg
        className="animate-float-slow absolute bottom-12 left-6 w-28 h-28 opacity-20"
        style={{ animationDelay: '2.2s' }}
        viewBox="0 0 100 100"
        fill="none"
      >
        <path
          d="M20 85c18-24 36-42 58-56"
          stroke="var(--accent-secondary)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <circle cx="78" cy="29" r="5" fill="var(--bg-pastel-pink)" />
        <path
          d="M44 58c-9-4-14-12-12-20 9 2 14 10 12 20Z"
          fill="var(--bg-lavender)"
        />
      </svg>
    </div>
  );
};
