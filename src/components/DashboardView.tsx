import React from 'react';
import { BIBLE_SEASONS, ALL_EPISODES, Season, Episode } from '../data/catalog';
import { CHARACTERS_DATA, BiblicalCharacter } from '../data/charactersData';
import { CATEGORIES_DATA } from '../data/categoriesData';
import { HeroBanner } from './HeroBanner';
import { ContinueListening, ListeningProgressItem } from './ContinueListening';
import { CharacterCard } from './CharacterCard';
import { Rail } from './ui/Rail';
import { PosterCard } from './ui/PosterCard';
import { cleanLabel } from './ui/label';

interface DashboardViewProps {
  onPlayEpisode: (episode: Episode) => void;
  onOpenEpisodeDetails: (episode: Episode) => void;
  onOpenScript: (episode: Episode) => void;
  onOpenQuiz: (episode: Episode) => void;
  onOpenSeason: (season: Season) => void;
  onOpenCharacter: (character: BiblicalCharacter) => void;
  favorites: string[];
  onToggleFavorite: (episodeId: string) => void;
  listeningProgress: ListeningProgressItem[];
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onPlayEpisode,
  onOpenEpisodeDetails,
  onOpenScript,
  onOpenQuiz,
  onOpenSeason,
  onOpenCharacter,
  favorites,
  onToggleFavorite,
  listeningProgress,
}) => {
  const season5 = BIBLE_SEASONS.find((s) => s.id === 's5') || BIBLE_SEASONS[4];

  const categoryRails = CATEGORIES_DATA.filter((cat) => cat.id !== 'all')
    .map((cat) => ({
      category: cat,
      episodes: ALL_EPISODES.filter((ep) => ep.category === cat.id),
    }))
    .filter((entry) => entry.episodes.length > 0);

  const recommendedStories = ALL_EPISODES.filter((ep) =>
    ['t2e4', 't5e3', 't5e5', 't3e7', 't4e5'].includes(ep.id)
  );

  return (
    <div className="space-y-10 sm:space-y-12 select-none">
      {/* 1. Hero em destaque */}
      <HeroBanner
        onPlayEpisode={onPlayEpisode}
        onOpenDetails={onOpenEpisodeDetails}
        onOpenScript={onOpenScript}
        onOpenQuiz={onOpenQuiz}
        favorites={favorites}
        onToggleFavorite={onToggleFavorite}
      />

      {/* 2. Continue ouvindo */}
      {listeningProgress.length > 0 && (
        <ContinueListening
          items={listeningProgress}
          onPlayEpisode={onPlayEpisode}
        />
      )}

      {/* 3. Trilhos por Temporada (1 a 4 em 16:9 e Temporada 5 Heróis da Fé em 2:3) */}
      {BIBLE_SEASONS.filter((s) => s.id !== 's5').map((season) => (
        <Rail
          key={season.id}
          title={cleanLabel(season.title)}
          subtitle={season.subtitle}
          action={
            <button
              type="button"
              onClick={() => onOpenSeason(season)}
              className="text-xs font-bold text-amber hover:text-text transition-colors cursor-pointer"
            >
              Ver temporada ({season.totalEpisodes})
            </button>
          }
        >
          {season.episodes.map((ep) => (
            <PosterCard
              key={ep.id}
              episode={ep}
              aspect="16:9"
              isFavorite={favorites.includes(ep.id)}
              onOpen={onOpenEpisodeDetails}
              onPlay={onPlayEpisode}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </Rail>
      ))}

      {/* 4. Destaque Temporada 5: Heróis da Fé (cards verticais 2:3) */}
      {season5 && (
        <Rail
          title="Heróis da Fé — Temporada 5"
          subtitle={season5.subtitle}
          action={
            <button
              type="button"
              onClick={() => onOpenSeason(season5)}
              className="text-xs font-bold text-amber hover:text-text transition-colors cursor-pointer"
            >
              Ver temporada ({season5.totalEpisodes})
            </button>
          }
        >
          {season5.episodes.map((ep) => (
            <PosterCard
              key={ep.id}
              episode={ep}
              aspect="2:3"
              isFavorite={favorites.includes(ep.id)}
              onOpen={onOpenEpisodeDetails}
              onPlay={onPlayEpisode}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </Rail>
      )}

      {/* 5. Trilhos por Categoria */}
      {categoryRails.map(({ category, episodes }) => (
        <Rail
          key={category.id}
          title={cleanLabel(category.name)}
          subtitle={category.description}
        >
          {episodes.map((ep) => (
            <PosterCard
              key={`${category.id}-${ep.id}`}
              episode={ep}
              aspect="16:9"
              isFavorite={favorites.includes(ep.id)}
              onOpen={onOpenEpisodeDetails}
              onPlay={onPlayEpisode}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </Rail>
      ))}

      {/* 6. Personagens */}
      <Rail
        title="Personagens Bíblicos"
        subtitle="Biografias ilustradas e histórias ligadas a cada personagem."
      >
        {CHARACTERS_DATA.slice(0, 10).map((character) => (
          <div key={character.id} className="w-[168px] sm:w-[190px]">
            <CharacterCard
              character={character}
              onOpenCharacter={onOpenCharacter}
            />
          </div>
        ))}
      </Rail>

      {/* 7. Recomendados */}
      {recommendedStories.length > 0 && (
        <Rail
          title="Porque você acompanhou Davi e Golias"
          subtitle="Histórias selecionadas com temas de coragem e perseverança."
        >
          {recommendedStories.map((ep) => (
            <PosterCard
              key={`rec-${ep.id}`}
              episode={ep}
              aspect="16:9"
              isFavorite={favorites.includes(ep.id)}
              onOpen={onOpenEpisodeDetails}
              onPlay={onPlayEpisode}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </Rail>
      )}
    </div>
  );
};
