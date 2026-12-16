import React from 'react';
import { BiblicalCharacter } from '../data/charactersData';
import { ToonTalesArtwork } from './ToonTalesArtwork';

interface CharacterCardProps {
  character: BiblicalCharacter;
  onOpenCharacter: (character: BiblicalCharacter) => void;
}

export const CharacterCard: React.FC<CharacterCardProps> = ({
  character,
  onOpenCharacter,
}) => {
  return (
    <article
      onClick={() => onOpenCharacter(character)}
      className="group relative rounded-[var(--radius-card)] overflow-hidden bg-surface shadow-[0_12px_28px_rgba(0,0,0,0.55)] ring-1 ring-white/[0.06] hover:ring-2 hover:ring-white/80 cursor-pointer select-none transition-all duration-200"
    >
      <div className="relative w-full aspect-[3/4] overflow-hidden bg-ink">
        <ToonTalesArtwork
          type="character"
          name={character.svgType}
          alt={`${character.name} — ${character.title}`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#081813] via-[#081813]/25 to-transparent pointer-events-none" />

        <div className="absolute inset-x-0 bottom-0 p-3 space-y-0.5">
          <h3 className="text-sm sm:text-base font-extrabold text-white font-brand leading-tight group-hover:text-amber transition-colors line-clamp-1">
            {character.name}
          </h3>
          <p className="text-[11px] font-semibold text-white/70 line-clamp-1">
            {character.title}
          </p>
        </div>
      </div>
    </article>
  );
};
