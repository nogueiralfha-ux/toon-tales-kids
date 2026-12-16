import React from 'react';
import { Scene } from '../types';
import { Episode } from '../data/catalog';
import { ToonTalesArtwork } from './ToonTalesArtwork';
import { Play, Pause, ArrowCounterClockwise, FastForward, ArrowsOut } from '@phosphor-icons/react';

interface FloatingMiniPlayerProps {
  currentEpisode: Episode;
  currentScene: Scene;
  currentSceneIndex: number;
  totalScenes: number;
  isPlaying: boolean;
  onPlay: () => void;
  onPause: () => void;
  onExpandPlayer: () => void;
  onNextScene: () => void;
  onPrevScene: () => void;
}

export const FloatingMiniPlayer: React.FC<FloatingMiniPlayerProps> = ({
  currentEpisode,
  currentScene,
  currentSceneIndex,
  totalScenes,
  isPlaying,
  onPlay,
  onPause,
  onExpandPlayer,
  onNextScene,
  onPrevScene,
}) => {
  const progress = Math.min(100, Math.round(((currentSceneIndex + 1) / totalScenes) * 100));

  return (
    <aside
      aria-label="Reprodutor em andamento"
      className="fixed bottom-16 lg:bottom-4 left-3 right-3 sm:left-auto sm:right-6 sm:w-[420px] z-40"
    >
      <div className="bg-surface border border-line rounded-[var(--radius-card)] p-3 shadow-2xl flex items-center justify-between gap-3 select-none">
        <div
          onClick={onExpandPlayer}
          className="flex items-center gap-3 min-w-0 cursor-pointer flex-1 group"
        >
          <div className="relative w-11 h-11 rounded-[8px] overflow-hidden bg-ink shrink-0 border border-line">
            <ToonTalesArtwork
              type="episode"
              name={currentEpisode.characterId || 'david'}
              theme={currentEpisode.cardImageTheme}
              alt={`Capa de ${currentEpisode.title}`}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center gap-2 text-[11px]">
              <span className="font-bold text-amber">
                Cena {currentSceneIndex + 1}/{totalScenes}
              </span>
              <span className="text-muted truncate hidden sm:inline">
                {currentEpisode.title}
              </span>
            </div>

            <p className="text-text font-bold text-xs sm:text-sm font-brand truncate group-hover:text-amber transition-colors">
              {currentScene.title}
            </p>

            <div className="w-full h-1 bg-raised rounded-full overflow-hidden">
              <div
                className="h-full bg-coral rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onPrevScene}
            aria-label="Cena anterior"
            className="w-8 h-8 rounded-[8px] bg-raised hover:bg-ink text-text hidden sm:flex items-center justify-center border border-line cursor-pointer"
          >
            <ArrowCounterClockwise className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={isPlaying ? onPause : onPlay}
            aria-label={isPlaying ? 'Pausar reprodução' : 'Continuar reprodução'}
            className="w-10 h-10 rounded-full bg-coral hover:bg-[#ff6d62] text-white flex items-center justify-center cursor-pointer"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={onNextScene}
            aria-label="Próxima cena"
            className="w-8 h-8 rounded-[8px] bg-raised hover:bg-ink text-text hidden sm:flex items-center justify-center border border-line cursor-pointer"
          >
            <FastForward className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onExpandPlayer}
            aria-label="Abrir player completo"
            className="w-8 h-8 rounded-[8px] bg-raised hover:bg-ink text-amber flex items-center justify-center border border-line cursor-pointer"
          >
            <ArrowsOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
};
