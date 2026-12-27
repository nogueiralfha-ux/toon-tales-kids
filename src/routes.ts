import { ALL_EPISODES, BIBLE_SEASONS, Episode, Season, getEpisodeById, getSeasonById } from './data/catalog';
import { NavTab } from './components/Navbar';
import {
  buildEpisodeJsonLd,
  buildOrganizationJsonLd,
  buildSeasonJsonLd,
  buildWebsiteJsonLd,
} from './seo/jsonld';

export interface RouteMeta {
  path: string;
  view: NavTab;
  title: string;
  description: string;
  canonicalPath: string;
  ogImage: string;
  ogType?: 'website' | 'video.episode';
  robots: 'index' | 'noindex';
  jsonLd: () => object[];
  episodeId?: string;
  seasonId?: string;
}

const CHAR_SLUG_MAP: Record<string, string> = {
  david: 'david',
  davi: 'david',
  jesus: 'jesus',
  moses: 'moses',
  moises: 'moses',
  noah: 'noah',
  noe: 'noah',
  paul: 'paul',
  paulo: 'paul',
  abraham: 'abraham',
  abraao: 'abraham',
  joseph: 'jacob',
  jose: 'jacob',
  jacob: 'jacob',
  joshua: 'joshua',
  josue: 'joshua',
  daniel: 'daniel',
  peter: 'peter',
  pedro: 'peter',
  enoch: 'enoch',
  enoque: 'enoch',
  esther: 'esther',
  ester: 'esther',
  ruth: 'ruth',
  rute: 'ruth',
  mary: 'mary',
  maria: 'mary',
  stephen: 'stephen',
  estevao: 'stephen',
  gideon: 'gideon',
  gideao: 'gideon',
  samson: 'samson',
  sansao: 'samson',
  adam: 'adam',
  adao: 'adam',
  eve: 'eve',
  eva: 'eve',
  job: 'stephen',
  jo: 'stephen',
  elijah: 'enoch',
  elias: 'enoch',
  eliseu: 'enoch',
  elisha: 'enoch',
  nehemiah: 'jacob',
  neemias: 'jacob',
  john: 'peter',
  joao: 'peter',
};

function getEpisodeOgImage(ep: Episode): string {
  const slug = ep.characterId ? CHAR_SLUG_MAP[ep.characterId.toLowerCase()] : undefined;
  return slug ? `/og/${slug}.jpg` : '/og/og-default.jpg';
}

