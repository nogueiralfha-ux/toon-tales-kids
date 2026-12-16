import React, { useId, useRef } from 'react';
import { CaretLeft, CaretRight } from '@phosphor-icons/react';

interface RailProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  padded?: boolean;
}

export const Rail: React.FC<RailProps> = ({
  title,
  subtitle,
  action,
  children,
  className = '',
  padded = true,
}) => {
  const headingId = useId();
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollTrack = (direction: 'prev' | 'next') => {
    const el = trackRef.current;
    if (!el) return;
    const distance = Math.max(320, Math.round(el.clientWidth * 0.8));
    el.scrollBy({
      left: direction === 'next' ? distance : -distance,
      behavior: 'smooth',
    });
  };

  const padClass = padded ? 'px-4 sm:px-8 lg:px-14' : '';

  return (
    <section aria-labelledby={headingId} className={`space-y-3 ${className}`}>
      <div className={`flex items-baseline justify-between gap-4 ${padClass}`}>
        <div className="min-w-0 flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <h2
            id={headingId}
            className="text-base sm:text-xl font-extrabold text-text font-brand tracking-tight"
          >
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs text-muted hidden sm:block line-clamp-1">
              {subtitle}
            </p>
          )}
        </div>

        {action && <div className="shrink-0">{action}</div>}
      </div>

      <div className="relative group/rail">
        <button
          type="button"
          onClick={() => scrollTrack('prev')}
          aria-label={`Rolar ${title} para a esquerda`}
          className="hidden lg:flex absolute left-0 top-0 bottom-2 z-20 w-12 items-center justify-center bg-gradient-to-r from-[#081813]/90 to-transparent text-white/80 hover:text-white opacity-0 group-hover/rail:opacity-100 focus-visible:opacity-100 transition-opacity cursor-pointer"
        >
          <CaretLeft className="w-7 h-7" weight="bold" />
        </button>

        <div ref={trackRef} className={`rail pb-2 ${padClass}`}>
          {children}
        </div>

        <button
          type="button"
          onClick={() => scrollTrack('next')}
          aria-label={`Rolar ${title} para a direita`}
          className="hidden lg:flex absolute right-0 top-0 bottom-2 z-20 w-12 items-center justify-center bg-gradient-to-l from-[#081813]/90 to-transparent text-white/80 hover:text-white opacity-0 group-hover/rail:opacity-100 focus-visible:opacity-100 transition-opacity cursor-pointer"
        >
          <CaretRight className="w-7 h-7" weight="bold" />
        </button>
      </div>
    </section>
  );
};
