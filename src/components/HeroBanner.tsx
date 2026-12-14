import React, { useState, useEffect } from 'react';
import { HERO_BANNER_ITEMS } from '../data/heroBannersData';
import { Episode, getEpisodeById } from '../data/catalog';
import { ToonTalesArtwork } from './ToonTalesArtwork';
import { Button } from './ui/Button';
import { Play, Info, Plus, Check, ChevronLeft, ChevronRight } from 'lucide-react';

interface HeroBannerProps {
  onPlayEpisode: (episode: Episode) => void;
  onOpenDetails: (episode: Episode) => void;
  onOpenScript?: (episode: Episode) => void;
  onOpenQuiz?: (episode: Episode) => void;
  favorites: string[];
  onToggleFavorite: (episodeId: string) => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  onPlayEpisode,
  onOpenDetails,
  favorites,
  onToggleFavorite,
}) => {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  const currentItem = HERO_BANNER_ITEMS[currentIndex];
  const episode = getEpisodeById(currentItem.episodeId);
  const isFavorite = favorites.includes(currentItem.episodeId);

  useEffect(() => {
    if (isPaused) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % HERO_BANNER_ITEMS.length);
    }, 9000);
    return () => clearInterval(timer);
  }, [isPaused]);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % HERO_BANNER_ITEMS.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + HERO_BANNER_ITEMS.length) % HERO_BANNER_ITEMS.length);
  };

  const metaLine = episode
    ? `Temporada ${episode.seasonNumber} · Episódio ${episode.episodeNumber} · ${currentItem.durationLabel} · ${currentItem.biblicalRef}`
    : `${currentItem.seasonLabel} · ${currentItem.durationLabel} · ${currentItem.biblicalRef}`;

  return (
    <section
      aria-label="História em destaque"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative w-full rounded-[var(--radius-card)] overflow-hidden bg-surface border border-line min-h-[440px] sm:min-h-[500px] lg:min-h-[560px] flex items-end select-none"
    >
      {/* Arte em destaque com gradiente escuro apenas para legibilidade */}
      <div className="absolute inset-0 z-0">
        <ToonTalesArtwork
          key={currentItem.id}
          type="hero"
          theme={currentItem.bgType}
          alt={`${currentItem.title} — ${currentItem.subtitle}`}
          priority={currentIndex === 0}
          className="w-full h-full"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/35 to-ink/20" />
      </div>

      {/* Conteúdo principal */}
      <div className="relative z-10 w-full p-6 sm:p-10 lg:p-14 flex flex-col justify-end gap-5">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-amber">
            {metaLine}
          </p>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-text font-brand tracking-tight leading-[1.05]">
            {currentItem.title}
          </h1>

          <p className="text-sm sm:text-base text-muted leading-relaxed line-clamp-3 max-w-xl">
            {currentItem.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="primary"
              size="lg"
              onClick={() => episode && onPlayEpisode(episode)}
              disabled={!episode}
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Assistir agora</span>
            </Button>

            {episode && (
              <Button
                variant="secondary"
                size="lg"
                onClick={() => onOpenDetails(episode)}
              >
                <Info className="w-5 h-5" />
                <span>Mais detalhes</span>
              </Button>
            )}

            <button
              type="button"
              onClick={() => onToggleFavorite(currentItem.episodeId)}
              aria-label={isFavorite ? 'Remover da minha lista' : 'Adicionar à minha lista'}
              className={`h-11 px-4 rounded-[var(--radius-card)] border text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                isFavorite
                  ? 'bg-coral/15 border-coral text-coral'
                  : 'bg-surface/80 border-line text-text hover:bg-raised'
              }`}
            >
              {isFavorite ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              <span className="hidden sm:inline">{isFavorite ? 'Na lista' : 'Minha lista'}</span>
            </button>
          </div>

          {/* Controles discretos de carrossel */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              {HERO_BANNER_ITEMS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Destaque ${idx + 1}: ${item.title}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === currentIndex ? 'w-6 bg-coral' : 'w-2 bg-white/30 hover:bg-white/55'
                  }`}
                />
              ))}
            </div>

            <div className="hidden sm:flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Destaque anterior"
                className="w-9 h-9 rounded-[var(--radius-card)] bg-surface/90 hover:bg-raised border border-line text-text flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Próximo destaque"
                className="w-9 h-9 rounded-[var(--radius-card)] bg-surface/90 hover:bg-raised border border-line text-text flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
