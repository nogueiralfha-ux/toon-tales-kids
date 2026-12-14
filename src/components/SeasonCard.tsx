import React from 'react';
import { Season } from '../data/catalog';
import { ToonTalesArtwork } from './ToonTalesArtwork';
import { Play } from 'lucide-react';

interface SeasonCardProps {
  season: Season;
  onSelectSeason: (season: Season) => void;
}

export const SeasonCard: React.FC<SeasonCardProps> = ({
  season,
  onSelectSeason,
}) => {
  const cleanTitle = season.title.replace(`TEMPORADA ${season.seasonNumber} — `, '');

  return (
    <article
      onClick={() => onSelectSeason(season)}
      className="group relative rounded-[var(--radius-card)] overflow-hidden border border-line hover:border-amber/60 bg-surface cursor-pointer flex flex-col justify-between min-h-[240px] select-none transition-transform duration-200 lg:hover:scale-[1.02]"
    >
      <div className="absolute inset-0 z-0 overflow-hidden">
        <ToonTalesArtwork
          type="season"
          theme={season.visualTheme}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/65 to-ink/25" />
      </div>

      <div className="relative z-10 p-4 flex items-center justify-between gap-2">
        <span className="px-2.5 py-0.5 rounded bg-ink/85 text-amber text-[11px] font-bold uppercase tracking-wider border border-white/10">
          Temporada {season.seasonNumber}
        </span>

        <span className="text-xs font-semibold text-text/90">
          {season.totalEpisodes} episódios
        </span>
      </div>

      <div className="relative z-10 p-4 pt-12 space-y-2">
        <h3 className="text-lg sm:text-xl font-extrabold text-text font-brand leading-tight">
          {cleanTitle}
        </h3>

        <p className="text-xs text-muted line-clamp-2 leading-relaxed">
          {season.subtitle || season.description}
        </p>

        <div className="pt-2 flex items-center justify-between">
          <span className="text-xs font-bold text-amber">Explorar temporada</span>
          <span className="w-8 h-8 rounded-full bg-coral text-white flex items-center justify-center">
            <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
          </span>
        </div>
      </div>
    </article>
  );
};
