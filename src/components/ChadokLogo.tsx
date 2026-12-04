import React from 'react';

interface ChadokLogoProps {
  size?: number;
  className?: string;
  forPrint?: boolean;
  decorative?: boolean;
}

/**
 * Minimalist open-book + small sprout mark for 천천히 문해력
 */
export const ChadokLogo: React.FC<ChadokLogoProps> = ({
  size = 32,
  className = '',
  forPrint = false,
  decorative = true,
}) => {
  const stroke = forPrint ? '#2A4D36' : 'var(--accent)';
  const leafLeft = forPrint ? '#5F8F6B' : '#659471';
  const leafRight = forPrint ? '#84B08D' : '#86B38E';
  const pageFill = forPrint ? '#FFFFFF' : 'var(--bg-page)';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden={decorative ? 'true' : undefined}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : '천천히 문해력 펼쳐진 책과 새싹 로고'}
    >
      {/* Sprout rising gently from the book spine */}
      <path
        d="M32 32 V13"
        stroke={stroke}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M32 21 C25 13, 16 14, 17 21 C18 26, 26 25, 32 22 Z"
        fill={leafLeft}
        stroke={stroke}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M32 18 C39 10, 48 11, 47 18 C46 23, 38 22, 32 19 Z"
        fill={leafRight}
        stroke={stroke}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* Clean open book pages */}
      <path
        d="M9 30 C17 28, 25 29, 32 34 C39 29, 47 28, 55 30 V51 C47 49, 39 50, 32 54 C25 50, 17 49, 9 51 Z"
        fill={pageFill}
        stroke={stroke}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <line
        x1="32"
        y1="34"
        x2="32"
        y2="54"
        stroke={stroke}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Subtle page text lines */}
      <line x1="15" y1="38" x2="26" y2="39.5" stroke={stroke} strokeWidth="2" strokeLinecap="round" opacity="0.55" />
      <line x1="15" y1="44" x2="25" y2="45.2" stroke={stroke} strokeWidth="2" strokeLinecap="round" opacity="0.55" />
      <line x1="38" y1="39.5" x2="49" y2="38" stroke={stroke} strokeWidth="2" strokeLinecap="round" opacity="0.55" />
      <line x1="39" y1="45.2" x2="49" y2="44" stroke={stroke} strokeWidth="2" strokeLinecap="round" opacity="0.55" />
    </svg>
  );
};
