import React from 'react';

interface BrandIconProps {
  className?: string;
}

/**
 * Onda sonora editorial (Yoto + Wonderbly) — substituto autoral para ícones genéricos de fone/áudio.
 */
export const EditorialAudioWaveIcon: React.FC<BrandIconProps> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <circle cx="12" cy="12" r="10" fill="currentColor" fillOpacity="0.14" />
    <path
      d="M5 13V11M8.5 16V8M12 18V6M15.5 15V9M19 13V11"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

/**
 * Livro ilustrado aberto com estrela-guia editorial.
 */
export const StorybookOpenIcon: React.FC<BrandIconProps> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M3 6.5C3 5.4 3.9 4.5 5 4.5H10.2C11.2 4.5 12 5.3 12 6.3V19.5C11.2 18.7 10.1 18.3 9 18.3H5C3.9 18.3 3 17.4 3 16.3V6.5Z"
      fill="currentColor"
      fillOpacity="0.16"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinejoin="round"
    />
    <path
      d="M21 6.5C21 5.4 20.1 4.5 19 4.5H13.8C12.8 4.5 12 5.3 12 6.3V19.5C12.8 18.7 13.9 18.3 15 18.3H19C20.1 18.3 21 17.4 21 16.3V6.5Z"
      fill="currentColor"
      fillOpacity="0.08"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinejoin="round"
    />
    <path d="M6.2 9H9.5M6.2 12H9.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <path
      d="M16.5 8.5L17.1 10.1L18.7 10.7L17.1 11.3L16.5 12.9L15.9 11.3L14.3 10.7L15.9 10.1L16.5 8.5Z"
      fill="currentColor"
    />
  </svg>
);

/**
 * Selo Coroa do Fundador com detalhe dourado editorial.
 */
export const FounderCrownEmblem: React.FC<BrandIconProps> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M3.5 17.5L5.2 8.5L9.5 12.2L12 6L14.5 12.2L18.8 8.5L20.5 17.5H3.5Z"
      fill="currentColor"
      fillOpacity="0.18"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path d="M4.5 20H19.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <circle cx="12" cy="4.2" r="1.2" fill="currentColor" />
    <circle cx="4.8" cy="6.8" r="1" fill="currentColor" />
    <circle cx="19.2" cy="6.8" r="1" fill="currentColor" />
  </svg>
);

/**
 * Escudo de Segurança Parental com coração acolhedor interno.
 */
export const ParentalShieldEmblem: React.FC<BrandIconProps> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M12 3L4.5 6.2V11.6C4.5 16.3 7.7 20.1 12 21.5C16.3 20.1 19.5 16.3 19.5 11.6V6.2L12 3Z"
      fill="currentColor"
      fillOpacity="0.16"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path
      d="M9.3 12.2L11.2 14.1L15 10.1"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Globo Trilíngue (PT · EN · ES) com meridianos duotone.
 */
export const TrilingualGlobeEmblem: React.FC<BrandIconProps> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.75" />
    <ellipse cx="12" cy="12" rx="4.2" ry="9" stroke="currentColor" strokeWidth="1.6" />
    <path d="M3.5 9.5H20.5M3.5 14.5H20.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

/**
 * Frasco de Descoberta do LabKids Ciências.
 */
export const LabKidsBeakerEmblem: React.FC<BrandIconProps> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path d="M9 3.5H15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <path
      d="M10 3.5V8.6L5.3 17.1C4.6 18.4 5.5 20 7 20H17C18.5 20 19.4 18.4 18.7 17.1L14 8.6V3.5"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinejoin="round"
    />
    <path
      d="M6.9 15.2H17.1L18.4 17.6C18.7 18.2 18.3 19 17.5 19H6.5C5.7 19 5.3 18.2 5.6 17.6L6.9 15.2Z"
      fill="currentColor"
      fillOpacity="0.28"
    />
    <circle cx="11" cy="13.2" r="1" fill="currentColor" />
    <circle cx="13.6" cy="17.1" r="1" fill="currentColor" />
  </svg>
);

/**
 * Paleta de Aquarela para o Estúdio de Pintura e Livros P&B.
 */
export const ColoringPaletteEmblem: React.FC<BrandIconProps> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M12 3.5C7 3.5 3 7.3 3 12C3 16.4 6.5 19.8 10.6 19.8C11.9 19.8 12.7 18.9 12.7 17.8C12.7 17.3 12.5 16.8 12.2 16.4C11.9 16 11.7 15.6 11.7 15.1C11.7 14 12.5 13.3 13.7 13.3H16.2C19.1 13.3 21 11.2 21 8.8C21 5.6 17 3.5 12 3.5Z"
      fill="currentColor"
      fillOpacity="0.14"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinejoin="round"
    />
    <circle cx="7.5" cy="10.5" r="1.2" fill="currentColor" />
    <circle cx="10.5" cy="7.5" r="1.2" fill="currentColor" />
    <circle cx="14.8" cy="7.5" r="1.2" fill="currentColor" />
    <circle cx="17.2" cy="10.3" r="1.1" fill="currentColor" />
  </svg>
);

/**
 * Lua Crescente + Estrelas para o Modo Hora de Dormir.
 */
export const BedtimeMoonEmblem: React.FC<BrandIconProps> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M19.2 14.7C17.8 15.3 16.2 15.4 14.6 14.9C11.2 13.8 9.2 10.2 10.2 6.8C10.5 5.6 11.2 4.6 12.1 3.8C8.1 4.1 4.8 7.2 4.2 11.3C3.5 16 6.8 20.3 11.5 21C15.1 21.5 18.4 19.6 19.8 16.5C20 15.8 19.9 14.4 19.2 14.7Z"
      fill="currentColor"
      fillOpacity="0.18"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinejoin="round"
    />
    <path
      d="M17.5 4.5L18.1 6.1L19.7 6.7L18.1 7.3L17.5 8.9L16.9 7.3L15.3 6.7L16.9 6.1L17.5 4.5Z"
      fill="currentColor"
    />
  </svg>
);
