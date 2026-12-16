import React from 'react';
import { Episode, getEpisodeById } from '../data/catalog';
import { ToonTalesArtwork } from './ToonTalesArtwork';
import { Rail } from './ui/Rail';
import { Play } from '@phosphor-icons/react';

export interface ListeningProgressItem {
  episodeId: string;
  progressPercent: number;
  timeRemainingLabel: string;
  lastPlayedAt: string;
}

interface ContinueListeningProps {
  items: ListeningProgressItem[];
  onPlayEpisode: (episode: Episode) => void;
}

export const ContinueListening: React.FC<ContinueListeningProps> = ({
  items,
  onPlayEpisode,
}) => {
  if (!items || items.length === 0) return null;

  return (
    <Rail title="Continue Ouvindo">
      {items.map((item) => {
        const episode = getEpisodeById(item.episodeId);
        if (!episode) return null;

        return (
          <article
            key={item.episodeId}
            onClick={() => onPlayEpisode(episode)}
            className="group w-[244px] sm:w-[276px] md:w-[300px] cursor-pointer select-none space-y-2"
          >
            <div className="relative aspect-video w-full rounded-[var(--radius-card)] overflow-hidden bg-surface shadow-[0_12px_28px_rgba(0,0,0,0.55)] ring-1 ring-white/[0.06] group-hover:ring-2 group-hover:ring-white/80 transition-all">
              <ToonTalesArtwork
                type="episode"
                name={episode.characterId || 'david'}
                theme={episode.cardImageTheme}
                alt={`Capa de ${episode.title}`}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-[#081813]/30 group-hover:bg-[#081813]/15 transition-colors flex items-center justify-center">
                <span className="w-11 h-11 rounded-full bg-[#081813]/80 group-hover:bg-coral text-white flex items-center justify-center ring-1 ring-white/40 transition-colors">
                  <Play className="w-4 h-4 ml-0.5" weight="fill" />
                </span>
              </div>

              {/* Barra de progresso colada na borda inferior da arte */}
              <div className="absolute inset-x-0 bottom-0 h-1 bg-white/25">
                <div
                  className="h-full bg-coral transition-all duration-300"
                  style={{ width: `${item.progressPercent}%` }}
                />
              </div>
            </div>

            <div className="flex items-baseline justify-between gap-2 px-0.5">
              <h3 className="text-sm font-bold text-white font-brand truncate group-hover:text-amber transition-colors">
                {episode.title}
              </h3>
              <span className="text-[11px] text-muted shrink-0">
                {item.timeRemainingLabel}
              </span>
            </div>
          </article>
        );
      })}
    </Rail>
  );
};
