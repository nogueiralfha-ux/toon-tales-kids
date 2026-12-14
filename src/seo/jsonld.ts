import { Episode, Season } from '../data/catalog';
import { SITE_NAME, SITE_URL, absoluteUrl } from '../config/site';

export function buildWebsiteJsonLd(): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    inLanguage: 'pt-BR',
    description:
      'Plataforma infantil de histórias bíblicas em áudio cinematográfico, animação, roteiros e atividades para crianças de 6 a 12 anos.',
  };
}

export function buildOrganizationJsonLd(): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    logo: absoluteUrl('/logo-oficial.png'),
    email: 'alssolucoesltda@gmail.com',
  };
}

export function buildSeasonJsonLd(season: Season, canonicalPath: string): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'TVSeason',
    name: season.title,
    seasonNumber: season.seasonNumber,
    numberOfEpisodes: season.totalEpisodes,
    description: season.description,
    url: absoluteUrl(canonicalPath),
    inLanguage: 'pt-BR',
    partOfSeries: {
      '@type': 'TVSeries',
      name: `${SITE_NAME} — A Bíblia em Áudio`,
      url: absoluteUrl('/temporadas'),
    },
  };
}

export function buildEpisodeJsonLd(
  episode: Episode,
  canonicalPath: string,
  ogImage: string
): object {
  const audioUrl = episode.audioUrls?.pt || episode.fullAudioUrl;
  const associatedMedia: object[] = [];

  if (audioUrl) {
    associatedMedia.push({
      '@type': 'AudioObject',
      name: `${episode.title} — Áudio em Português`,
      contentUrl: audioUrl,
      encodingFormat: 'audio/mpeg',
      inLanguage: 'pt-BR',
    });
  }

  if (episode.videoUrl) {
    associatedMedia.push({
      '@type': 'MediaObject',
      name: `${episode.title} — Filme em Vídeo`,
      contentUrl: episode.videoUrl,
      thumbnailUrl: absoluteUrl(ogImage),
      encodingFormat: 'video/mp4',
      inLanguage: 'pt-BR',
    });
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'TVEpisode',
    name: episode.title,
    episodeNumber: episode.episodeNumber,
    description: episode.description,
    url: absoluteUrl(canonicalPath),
    image: absoluteUrl(ogImage),
    inLanguage: 'pt-BR',
    audience: {
      '@type': 'PeopleAudience',
      suggestedMinAge: 6,
      suggestedMaxAge: 12,
    },
    partOfSeason: {
      '@type': 'TVSeason',
      seasonNumber: episode.seasonNumber,
      url: absoluteUrl(`/temporadas/${episode.seasonId}`),
    },
    partOfSeries: {
      '@type': 'TVSeries',
      name: `${SITE_NAME} — A Bíblia em Áudio`,
      url: absoluteUrl('/catalogo'),
    },
    ...(associatedMedia.length > 0 ? { associatedMedia } : {}),
  };
}
