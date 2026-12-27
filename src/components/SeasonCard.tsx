import React from 'react';
import { Season } from '../data/catalog';
import { ToonTalesArtwork } from './ToonTalesArtwork';
import { Play } from '@phosphor-icons/react';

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
      className="group relative rounded-[var(--radius-card)] overflow-hidden shadow-[0_12px_28px_rgba(0,0,0,0.55)] ring-1 ring-white/[0.08] hover:ring-2 hover:ring-white/80 bg-surface cursor-pointer flex flex-col justify-between min-h-[240px] select-none transition-all duration-200"
    >
      <div className="absolute inset-0 z-0 overflow-hidden">
        <ToonTalesArtwork
          type="season"
          theme={season.visualTheme}
          alt={`Capa da ${cleanTitle}`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#081813] via-[#081813]/45 to-[#081813]/15" />
      </div>

      <div className="relative z-10 p-4 flex items-center justify-between gap-2">
        <span className="px-2 py-0.5 rounded bg-[#081813]/80 text-amber text-[11px] font-bold uppercase tracking-wider">
          Temporada {season.seasonNumber}
        </span>

        <span className="text-xs font-semibold text-white/85">
          {season.totalEpisodes} episódios
        </span>
      </div>

      <div className="relative z-10 p-4 pt-12 space-y-1.5">
        <h3 className="text-lg sm:text-xl font-extrabold text-white font-brand leading-tight">
          {cleanTitle}
        </h3>

        <p className="text-xs text-white/75 line-clamp-2 leading-relaxed">
          {season.subtitle || season.description}
        </p>

        <div className="pt-2 flex items-center justify-between">
          <span className="text-xs font-bold text-amber">Explorar temporada</span>
          <span className="w-8 h-8 rounded-full bg-[#FAF5EC] group-hover:bg-coral text-[#081813] group-hover:text-white flex items-center justify-center transition-colors">
            <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
          </span>
        </div>
      </div>
    </article>
  );
};
