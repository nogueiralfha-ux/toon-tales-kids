import React from 'react';

interface LoadingScreenProps {
  message?: string;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  message = 'Carregando história...',
}) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 bg-ink/95 flex flex-col items-center justify-center p-6 text-text select-none"
    >
      <div className="w-12 h-12 rounded-full border-2 border-line border-t-coral animate-spin mb-4" />
      <p className="text-sm sm:text-base font-bold font-brand text-text tracking-tight">
        {message}
      </p>
      <p className="text-xs text-muted mt-1">Toon Tales Kids</p>
    </div>
  );
};
