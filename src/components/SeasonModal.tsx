import React from 'react';
import { Season, Episode } from '../data/catalog';
import { ToonTalesArtwork } from './ToonTalesArtwork';
import { cleanLabel } from './ui/label';
import { X, Play, LockKey, Clock } from '@phosphor-icons/react';

interface SeasonModalProps {
  season: Season | null;
  onClose: () => void;
  onPlayEpisode: (episode: Episode) => void;
  onOpenEpisodeDetails: (episode: Episode) => void;
}

export const SeasonModal: React.FC<SeasonModalProps> = ({
  season,
  onClose,
  onPlayEpisode,
  onOpenEpisodeDetails,
}) => {
  if (!season) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="season-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
    >
      <div onClick={onClose} className="fixed inset-0 bg-ink/85" />

      <div className="relative z-10 w-full max-w-4xl rounded-[var(--radius-card)] overflow-hidden bg-surface border border-line shadow-2xl max-h-[92vh] flex flex-col">
        <div className="relative aspect-[21/9] sm:aspect-[24/8] w-full overflow-hidden bg-ink flex items-end p-6 sm:p-8 select-none">
          <ToonTalesArtwork
            type="season"
            theme={season.visualTheme}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-transparent z-10" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar temporada"
            className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-ink/85 hover:bg-raised text-text flex items-center justify-center border border-line cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="relative z-20 space-y-1.5 text-text">
            <div className="flex items-center gap-2 text-xs font-bold">
              <span className="px-2.5 py-0.5 rounded bg-amber text-ink">
                Temporada {season.seasonNumber}
              </span>
              <span className="text-muted">{season.totalEpisodes} episódios</span>
            </div>

            <h2
              id="season-modal-title"
              className="text-2xl sm:text-3xl font-extrabold font-brand tracking-tight"
            >
              {cleanLabel(season.title)}
            </h2>

            <p className="text-muted text-xs sm:text-sm max-w-2xl">
              {season.subtitle || season.description}
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-4 overflow-y-auto flex-1 bg-surface">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-text">Episódios desta temporada</h3>
            <span className="text-xs text-muted">
              {season.availableEpisodes} de {season.totalEpisodes} disponíveis
            </span>
          </div>

          <div className="space-y-2.5">
            {season.episodes.map((ep) => {
              const isAvail = ep.isAvailable;

              return (
                <div
                  key={ep.id}
                  className={`rounded-[var(--radius-card)] border border-line p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                    isAvail ? 'bg-raised hover:border-amber/60' : 'bg-ink/50 opacity-60'
                  }`}
                >
                  <div
                    onClick={() => isAvail && onOpenEpisodeDetails(ep)}
                    className={`flex-1 space-y-1 ${isAvail ? 'cursor-pointer' : ''}`}
                  >
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-bold text-amber">EP. {ep.episodeNumber}</span>
                      {ep.durationLabel && (
                        <span className="text-muted flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {ep.durationLabel}
                        </span>
                      )}
                      <span className="text-muted">· {cleanLabel(ep.categoryLabel)}</span>
                    </div>

                    <h4 className="text-base font-bold font-brand text-text">{ep.title}</h4>
                    <p className="text-xs text-muted line-clamp-1">
                      {ep.subtitle || ep.description}
                    </p>
                  </div>

                  <div className="shrink-0 self-end sm:self-center">
                    {isAvail ? (
                      <button
                        type="button"
                        onClick={() => {
                          onPlayEpisode(ep);
                          onClose();
                        }}
                        className="px-4 py-2 rounded-[var(--radius-card)] bg-coral hover:bg-[#ff6d62] text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Ouvir</span>
                      </button>
                    ) : (
                      <span className="px-3 py-1.5 rounded bg-ink text-muted text-xs font-semibold inline-flex items-center gap-1">
                        <LockKey className="w-3.5 h-3.5" />
                        <span>Em breve</span>
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
