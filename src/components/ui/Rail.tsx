import React, { useId, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface RailProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export const Rail: React.FC<RailProps> = ({
  title,
  subtitle,
  action,
  children,
  className = '',
}) => {
  const headingId = useId();
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollTrack = (direction: 'prev' | 'next') => {
    const el = trackRef.current;
    if (!el) return;
    const distance = Math.max(300, Math.round(el.clientWidth * 0.78));
    el.scrollBy({
      left: direction === 'next' ? distance : -distance,
      behavior: 'smooth',
    });
  };

  return (
    <section aria-labelledby={headingId} className={`space-y-3.5 ${className}`}>
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <h2
            id={headingId}
            className="text-lg sm:text-xl md:text-2xl font-extrabold text-text font-brand tracking-tight truncate"
          >
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs sm:text-sm text-muted mt-0.5 line-clamp-1">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {action}
          <div className="hidden lg:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollTrack('prev')}
              aria-label={`Rolar ${title} para a esquerda`}
              className="w-8 h-8 rounded-[var(--radius-card)] bg-surface hover:bg-raised border border-line text-text flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack('next')}
              aria-label={`Rolar ${title} para a direita`}
              className="w-8 h-8 rounded-[var(--radius-card)] bg-surface hover:bg-raised border border-line text-text flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div ref={trackRef} className="rail pb-2">
        {children}
      </div>
    </section>
  );
};
