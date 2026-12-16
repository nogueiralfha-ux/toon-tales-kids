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
      className="relative w-full min-h-[76vh] sm:min-h-[82vh] lg:min-h-[86vh] flex items-end bg-ink overflow-hidden select-none"
    >
      {/* Arte full-bleed sem bordas ou cantos arredondados */}
      <div className="absolute inset-0 z-0">
        <ToonTalesArtwork
          key={currentItem.id}
          type="hero"
          theme={currentItem.bgType}
          alt={`${currentItem.title} — ${currentItem.subtitle}`}
          priority={currentIndex === 0}
          className="w-full h-full"
        />
        {/* Gradiente esquerdo e base para contraste WCAG sem apagar o rosto à direita */}
        <div className="absolute inset-y-0 left-0 w-full lg:w-[68%] bg-gradient-to-r from-[#081813] via-[#081813]/75 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#081813] via-[#081813]/60 to-transparent" />
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#081813]/75 to-transparent" />
      </div>

      {/* Conteúdo cinematográfico alinhado à grade dos trilhos */}
      <div className="relative z-10 w-full px-4 sm:px-8 lg:px-14 pt-28 pb-24 sm:pb-28 flex flex-col gap-5">
        <div className="max-w-xl lg:max-w-2xl space-y-3">
          <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.14em] text-amber">
            <span className="w-5 h-0.5 bg-coral inline-block" aria-hidden="true" />
            <span>{metaLine}</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-[4.25rem] font-black text-white font-brand tracking-[-0.03em] leading-[1.02] drop-shadow-[0_4px_24px_rgba(0,0,0,0.6)]">
            {currentItem.title}
          </h1>

          <p className="text-sm sm:text-base lg:text-lg text-white/85 leading-relaxed line-clamp-3 max-w-xl font-normal">
            {currentItem.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="cinema"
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
              title={isFavorite ? 'Na minha lista' : 'Adicionar à minha lista'}
              className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                isFavorite
                  ? 'bg-coral text-white'
                  : 'bg-white/15 hover:bg-white/25 text-white backdrop-blur-sm'
              }`}
            >
              {isFavorite ? <Check className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
            </button>
          </div>

          {/* Navegação discreta do destaque */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              {HERO_BANNER_ITEMS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Destaque ${idx + 1}: ${item.title}`}
                  className={`h-1 rounded-full transition-all cursor-pointer ${
                    idx === currentIndex ? 'w-7 bg-coral' : 'w-3.5 bg-white/30 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>

            <div className="hidden sm:flex items-center gap-1">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Destaque anterior"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Próximo destaque"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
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
