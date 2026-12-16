import React from 'react';

export type ButtonVariant = 'cinema' | 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  cinema:
    'bg-[#FAF5EC] hover:bg-white text-[#081813] font-extrabold transition-colors shadow-[0_6px_20px_rgba(0,0,0,0.35)]',
  primary:
    'bg-coral hover:bg-[#D9421E] text-white font-bold transition-colors shadow-[0_6px_20px_rgba(242,84,45,0.28)]',
  secondary:
    'bg-white/15 hover:bg-white/25 text-white backdrop-blur-sm font-semibold transition-colors',
  ghost:
    'bg-transparent hover:bg-white/10 text-muted hover:text-text font-semibold transition-colors',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3.5 py-2 text-xs rounded-[var(--radius-card)]',
  md: 'px-5 py-2.5 text-sm rounded-[var(--radius-card)]',
  lg: 'px-6 py-3 sm:px-7 sm:py-3.5 text-sm sm:text-base rounded-[var(--radius-card)]',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...rest
}) => {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};
