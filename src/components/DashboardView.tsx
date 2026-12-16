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

  // Top 5 mais ouvidos (quebra ritmo com numeros vazados estilo streaming)
  const topFiveEpisodes = ['t2e5', 't1e1', 't2e3', 't3e1', 't4e6']
    .map((id) => ALL_EPISODES.find((ep) => ep.id === id))
    .filter((ep): ep is Episode => Boolean(ep));

  // Seleciona as 3 categorias principais para manter a home limpa sem repeticao excessiva
  const featuredCategories = CATEGORIES_DATA.filter((cat) =>
    ['aventuras', 'jesus', 'milagres'].includes(cat.id)
  )
    .map((cat) => ({
      category: cat,
      episodes: ALL_EPISODES.filter((ep) => ep.category === cat.id),
    }))
    .filter((entry) => entry.episodes.length > 0);

  return (
    <div className="select-none">
      {/* 1. Hero Full-Bleed Edge-to-Edge */}
      <HeroBanner
        onPlayEpisode={onPlayEpisode}
        onOpenDetails={onOpenEpisodeDetails}
        onOpenScript={onOpenScript}
        onOpenQuiz={onOpenQuiz}
        favorites={favorites}
        onToggleFavorite={onToggleFavorite}
      />

      {/* Trilhos sobem suavemente logo após a dobra inferior do Hero Full-Div */}
      <div className="relative z-20 -mt-6 sm:-mt-8 pb-14 space-y-10 sm:space-y-12">
        {/* 2. Continue Ouvindo (widescreen com barra inferior) */}
        {listeningProgress.length > 0 && (
          <ContinueListening
            items={listeningProgress}
            onPlayEpisode={onPlayEpisode}
          />
        )}

        {/* 3. Top 5 em Alta (numeros vazados + poster 2:3) */}
        {topFiveEpisodes.length > 0 && (
          <Rail title="Em Alta no Catálogo — Top 5">
            {topFiveEpisodes.map((ep, idx) => (
              <div key={`top-${ep.id}`} className="flex items-end pl-1">
                <span
                  aria-hidden="true"
                  className="top-rank-number text-[6.5rem] sm:text-[8rem] -mr-4 sm:-mr-5 z-0 pointer-events-none"
                >
                  {idx + 1}
                </span>
                <div className="relative z-10">
                  <PosterCard
                    episode={ep}
                    aspect="2:3"
                    className="w-[132px] sm:w-[152px] md:w-[168px]"
                    isFavorite={favorites.includes(ep.id)}
                    onOpen={onOpenEpisodeDetails}
                    onPlay={onPlayEpisode}
                    onToggleFavorite={onToggleFavorite}
                  />
                </div>
              </div>
            ))}
          </Rail>
        )}

        {/* 4. Temporadas 1 a 4 (cards widescreen 16:9) */}
        {BIBLE_SEASONS.filter((s) => s.id !== 's5').map((season) => (
          <Rail
            key={season.id}
            title={cleanLabel(season.title)}
            subtitle={season.subtitle}
            action={
              <button
                type="button"
                onClick={() => onOpenSeason(season)}
                className="text-xs font-bold text-white/70 hover:text-amber transition-colors cursor-pointer"
              >
                Ver temporada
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

        {/* 5. Destaque Heróis da Fé — Temporada 5 (poster 2:3) */}
        {season5 && (
          <Rail
            title="Heróis da Fé — Temporada 5"
            subtitle={season5.subtitle}
            action={
              <button
                type="button"
                onClick={() => onOpenSeason(season5)}
                className="text-xs font-bold text-amber hover:text-white transition-colors cursor-pointer"
              >
                Ver todos ({season5.totalEpisodes})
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

        {/* 6. Personagens Bíblicos */}
        <Rail
          title="Personagens Bíblicos"
          subtitle="Biografias, versículos e episódios de cada protagonista"
        >
          {CHARACTERS_DATA.slice(0, 12).map((character) => (
            <div key={character.id} className="w-[152px] sm:w-[172px]">
              <CharacterCard
                character={character}
                onOpenCharacter={onOpenCharacter}
              />
            </div>
          ))}
        </Rail>

        {/* 7. Categorias em Destaque */}
        {featuredCategories.map(({ category, episodes }) => (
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
      </div>
    </div>
  );
};
