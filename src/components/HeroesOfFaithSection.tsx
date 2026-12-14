import React from 'react';
import { Season, Episode } from '../data/catalog';
import { ToonTalesArtwork } from './ToonTalesArtwork';
import { Button } from './ui/Button';
import { Play, Lock, ChevronRight } from 'lucide-react';

interface HeroesOfFaithSectionProps {
  season5: Season;
  onPlayEpisode: (episode: Episode) => void;
  onOpenDetails: (episode: Episode) => void;
  onOpenSeason: (season: Season) => void;
}

export const HeroesOfFaithSection: React.FC<HeroesOfFaithSectionProps> = ({
  season5,
  onPlayEpisode,
  onOpenDetails,
  onOpenSeason,
}) => {
  return (
    <section className="rounded-[var(--radius-card)] bg-surface border border-line p-6 sm:p-8 space-y-6 select-none">
      <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4 border-b border-line pb-5">
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-amber">
            Temporada 5 · Hebreus 11
          </p>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-text font-brand tracking-tight">
            Heróis da Fé
          </h1>

          <p className="text-sm text-muted max-w-2xl leading-relaxed">
            Histórias de pessoas comuns que confiaram em Deus diante de grandes desafios.
          </p>
        </div>

        <Button variant="secondary" size="sm" onClick={() => onOpenSeason(season5)}>
          <span>Ver temporada completa</span>
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {season5.episodes.map((ep) => {
          const isAvailable = ep.isAvailable;

          return (
            <article
              key={ep.id}
              onClick={() => isAvailable && onOpenDetails(ep)}
              className={`group rounded-[var(--radius-card)] overflow-hidden border border-line bg-raised flex flex-col justify-between transition-transform duration-200 ${
                isAvailable
                  ? 'lg:hover:scale-[1.03] hover:border-amber/60 cursor-pointer'
                  : 'opacity-60 cursor-not-allowed'
              }`}
            >
              <div className="relative w-full aspect-[2/3] overflow-hidden bg-ink">
                <ToonTalesArtwork
                  type="episode"
                  name={ep.characterId || 'enoch'}
                  theme={ep.cardImageTheme}
                  alt={`Capa de ${ep.title} — Heróis da Fé`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/35 to-transparent pointer-events-none" />

                <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-ink/85 text-amber text-[10px] font-bold uppercase tracking-wider border border-white/10">
                  {ep.id === 't5e0' ? 'Abertura' : `T5 · E${ep.episodeNumber}`}
                </span>

                {!isAvailable && (
                  <span className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-ink/85 text-muted flex items-center justify-center">
                    <Lock className="w-3.5 h-3.5" />
                  </span>
                )}

                <div className="absolute inset-x-0 bottom-0 p-3 flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold text-text font-brand leading-tight line-clamp-1">
                      {ep.title}
                    </h2>
                    <p className="text-[11px] text-muted mt-0.5 line-clamp-1">
                      {ep.durationLabel || 'Em breve'}
                    </p>
                  </div>

                  {isAvailable && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onPlayEpisode(ep);
                      }}
                      aria-label={`Ouvir ${ep.title}`}
                      className="w-8 h-8 rounded-full bg-coral text-white flex items-center justify-center shrink-0 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
