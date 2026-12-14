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
      className="group rounded-[var(--radius-card)] overflow-hidden bg-surface border border-line hover:border-amber/60 p-3 cursor-pointer flex flex-col gap-3 select-none transition-transform duration-200 lg:hover:scale-[1.03]"
    >
      <div className="relative w-full aspect-square rounded-[8px] overflow-hidden bg-ink">
        <ToonTalesArtwork
          type="character"
          name={character.svgType}
          alt={`${character.name} — ${character.title}`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent pointer-events-none" />
      </div>

      <div className="space-y-1">
        <h3 className="text-sm sm:text-base font-extrabold text-text font-brand leading-tight group-hover:text-amber transition-colors line-clamp-1">
          {character.name}
        </h3>
        <p className="text-xs font-semibold text-coral line-clamp-1">
          {character.title}
        </p>
        <p className="text-xs text-muted line-clamp-2 leading-relaxed">
          {character.shortBio}
        </p>
      </div>
    </article>
  );
};
