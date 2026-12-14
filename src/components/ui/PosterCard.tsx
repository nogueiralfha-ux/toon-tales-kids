import React from 'react';
import { Episode } from '../../data/catalog';
import { ToonTalesArtwork } from '../ToonTalesArtwork';
import { Play, Heart, Lock } from 'lucide-react';

interface PosterCardProps {
  episode: Episode;
  aspect?: '16:9' | '2:3';
  isFavorite: boolean;
  onOpen: (episode: Episode) => void;
  onPlay: (episode: Episode) => void;
  onToggleFavorite: (episodeId: string) => void;
  className?: string;
}

export const PosterCard: React.FC<PosterCardProps> = ({
  episode,
  aspect = '16:9',
  isFavorite,
  onOpen,
  onPlay,
  onToggleFavorite,
  className = '',
}) => {
  const isAvailable = episode.isAvailable;
  const aspectClass = aspect === '2:3' ? 'aspect-[2/3]' : 'aspect-video';
  const widthClass =
    className ||
    (aspect === '2:3'
      ? 'w-[152px] sm:w-[176px] md:w-[196px]'
      : 'w-[248px] sm:w-[276px] md:w-[296px]');

  return (
    <article
      className={`group relative rounded-[var(--radius-card)] overflow-hidden bg-surface border border-line transition-transform duration-200 ease-out select-none ${
        isAvailable
          ? 'lg:hover:scale-[1.04] hover:border-amber/60 cursor-pointer'
          : 'opacity-60 cursor-not-allowed'
      } ${widthClass}`}
    >
      <div
        onClick={() => isAvailable && onOpen(episode)}
        className={`relative w-full overflow-hidden bg-ink ${aspectClass}`}
      >
        <ToonTalesArtwork
          type="episode"
          name={episode.characterId || episode.cardImageTheme}
          theme={episode.cardImageTheme}
          alt={`Capa de ${episode.title} — Temporada ${episode.seasonNumber}, Episódio ${episode.episodeNumber}`}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/35 to-transparent pointer-events-none" />

        {/* Unico selo no card */}
        <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-ink/85 text-amber text-[11px] font-bold tracking-wide border border-white/10">
          T{episode.seasonNumber} · E{episode.episodeNumber}
        </span>

        {isAvailable ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(episode.id);
            }}
            aria-label={
              isFavorite
                ? `Remover ${episode.title} da minha lista`
                : `Adicionar ${episode.title} à minha lista`
            }
            className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              isFavorite
                ? 'bg-coral text-white'
                : 'bg-ink/80 text-text/80 hover:text-white hover:bg-ink'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        ) : (
          <span
            aria-label="Episódio em breve"
            className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-ink/85 text-muted flex items-center justify-center"
          >
            <Lock className="w-3.5 h-3.5" />
          </span>
        )}

        {/* Faixa inferior visivel no mobile e revelada com acao no desktop */}
        <div className="absolute inset-x-0 bottom-0 p-3 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-text font-brand leading-tight line-clamp-1">
              {episode.title}
            </h3>
            <p className="text-[11px] text-muted mt-0.5 line-clamp-1">
              {episode.durationLabel || episode.biblicalRef}
            </p>
          </div>

          {isAvailable && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onPlay(episode);
              }}
              aria-label={`Assistir ou ouvir ${episode.title}`}
              className="w-8 h-8 rounded-full bg-coral hover:bg-[#ff6d62] text-white flex items-center justify-center shrink-0 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
