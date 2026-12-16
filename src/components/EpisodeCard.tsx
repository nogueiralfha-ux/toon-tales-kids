import React from 'react';
import { Episode } from '../data/catalog';
import { ToonTalesArtwork } from './ToonTalesArtwork';
import { cleanLabel } from './ui/label';
import { Play, Heart, LockKey } from '@phosphor-icons/react';

interface EpisodeCardProps {
  episode: Episode;
  isFavorite: boolean;
  onPlay: (episode: Episode) => void;
  onOpenDetails: (episode: Episode) => void;
  onToggleFavorite: (episodeId: string) => void;
  aspect?: '3:4' | '16:9' | '2:3';
}

export const EpisodeCard: React.FC<EpisodeCardProps> = ({
  episode,
  isFavorite,
  onPlay,
  onOpenDetails,
  onToggleFavorite,
  aspect = '3:4',
}) => {
  const isAvailable = episode.isAvailable;
  const aspectClass =
    aspect === '16:9' ? 'aspect-video' : aspect === '2:3' ? 'aspect-[2/3]' : 'aspect-[3/4]';

  return (
    <article
      className={`group relative rounded-[var(--radius-card)] overflow-hidden border border-line bg-surface transition-transform duration-200 select-none ${
        isAvailable
          ? 'lg:hover:scale-[1.03] hover:border-amber/60 cursor-pointer'
          : 'opacity-60 cursor-not-allowed'
      }`}
    >
      <div
        onClick={() => isAvailable && onOpenDetails(episode)}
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
            aria-label={isFavorite ? `Remover ${episode.title} dos favoritos` : `Adicionar ${episode.title} aos favoritos`}
            className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              isFavorite ? 'bg-coral text-white' : 'bg-ink/80 text-text/80 hover:text-white'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        ) : (
          <span className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-ink/85 text-muted flex items-center justify-center">
            <LockKey className="w-3.5 h-3.5" />
          </span>
        )}
      </div>

      <div
        onClick={() => isAvailable && onOpenDetails(episode)}
        className="p-3.5 flex items-end justify-between gap-2"
      >
        <div className="min-w-0 space-y-1">
          <p className="text-[11px] font-semibold text-muted truncate">
            {cleanLabel(episode.categoryLabel)}
          </p>
          <h3 className="text-sm sm:text-base font-bold text-text font-brand leading-tight line-clamp-1 group-hover:text-amber transition-colors">
            {episode.title}
          </h3>
          <p className="text-xs text-muted line-clamp-1">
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
            aria-label={`Ouvir ${episode.title}`}
            className="w-9 h-9 rounded-full bg-coral hover:bg-[#ff6d62] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current ml-0.5" />
          </button>
        )}
      </div>
    </article>
  );
};