export function fitDescription(primary: string, extra = ''): string {
  const clean = `${primary} ${extra}`
    .replace(/"/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
  if (clean.length >= 120 && clean.length <= 158) return clean;
  if (clean.length > 158) {
    const slice = clean.slice(0, 155);
    const lastSpace = slice.lastIndexOf(' ');
    const cut = lastSpace > 100 ? slice.slice(0, lastSpace) : slice;
    return `${cut.replace(/[.,;:\s]+$/, '')}.`;
  }
  const suffix = ' Ouça no Toon Tales Kids com narração infantil em áudio e vídeo.';
  return fitDescription(`${clean}${suffix}`);
}

function baseGraph(): object[] {
  return [buildWebsiteJsonLd(), buildOrganizationJsonLd()];
}

const STATIC_ROUTES: RouteMeta[] = [
  {
    path: '/',
    view: 'landing',
    title: 'Toon Tales Kids — Histórias da Bíblia em Áudio e Animação',
    description:
      'Conheça o Toon Tales Kids: 5 temporadas da Bíblia em áudio cinematográfico, vídeo HD, livros ilustrados e 3 idiomas para famílias.',
    canonicalPath: '/',
    ogImage: '/og/og-default.jpg',
    robots: 'index',
    jsonLd: () => baseGraph(),
  },
  {
    path: '/app',
    view: 'dashboard',
    title: 'App Toon Tales Kids — Streaming Bíblico em Áudio e Vídeo HD',
    description:
      'Acesse o aplicativo Toon Tales Kids com 5 temporadas narradas, filmes HD, personagens 3D, roteiros interativos e modo dormir.',
    canonicalPath: '/app',
    ogImage: '/og/og-default.jpg',
    robots: 'index',
    jsonLd: () => baseGraph(),
  },
  {
    path: '/catalogo',
    view: 'catalog',
    title: 'Catálogo Completo de Histórias Bíblicas | Toon Tales Kids',
    description:
      'Explore os 31 episódios da Bíblia em áudio e animação do Gênesis aos Heróis da Fé, com roteiro interativo e quiz para crianças.',
    canonicalPath: '/catalogo',
    ogImage: '/og/og-default.jpg',
    robots: 'index',
    jsonLd: () => baseGraph(),
  },
  {
    path: '/temporadas',
    view: 'seasons',
    title: 'Temporadas da Bíblia em Áudio (1 a 5) | Toon Tales Kids',
    description:
      'Navegue pelas cinco temporadas do Toon Tales Kids: O Começo, Grandes Líderes, Jesus, Atos dos Apóstolos e Heróis da Fé em áudio.',
    canonicalPath: '/temporadas',
    ogImage: '/og/og-default.jpg',
    robots: 'index',
    jsonLd: () => baseGraph(),
  },
  {
    path: '/personagens',
    view: 'characters',
    title: 'Personagens Bíblicos Ilustrados para Crianças | Toon Tales Kids',
    description:
      'Conheça a história, personalidade e versículos de Davi, Moisés, Ester, Paulo, Noé e outros personagens bíblicos do catálogo.',
    canonicalPath: '/personagens',
    ogImage: '/og/david.jpg',
    robots: 'index',
    jsonLd: () => baseGraph(),
  },
  {
    path: '/herois-da-fe',
    view: 'heroes',
    title: 'Heróis da Fé — Temporada 5 em Áudio | Toon Tales Kids',
    description:
      'Ouça os episódios da Temporada 5 inspirados em Hebreus 11 com histórias de Enoque, Gideão, Daniel, Ester e outros heróis da fé.',
    canonicalPath: '/herois-da-fe',
    ogImage: '/og/enoch.jpg',
    robots: 'index',
    jsonLd: () => baseGraph(),
  },
  {
    path: '/labkids',
    view: 'labkids',
    title: 'LabKids — Canal de Ciências e Descobertas | Toon Tales Kids',
    description:
      'Assista a 30 aulas animadas do LabKids sobre universo, corpo humano e natureza com linguagem infantil e quizzes educativos.',
    canonicalPath: '/labkids',
    ogImage: '/og/og-default.jpg',
    robots: 'index',
    jsonLd: () => baseGraph(),
  },
  {
    path: '/labkids-vendas',
    view: 'labkids-sales',
    title: 'LabKids Ciências — Oferta Especial para Famílias | Toon Tales Kids',
    description:
      'Garanta acesso completo às 30 aulas de ciências do LabKids com trilhas de aprendizado, episódios em vídeo e quizzes para crianças.',
    canonicalPath: '/labkids-vendas',
    ogImage: '/og/og-default.jpg',
    robots: 'index',
    jsonLd: () => baseGraph(),
  },
  {
    path: '/labkids-en',
    view: 'labkids-en',
    title: 'LabKids Science for Kids — English Edition | Toon Tales Kids',
    description:
      'Interactive science lessons and animated episodes in English for kids aged 6 to 12 with quizzes and family-safe content.',
    canonicalPath: '/labkids-en',
    ogImage: '/og/og-default.jpg',
    robots: 'index',
    jsonLd: () => baseGraph(),
  },
  {
    path: '/obrigado',
    view: 'thankyou',
    title: 'Acesso Liberado — Obrigado | Toon Tales Kids',
    description:
      'Seu acesso ao Toon Tales Kids foi confirmado. Entre agora na plataforma para ouvir as histórias bíblicas e baixar os livros.',
    canonicalPath: '/obrigado',
    ogImage: '/og/og-default.jpg',
    robots: 'noindex',
    jsonLd: () => baseGraph(),
  },
  {
    path: '/afiliados',
    view: 'affiliates',
    title: 'Programa de Afiliados Fundadores | Toon Tales Kids',
    description:
      'Torne-se Afiliado Fundador do Toon Tales Kids: ganhe de 35% a 45% recorrente no PIX indicando histórias bíblicas em áudio e vídeo para famílias.',
    canonicalPath: '/afiliados',
    ogImage: '/og/og-default.jpg',
    robots: 'index',
    jsonLd: () => baseGraph(),
  },
];

const SEASON_ROUTES: RouteMeta[] = BIBLE_SEASONS.map((season: Season) => {
  const cleanSeasonTitle = season.title.replace(`TEMPORADA ${season.seasonNumber} — `, '');
  const canonicalPath = `/temporadas/${season.id}`;
  return {
    path: canonicalPath,
    view: 'seasons',
    seasonId: season.id,
    title: `Temporada ${season.seasonNumber}: ${cleanSeasonTitle} | Toon Tales Kids`,
    description: fitDescription(
      `${season.subtitle}. ${season.description}`,
      `Temporada ${season.seasonNumber} com ${season.totalEpisodes} episódios.`
    ),
    canonicalPath,
    ogImage: '/og/og-default.jpg',
    robots: 'index',
    jsonLd: () => [...baseGraph(), buildSeasonJsonLd(season, canonicalPath)],
  };
});

const EPISODE_ROUTES: RouteMeta[] = ALL_EPISODES.map((ep: Episode) => {
  const canonicalPath = `/episodio/${ep.id}`;
  const ogImage = getEpisodeOgImage(ep);
  return {
    path: canonicalPath,
    view: 'dashboard',
    episodeId: ep.id,
    title: `${ep.title} — Temporada ${ep.seasonNumber}, Episódio ${ep.episodeNumber} | Toon Tales Kids`,
    description: fitDescription(
      `${ep.title} (${ep.biblicalRef}): ${ep.description}`,
      ep.durationLabel ? `Duração ${ep.durationLabel}.` : ''
    ),
    canonicalPath,
    ogImage,
    ogType: 'video.episode',
    robots: 'index',
    jsonLd: () => [...baseGraph(), buildEpisodeJsonLd(ep, canonicalPath, ogImage)],
  };
});

// Aliases com canonical apontando para a rota primária
const ALIAS_MAP: Record<string, string> = {
  '/vendas': '/',
  '/dashboard': '/app',
  '/plataforma': '/app',
  '/labkids-sales': '/labkids-vendas',
  '/labkids-ingles': '/labkids-en',
  '/labkids-english': '/labkids-en',
  '/thank-you': '/obrigado',
  '/fundadores': '/afiliados',
};

const ROUTE_BY_PATH = new Map<string, RouteMeta>();
for (const r of [...STATIC_ROUTES, ...SEASON_ROUTES, ...EPISODE_ROUTES]) {
  ROUTE_BY_PATH.set(r.path, r);
}

export const NOT_FOUND_ROUTE: RouteMeta = {
  path: '/404',
  view: 'notfound',
  title: 'Página não encontrada (404) | Toon Tales Kids',
  description:
    'A página solicitada não foi encontrada no catálogo do Toon Tales Kids. Volte para o início ou navegue pelas histórias bíblicas.',
  canonicalPath: '/',
  ogImage: '/og/og-default.jpg',
  robots: 'noindex',
  jsonLd: () => baseGraph(),
};

export const ALL_PRERENDER_ROUTES: RouteMeta[] = [
  ...STATIC_ROUTES,
  ...SEASON_ROUTES,
  ...EPISODE_ROUTES,
];

export const ALL_PRERENDER_PATHS: string[] = ALL_PRERENDER_ROUTES.map((r) => r.path);

export function normalizePathname(pathname: string): string {
  const cleaned = (pathname || '/').split('?')[0].split('#')[0].toLowerCase();
  if (cleaned === '/' || cleaned === '') return '/';
  return cleaned.replace(/\/+$/, '');
}

/**
 * Preserva entradas antigas baseadas em query string ou hash (Asaas, Meta Ads, links salvos).
 */
export function resolveLegacyEntry(pathname: string, search: string, hash: string): RouteMeta | null {
  const p = normalizePathname(pathname);
  const s = (search || '').toLowerCase();
  const h = (hash || '').toLowerCase();

  if (
    s.includes('status=approved') ||
    s.includes('obrigado') ||
    s.includes('sucesso') ||
    h.includes('obrigado')
  ) {
    return ROUTE_BY_PATH.get('/obrigado') || null;
  }

  if (
    s.includes('lang=en') ||
    s.includes('tab=labkids-en') ||
    h.includes('labkids-en') ||
    h.includes('labkids-ingles')
  ) {
    return ROUTE_BY_PATH.get('/labkids-en') || null;
  }

  if (
    h.includes('labkids-sales') ||
    h.includes('labkids-vendas') ||
    h.includes('oferta-labkids') ||
    h.includes('oferta')
  ) {
    return ROUTE_BY_PATH.get('/labkids-vendas') || null;
  }

  if (h.includes('labkids') && p === '/') {
    return ROUTE_BY_PATH.get('/labkids') || null;
  }

  if (h.includes('vendas') || h.includes('planos')) {
    return ROUTE_BY_PATH.get('/') || null;
  }

  if (s.includes('app=true') || h.includes('app') || h.includes('dashboard') || h.includes('plataforma')) {
    return ROUTE_BY_PATH.get('/app') || null;
  }

  return null;
}

export function matchRoute(pathname: string, search = '', hash = ''): RouteMeta {
  const legacy = resolveLegacyEntry(pathname, search, hash);
  if (legacy) return legacy;

  const norm = normalizePathname(pathname);
  const resolved = ALIAS_MAP[norm] || norm;

  const direct = ROUTE_BY_PATH.get(resolved);
  if (direct) return direct;

  // Caso alguém acesse /episodio/:id ou /temporadas/:id válido diretamente
  if (resolved.startsWith('/episodio/')) {
    const id = resolved.replace('/episodio/', '');
    const ep = getEpisodeById(id);
    if (ep) {
      return ROUTE_BY_PATH.get(`/episodio/${ep.id}`) || NOT_FOUND_ROUTE;
    }
  }
  if (resolved.startsWith('/temporadas/')) {
    const id = resolved.replace('/temporadas/', '');
    const season = getSeasonById(id);
    if (season) {
      return ROUTE_BY_PATH.get(`/temporadas/${season.id}`) || NOT_FOUND_ROUTE;
    }
  }

  return NOT_FOUND_ROUTE;
}
