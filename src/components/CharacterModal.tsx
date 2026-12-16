import React from 'react';
import { BiblicalCharacter } from '../data/charactersData';
import { Episode, getEpisodeById } from '../data/catalog';
import { ToonTalesArtwork } from './ToonTalesArtwork';
import { X, Play, Heart, Quotes } from '@phosphor-icons/react';
import { StorybookOpenIcon } from './icons/BrandIcons';

interface CharacterModalProps {
  character: BiblicalCharacter | null;
  onClose: () => void;
  onPlayEpisode: (episode: Episode) => void;
  favorites: string[];
  onToggleFavorite: (episodeId: string) => void;
}

export const CharacterModal: React.FC<CharacterModalProps> = ({
  character,
  onClose,
  onPlayEpisode,
  favorites,
  onToggleFavorite,
}) => {
  if (!character) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="character-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
    >
      <div onClick={onClose} className="fixed inset-0 bg-ink/85" />

      <div className="relative z-10 w-full max-w-3xl rounded-[var(--radius-card)] overflow-hidden bg-surface border border-line shadow-2xl max-h-[90vh] flex flex-col">
        <div className="relative p-6 sm:p-8 bg-raised border-b border-line flex flex-col sm:flex-row items-center gap-6">
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar personagem"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-ink hover:bg-surface text-text flex items-center justify-center border border-line cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-[var(--radius-card)] overflow-hidden bg-ink border border-line shrink-0">
            <ToonTalesArtwork
              type="character"
              name={character.svgType}
              alt={`${character.name} — ${character.title}`}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-2 text-center sm:text-left flex-1">
            <p className="text-xs font-bold uppercase tracking-wider text-amber">
              Personagem Bíblico
            </p>
            <h2
              id="character-modal-title"
              className="text-2xl sm:text-3xl font-extrabold text-text font-brand tracking-tight"
            >
              {character.name}
            </h2>
            <p className="text-coral font-bold text-sm">{character.title}</p>

            <div className="flex flex-wrap gap-1.5 justify-center sm:justify-start pt-1">
              {character.personality.map((trait) => (
                <span
                  key={trait}
                  className="px-2.5 py-0.5 rounded bg-ink text-xs font-semibold text-muted border border-line"
                >
                  {trait}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6 overflow-y-auto flex-1">
          <div className="bg-raised border border-line rounded-[var(--radius-card)] p-4 flex items-start gap-3">
            <Quotes className="w-5 h-5 text-amber shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-text text-sm italic leading-relaxed">
                "{character.keyVerse}"
              </p>
              <p className="text-xs font-bold text-amber">{character.verseRef}</p>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-base font-bold text-text flex items-center gap-2">
              <StorybookOpenIcon className="w-4 h-4 text-coral" />
              <span>Quem foi {character.name}</span>
            </h3>
            <p className="text-sm text-muted leading-relaxed">{character.fullBio}</p>
          </div>

          <div className="space-y-3 pt-2 border-t border-line">
            <h3 className="text-base font-bold text-text">
              Histórias com {character.name}
            </h3>

            <div className="space-y-2">
              {character.relatedEpisodes.map((epId) => {
                const ep = getEpisodeById(epId);
                if (!ep) return null;
                const isFav = favorites.includes(ep.id);

                return (
                  <div
                    key={ep.id}
                    className="rounded-[var(--radius-card)] border border-line p-3.5 bg-raised flex items-center justify-between gap-4"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-[11px] font-bold text-amber">
                        T{ep.seasonNumber} · E{ep.episodeNumber}
                        {ep.durationLabel ? ` · ${ep.durationLabel}` : ''}
                      </p>
                      <h4 className="font-bold text-text text-sm font-brand truncate">
                        {ep.title}
                      </h4>
                      <p className="text-xs text-muted line-clamp-1">
                        {ep.subtitle || ep.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(ep.id)}
                        aria-label={isFav ? `Remover ${ep.title} da lista` : `Adicionar ${ep.title} à lista`}
                        className={`p-2 rounded-[8px] border border-line cursor-pointer ${
                          isFav ? 'bg-coral text-white border-coral' : 'bg-ink text-muted hover:text-text'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onPlayEpisode(ep);
                          onClose();
                        }}
                        className="px-3.5 py-2 rounded-[8px] bg-coral hover:bg-[#ff6d62] text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Ouvir</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
