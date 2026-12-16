import React from 'react';
import { ALL_EPISODES, Episode } from '../data/catalog';
import { PosterCard } from './ui/PosterCard';
import { Button } from './ui/Button';
import { Heart, Compass } from '@phosphor-icons/react';

interface FavoritesViewProps {
  favorites: string[];
  onPlayEpisode: (episode: Episode) => void;
  onOpenDetails: (episode: Episode) => void;
  onToggleFavorite: (episodeId: string) => void;
  onExploreCatalog: () => void;
}

export const FavoritesView: React.FC<FavoritesViewProps> = ({
  favorites,
  onPlayEpisode,
  onOpenDetails,
  onToggleFavorite,
  onExploreCatalog,
}) => {
  const favoriteEpisodes = ALL_EPISODES.filter((ep) => favorites.includes(ep.id));

  return (
    <div className="space-y-8 select-none">
      <div className="bg-surface border border-line rounded-[var(--radius-card)] p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-wider text-amber">
            Minha Coleção
          </p>
          <h1 className="text-2xl sm:text-4xl font-extrabold font-brand text-text tracking-tight">
            Minhas Histórias Favoritas
          </h1>
          <p className="text-sm text-muted max-w-xl">
            Episódios salvos para ouvir ou assistir novamente quando quiser.
          </p>
        </div>

        <span className="px-4 py-2 rounded-[var(--radius-card)] bg-raised border border-line text-text font-bold text-xs shrink-0">
          {favoriteEpisodes.length} {favoriteEpisodes.length === 1 ? 'história' : 'histórias'}
        </span>
      </div>

      {favoriteEpisodes.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5">
          {favoriteEpisodes.map((ep) => (
            <PosterCard
              key={ep.id}
              episode={ep}
              aspect="2:3"
              className="w-full"
              isFavorite={true}
              onOpen={onOpenDetails}
              onPlay={onPlayEpisode}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      ) : (
        <div className="bg-surface border border-line rounded-[var(--radius-card)] p-10 sm:p-12 text-center space-y-4 max-w-lg mx-auto">
          <div className="w-16 h-16 mx-auto rounded-full bg-raised text-coral flex items-center justify-center border border-line">
            <Heart className="w-7 h-7" />
          </div>

          <div className="space-y-1.5">
            <h2 className="text-xl font-bold text-text font-brand">
              Nenhuma história salva ainda
            </h2>
            <p className="text-sm text-muted">
              Explore o catálogo e toque no ícone de coração para guardar seus episódios preferidos.
            </p>
          </div>

          <div className="pt-2">
            <Button variant="primary" size="md" onClick={onExploreCatalog}>
              <Compass className="w-4 h-4" />
              <span>Explorar catálogo</span>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
