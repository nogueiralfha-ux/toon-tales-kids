import React from 'react';
import { Episode } from '../../data/catalog';
import { ToonTalesArtwork } from '../ToonTalesArtwork';
import { Play, Heart, LockKey } from '@phosphor-icons/react';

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
      ? 'w-[148px] sm:w-[172px] md:w-[192px]'
      : 'w-[244px] sm:w-[276px] md:w-[300px]');

  return (
    <article
      className={`group relative rounded-[var(--radius-card)] overflow-hidden bg-surface shadow-[0_12px_28px_rgba(0,0,0,0.55)] ring-1 ring-white/[0.06] transition-all duration-200 select-none ${
        isAvailable
          ? 'hover:ring-2 hover:ring-white/80 cursor-pointer'
          : 'opacity-55 cursor-not-allowed'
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

        <div className="absolute inset-0 bg-gradient-to-t from-[#081813] via-[#081813]/25 to-transparent pointer-events-none" />

        <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-[#081813]/80 text-amber text-[10px] font-bold tracking-wider">
          T{episode.seasonNumber}·E{episode.episodeNumber}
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
            className={`absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center transition-opacity cursor-pointer ${
              isFavorite
                ? 'bg-coral text-white opacity-100'
                : 'bg-[#081813]/80 text-white/80 hover:text-white opacity-100 lg:opacity-0 lg:group-hover:opacity-100'
            }`}
          >
            <Heart className="w-3.5 h-3.5" weight={isFavorite ? 'fill' : 'duotone'} />
          </button>
        ) : (
          <span
            aria-label="Episódio em breve"
            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-[#081813]/80 text-muted flex items-center justify-center"
          >
            <LockKey className="w-3.5 h-3.5" weight="duotone" />
          </span>
        )}

        <div className="absolute inset-x-0 bottom-0 p-3 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-white font-brand leading-tight line-clamp-1">
              {episode.title}
            </h3>
            <p className="text-[11px] text-white/70 mt-0.5 line-clamp-1">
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
              className="w-8 h-8 rounded-full bg-[#FAF5EC] hover:bg-coral text-[#081813] hover:text-white flex items-center justify-center shrink-0 lg:opacity-0 lg:group-hover:opacity-100 transition-all cursor-pointer shadow-lg"
            >
              <Play className="w-3.5 h-3.5 ml-0.5" weight="fill" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
