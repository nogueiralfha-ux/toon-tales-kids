import React from 'react';
import { Episode, getEpisodeById } from '../data/catalog';
import { ToonTalesArtwork } from './ToonTalesArtwork';
import { Rail } from './ui/Rail';
import { Play } from 'lucide-react';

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
    <Rail
      title="Continue Ouvindo"
      subtitle="Retome de onde parou nas histórias em andamento."
    >
      {items.map((item) => {
        const episode = getEpisodeById(item.episodeId);
        if (!episode) return null;

        return (
          <article
            key={item.episodeId}
            onClick={() => onPlayEpisode(episode)}
            className="group w-[280px] sm:w-[320px] rounded-[var(--radius-card)] bg-surface border border-line hover:border-amber/60 p-3 transition-colors cursor-pointer flex items-center gap-3.5"
          >
            <div className="relative w-20 h-20 rounded-[8px] overflow-hidden bg-ink shrink-0">
              <ToonTalesArtwork
                type="episode"
                name={episode.characterId || 'david'}
                theme={episode.cardImageTheme}
                alt={`Capa de ${episode.title}`}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-ink/40 flex items-center justify-center">
                <span className="w-8 h-8 rounded-full bg-coral text-white flex items-center justify-center">
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                </span>
              </div>
            </div>

            <div className="flex-1 min-w-0 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-amber">
                <span>T{episode.seasonNumber} · E{episode.episodeNumber}</span>
                <span className="text-muted font-normal">{item.timeRemainingLabel}</span>
              </div>

              <h3 className="text-sm font-bold text-text font-brand leading-snug line-clamp-1 group-hover:text-amber transition-colors">
                {episode.title}
              </h3>

              <div className="space-y-1 pt-0.5">
                <div className="w-full h-1.5 rounded-full bg-raised overflow-hidden">
                  <div
                    className="h-full rounded-full bg-coral transition-all duration-300"
                    style={{ width: `${item.progressPercent}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-muted">
                  <span>{item.progressPercent}% concluído</span>
                  <span className="text-text font-semibold">Retomar</span>
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </Rail>
  );
};
