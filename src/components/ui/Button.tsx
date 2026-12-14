import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-coral hover:bg-[#ff6d62] text-white border border-coral font-bold transition-colors',
  secondary:
    'bg-white/12 hover:bg-white/20 text-text border border-white/15 font-semibold transition-colors',
  ghost:
    'bg-transparent hover:bg-raised text-muted hover:text-text border border-transparent font-semibold transition-colors',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3.5 py-2 text-xs rounded-[var(--radius-card)]',
  md: 'px-5 py-2.5 text-sm rounded-[var(--radius-card)]',
  lg: 'px-6 py-3.5 text-sm sm:text-base rounded-[var(--radius-card)]',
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
