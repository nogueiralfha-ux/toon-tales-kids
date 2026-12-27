import React from 'react';
import { renderToString } from 'react-dom/server';
import {
  ALL_PRERENDER_PATHS,
  NOT_FOUND_ROUTE,
  RouteMeta,
  matchRoute,
} from '../routes';
import { ALL_EPISODES, BIBLE_SEASONS, getEpisodeById, getSeasonById } from '../data/catalog';
import { CHARACTERS_DATA } from '../data/charactersData';
import { SITE_NAME, absoluteUrl } from '../config/site';

export { ALL_PRERENDER_PATHS };

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderHeadTags(route: RouteMeta): string {
  const canonicalAbs = absoluteUrl(route.canonicalPath);
  const ogImageAbs = absoluteUrl(route.ogImage);
  const robotsValue = route.robots === 'noindex' ? 'noindex, nofollow' : 'index, follow';
  const ldData = route.jsonLd();
  const ldJson = JSON.stringify(ldData.length === 1 ? ldData[0] : ldData).replace(
    /<\/script/gi,
    '<\\/script'
  );

  return [
    `<title>${escapeHtml(route.title)}</title>`,
    `<meta name="description" content="${escapeHtml(route.description)}" />`,
    `<meta name="robots" content="${robotsValue}" />`,
    `<link rel="canonical" href="${escapeHtml(canonicalAbs)}" />`,
    `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`,
    `<meta property="og:locale" content="pt_BR" />`,
    `<meta property="og:type" content="${route.ogType || 'website'}" />`,
    `<meta property="og:title" content="${escapeHtml(route.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(route.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonicalAbs)}" />`,
    `<meta property="og:image" content="${escapeHtml(ogImageAbs)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(route.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(route.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(ogImageAbs)}" />`,
    `<script id="ld-json" type="application/ld+json">${ldJson}</script>`,
  ].join('\n    ');
}

const StaticPage: React.FC<{ route: RouteMeta }> = ({ route }) => {
  const episode = route.episodeId ? getEpisodeById(route.episodeId) : undefined;
  const season = route.seasonId ? getSeasonById(route.seasonId) : undefined;

  let heading = 'Toon Tales Kids — A Bíblia em Áudio e Animação';
  let lead = route.description;

  if (route.view === 'notfound') {
    heading = 'Essa página saiu da história';
  } else if (episode) {
    heading = `${episode.title} — Temporada ${episode.seasonNumber}, Episódio ${episode.episodeNumber}`;
    lead = `${episode.description} Referência: ${episode.biblicalRef}.`;
  } else if (season) {
    heading = season.title;
    lead = season.description;
  } else if (route.path === '/') {
    heading = 'Toon Tales Kids — Histórias da Bíblia em Áudio e Animação';
  } else if (route.path === '/app') {
    heading = 'App Toon Tales Kids — Catálogo em Áudio e Vídeo';
  } else if (route.path === '/catalogo') {
    heading = 'A Bíblia em Áudio e Vídeo';
  } else if (route.path === '/temporadas') {
    heading = 'Temporadas da Bíblia em Áudio';
  } else if (route.path === '/personagens') {
    heading = 'Personagens Bíblicos';
  } else if (route.path === '/herois-da-fe') {
    heading = 'Heróis da Fé — Temporada 5';
  } else if (route.path === '/labkids') {
    heading = 'LabKids — Ciências e Descobertas';
  } else if (route.path === '/labkids-vendas') {
    heading = 'LabKids Ciências — Oferta Especial';
  } else if (route.path === '/labkids-en') {
    heading = 'LabKids Science for Kids';
  } else if (route.path === '/obrigado') {
    heading = 'Acesso Liberado — Obrigado';
  } else if (route.path === '/afiliados') {
    heading = 'Programa de Afiliados Fundadores — Toon Tales Kids';
  }

  return (
    <div className="min-h-screen bg-ink text-text font-sans">
      <header className="border-b border-line px-6 py-4 flex items-center justify-between max-w-[1400px] mx-auto">
        <a href="/" className="font-brand font-extrabold text-xl text-text">
          Toon Tales Kids
        </a>
        <nav aria-label="Navegação principal" className="flex gap-4 text-sm text-muted">
          <a href="/">Site</a>
          <a href="/app">App</a>
          <a href="/catalogo">Catálogo</a>
          <a href="/temporadas">Temporadas</a>
          <a href="/personagens">Personagens</a>
          <a href="/labkids">LabKids</a>
        </nav>
      </header>

      <main className="max-w-[1400px] mx-auto px-6 py-10 space-y-8">
        <section className="space-y-3">
          <h1 className="text-3xl sm:text-5xl font-extrabold font-brand">{heading}</h1>
          <p className="text-muted max-w-2xl">{lead}</p>
          {episode && (
            <p className="text-sm text-amber">
              Lição: {episode.moralLesson}
            </p>
          )}
        </section>

        {route.path === '/personagens' ? (
          <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {CHARACTERS_DATA.map((c) => (
              <article key={c.id} className="bg-surface border border-line rounded-[10px] p-3">
                <h2 className="font-bold">{c.name}</h2>
                <p className="text-xs text-muted">{c.title}</p>
              </article>
            ))}
          </section>
        ) : (
          <section className="space-y-4">
            <h2 className="text-xl font-bold font-brand">
              {season ? `Episódios da Temporada ${season.seasonNumber}` : 'Temporadas e Episódios'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {(season ? season.episodes : ALL_EPISODES.slice(0, 12)).map((ep) => (
                <article key={ep.id} className="bg-surface border border-line rounded-[10px] p-4">
                  <a href={`/episodio/${ep.id}`} className="font-bold text-text hover:text-coral">
                    {ep.title}
                  </a>
                  <p className="text-xs text-muted mt-1">
                    Temporada {ep.seasonNumber} · Episódio {ep.episodeNumber} · {ep.biblicalRef}
                  </p>
                </article>
              ))}
            </div>
            <div className="flex flex-wrap gap-3 pt-4 text-sm text-muted">
              {BIBLE_SEASONS.map((s) => (
                <a key={s.id} href={`/temporadas/${s.id}`} className="hover:text-text">
                  Temporada {s.seasonNumber}
                </a>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export function renderRoute(pathname: string): { headHtml: string; bodyHtml: string; route: RouteMeta } {
  const route = pathname === '/404' ? NOT_FOUND_ROUTE : matchRoute(pathname);
  const headHtml = renderHeadTags(route);
  const bodyHtml = renderToString(<StaticPage route={route} />);
  return { headHtml, bodyHtml, route };
}
