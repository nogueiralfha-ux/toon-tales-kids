import React from 'react';
import { Episode, getSeasonById } from '../data/catalog';
import { ToonTalesArtwork } from './ToonTalesArtwork';
import { Button } from './ui/Button';
import { cleanLabel } from './ui/label';
import { X, Play, Heart, Star, Clock, Check, Plus, FilmStrip } from '@phosphor-icons/react';
import { StorybookOpenIcon, ParentalShieldEmblem, ColoringPaletteEmblem } from './icons/BrandIcons';
import { useLanguage } from '../contexts/LanguageContext';

interface EpisodeModalProps {
  episode: Episode | null;
  onClose: () => void;
  onPlayEpisode: (episode: Episode) => void;
  onOpenScript: (episode: Episode) => void;
  onOpenQuiz: (episode: Episode) => void;
  favorites: string[];
  onToggleFavorite: (episodeId: string) => void;
  onSelectEpisode?: (episode: Episode) => void;
}

export const EpisodeModal: React.FC<EpisodeModalProps> = ({
  episode,
  onClose,
  onPlayEpisode,
  onOpenScript,
  onOpenQuiz,
  favorites,
  onToggleFavorite,
  onSelectEpisode,
}) => {
  const { language } = useLanguage();
  if (!episode) return null;

  const isFavorite = favorites.includes(episode.id);
  const season = getSeasonById(episode.seasonId);

  const displayTitle =
    language === 'en' && episode.titleEn
      ? episode.titleEn
      : language === 'es' && episode.titleEs
      ? episode.titleEs
      : episode.title;
  const displayDesc =
    language === 'en' && episode.descriptionEn
      ? episode.descriptionEn
      : language === 'es' && episode.descriptionEs
      ? episode.descriptionEs
      : episode.description;
  const displayMoralLesson =
    language === 'en' && episode.moralLessonEn
      ? episode.moralLessonEn
      : language === 'es' && episode.moralLessonEs
      ? episode.moralLessonEs
      : episode.moralLesson;

  const activeIllustratedBook = episode.illustratedBookUrls?.[language] || episode.illustratedBookUrl;
  const activeColoringBook = episode.coloringBookUrls?.[language] || episode.coloringBookUrl;
  const siblingEpisodes = season ? season.episodes.filter((ep) => ep.id !== episode.id && ep.isAvailable).slice(0, 4) : [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="episode-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
    >
      <div onClick={onClose} className="fixed inset-0 bg-ink/85" />

      <div className="relative z-10 w-full max-w-3xl rounded-[var(--radius-card)] overflow-hidden bg-surface border border-line shadow-2xl max-h-[92vh] flex flex-col">
        {/* Topo estilo página de título */}
        <div className="relative aspect-[16/9] sm:aspect-[21/9] w-full overflow-hidden bg-ink flex items-end p-6 sm:p-8 select-none">
          <ToonTalesArtwork
            type="episode"
            name={episode.characterId || episode.cardImageTheme}
            theme={episode.cardImageTheme}
            alt={`Capa de ${displayTitle}`}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-transparent z-10" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes"
            className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-ink/85 hover:bg-raised text-text flex items-center justify-center border border-line cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="relative z-20 space-y-2 text-text">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="px-2.5 py-0.5 rounded bg-coral text-white">
                {language === 'en' ? 'Season' : 'Temporada'} {episode.seasonNumber} · E{episode.episodeNumber}
              </span>
              {episode.durationLabel && (
                <span className="text-amber flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {episode.durationLabel}
                </span>
              )}
              <span className="text-muted">· {episode.biblicalRef}</span>
            </div>

            <h2
              id="episode-modal-title"
              className="text-2xl sm:text-3xl md:text-4xl font-extrabold font-brand tracking-tight"
            >
              {displayTitle}
            </h2>
          </div>
        </div>

        {/* Barra de ações */}
        <div className="px-6 sm:px-8 py-4 bg-raised border-y border-line flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="cinema"
              size="md"
              onClick={() => {
                onPlayEpisode(episode);
                onClose();
              }}
            >
              {episode.videoUrl ? <FilmStrip className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
              <span>
                {episode.videoUrl
                  ? language === 'en'
                    ? 'Watch Movie'
                    : language === 'es'
                    ? 'Ver Película'
                    : 'Assistir Filme'
                  : language === 'en'
                  ? 'Listen Now'
                  : language === 'es'
                  ? 'Escuchar Ahora'
                  : 'Ouvir Agora'}
              </span>
            </Button>

            <Button variant="secondary" size="md" onClick={() => onToggleFavorite(episode.id)}>
              {isFavorite ? <Check className="w-4 h-4 text-coral" /> : <Plus className="w-4 h-4" />}
              <span>
                {isFavorite
                  ? language === 'en'
                    ? 'Saved'
                    : language === 'es'
                    ? 'Guardado'
                    : 'Na Lista'
                  : language === 'en'
                  ? 'My List'
                  : language === 'es'
                  ? 'Mi Lista'
                  : 'Minha Lista'}
              </span>
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                onOpenScript(episode);
                onClose();
              }}
              className="border border-line text-text"
            >
              <StorybookOpenIcon className="w-4 h-4 text-amber" />
              <span>{language === 'en' ? 'Script' : language === 'es' ? 'Guion' : 'Roteiro'}</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                onOpenQuiz(episode);
                onClose();
              }}
              className="border border-line text-text"
            >
              <Star className="w-4 h-4 text-amber fill-current" />
              <span>Quiz</span>
            </Button>

            {activeIllustratedBook && (
              <a
                href={activeIllustratedBook}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-[var(--radius-card)] bg-surface hover:bg-ink text-text font-semibold text-xs border border-line inline-flex items-center gap-1.5"
              >
                <StorybookOpenIcon className="w-3.5 h-3.5 text-amber" />
                <span>{language === 'en' ? 'Book' : language === 'es' ? 'Libro' : 'Livro PDF'}</span>
              </a>
            )}

            {activeColoringBook && (
              <a
                href={activeColoringBook}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-[var(--radius-card)] bg-surface hover:bg-ink text-text font-semibold text-xs border border-line inline-flex items-center gap-1.5"
              >
                <ColoringPaletteEmblem className="w-3.5 h-3.5 text-coral" />
                <span>{language === 'en' ? 'Coloring' : language === 'es' ? 'Colorear' : 'Colorir'}</span>
              </a>
            )}
          </div>
        </div>

        {/* Corpo */}
        <div className="p-6 sm:p-8 space-y-6 overflow-y-auto flex-1">
          <div className="space-y-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-muted">
              {language === 'en' ? 'Synopsis' : language === 'es' ? 'Sinopsis' : 'Sinopse'}
            </h3>
            <p className="text-sm text-text leading-relaxed">{displayDesc}</p>
          </div>

          <div className="bg-raised border border-line rounded-[var(--radius-card)] p-4 flex items-start gap-3">
            <ParentalShieldEmblem className="w-5 h-5 text-amber shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h3 className="text-xs font-bold text-amber uppercase tracking-wider">
                {language === 'en'
                  ? 'Moral Lesson'
                  : language === 'es'
                  ? 'Lección que Transforma'
                  : 'Lição da História'}
              </h3>
              <p className="text-sm text-text leading-relaxed">{displayMoralLesson}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded bg-raised text-amber text-xs font-semibold border border-line">
              {cleanLabel(episode.categoryLabel)}
            </span>
            {episode.tags.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 rounded bg-ink text-muted text-xs border border-line"
              >
                {tag}
              </span>
            ))}
          </div>

          {siblingEpisodes.length > 0 && (
            <div className="space-y-3 pt-2 border-t border-line">
              <h3 className="text-sm font-bold text-text">
                Mais da Temporada {episode.seasonNumber}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {siblingEpisodes.map((sib) => (
                  <button
                    key={sib.id}
                    type="button"
                    onClick={() => {
                      if (onSelectEpisode) {
                        onSelectEpisode(sib);
                      } else {
                        onPlayEpisode(sib);
                        onClose();
                      }
                    }}
                    className="text-left p-3 rounded-[var(--radius-card)] bg-raised hover:bg-ink border border-line flex items-center justify-between gap-3 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-amber">
                        Episódio {sib.episodeNumber}
                      </p>
                      <p className="text-sm font-bold text-text truncate">{sib.title}</p>
                    </div>
                    <Play className="w-4 h-4 text-coral shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
