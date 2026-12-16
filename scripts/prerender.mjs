import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');
const SSR_DIR = path.join(ROOT, 'dist-ssr');

function getSiteUrl() {
  const raw = process.env.VITE_SITE_URL || 'https://toon-tales-kids.vercel.app';
  return raw.replace(/\/$/, '');
}

function escapeXml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function validateRenderedHtml(routePath, html, siteUrl, seenTitles) {
  // 1. Exatamente 1 H1
  const h1Matches = html.match(/<h1(\s|>)/gi) || [];
  if (h1Matches.length !== 1) {
    throw new Error(`Prerender validation failed for ${routePath}: expected 1 <h1>, found ${h1Matches.length}`);
  }

  // 2. Description 120-160 chars
  const descMatch = html.match(/<meta name="description" content="([^"]*)"/i);
  const desc = (descMatch ? descMatch[1] : '')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
  if (desc.length < 120 || desc.length > 160) {
    throw new Error(`Prerender validation failed for ${routePath}: description length ${desc.length} outside [120, 160] ("${desc}")`);
  }

  // 3. Canonical absoluto comecando com SITE_URL
  const canonMatch = html.match(/<link rel="canonical" href="([^"]*)"/i);
  const canon = canonMatch ? canonMatch[1] : '';
  if (!canon.startsWith(siteUrl)) {
    throw new Error(`Prerender validation failed for ${routePath}: canonical "${canon}" does not start with ${siteUrl}`);
  }

  // 4. Titulo unico entre rotas indexaveis
  if (routePath !== '/404') {
    const titleMatch = html.match(/<title>([^<]*)<\/title>/i);
    const title = titleMatch ? titleMatch[1] : '';
    if (!title) {
      throw new Error(`Prerender validation failed for ${routePath}: empty <title>`);
    }
    if (seenTitles.has(title)) {
      throw new Error(`Prerender validation failed for ${routePath}: duplicate <title> "${title}" (also on ${seenTitles.get(title)})`);
    }
    seenTitles.set(title, routePath);
  }
}

async function main() {
  const siteUrl = getSiteUrl();
  const ssrEntryPath = path.join(SSR_DIR, 'entry.js');
  const ssrMod = await import(pathToFileURL(ssrEntryPath).href);
  const { ALL_PRERENDER_PATHS, renderRoute } = ssrMod;

  const template = await fs.readFile(path.join(DIST_DIR, 'index.html'), 'utf8');
  if (!template.includes('<!--app-head-->') || !template.includes('<!--app-html-->')) {
    throw new Error('dist/index.html is missing <!--app-head--> or <!--app-html--> placeholders.');
  }

  const seenTitles = new Map();
  const sitemapEntries = [];
  const today = new Date().toISOString().slice(0, 10);

  for (const routePath of ALL_PRERENDER_PATHS) {
    const { headHtml, bodyHtml, route } = renderRoute(routePath);
    const pageHtml = template
      .replace('<!--app-head-->', headHtml)
      .replace('<!--app-html-->', bodyHtml);

    validateRenderedHtml(routePath, pageHtml, siteUrl, seenTitles);

    const outPath =
      routePath === '/'
        ? path.join(DIST_DIR, 'index.html')
        : path.join(DIST_DIR, routePath.replace(/^\//, ''), 'index.html');

    await fs.mkdir(path.dirname(outPath), { recursive: true });
    await fs.writeFile(outPath, pageHtml, 'utf8');

    if (route.robots === 'index' && route.canonicalPath === route.path) {
      const loc = route.canonicalPath === '/' ? `${siteUrl}/` : `${siteUrl}${route.canonicalPath}`;
      sitemapEntries.push(loc);
    }
  }

  // 404.html
  const notFound = renderRoute('/404');
  const notFoundHtml = template
    .replace('<!--app-head-->', notFound.headHtml)
    .replace('<!--app-html-->', notFound.bodyHtml);
  validateRenderedHtml('/404', notFoundHtml, siteUrl, seenTitles);
  await fs.writeFile(path.join(DIST_DIR, '404.html'), notFoundHtml, 'utf8');

  // sitemap.xml
  const sitemapXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...sitemapEntries.map(
      (loc) =>
        `  <url>\n    <loc>${escapeXml(loc)}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`
    ),
    '</urlset>',
    '',
  ].join('\n');
  await fs.writeFile(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

  // robots.txt
  const robotsTxt = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /obrigado',
    'Disallow: /thank-you',
    '',
    'User-agent: GPTBot',
    'Allow: /',
    '',
    'User-agent: ClaudeBot',
    'Allow: /',
    '',
    'User-agent: PerplexityBot',
    'Allow: /',
    '',
    'User-agent: Google-Extended',
    'Allow: /',
    '',
    'User-agent: OAI-SearchBot',
    'Allow: /',
    '',
    'User-agent: CCBot',
    'Allow: /',
    '',
    `Sitemap: ${siteUrl}/sitemap.xml`,
    '',
  ].join('\n');
  await fs.writeFile(path.join(DIST_DIR, 'robots.txt'), robotsTxt, 'utf8');

  // llms.txt (gerado com dados reais do catalogo)
  const llmsLines = [
    '# Toon Tales Kids',
    '',
    '> Plataforma infantil de histórias bíblicas em áudio cinematográfico, animação em vídeo e livros digitais para crianças de 6 a 12 anos e suas famílias.',
    '',
    '## Sobre a Plataforma',
    `- Endereço oficial: ${siteUrl}/`,
    '- Público-alvo: crianças de 6 a 12 anos e famílias (Português Brasileiro, com dublagens disponíveis em Inglês e Espanhol).',
    '- Formatos disponíveis: audiolivros narrados com trilha e efeitos sonoros, filmes em vídeo HD em episódios selecionados, roteiro teatral interativo, quiz bíblico, livros ilustrados em PDF e desenhos para colorir.',
    '',
    '## Seções Principais',
    `- [Site Oficial e Planos](${siteUrl}/): apresentação editorial da plataforma, prévia trilíngue de áudio, demonstração interativa e planos para famílias`,
    `- [App Toon Tales Kids (Streaming)](${siteUrl}/app): plataforma completa com destaques e trilhos por temporada e categoria`,
    `- [Catálogo Completo](${siteUrl}/catalogo): lista integral dos episódios disponíveis`,
    `- [Temporadas 1 a 5](${siteUrl}/temporadas): sagas organizadas cronologicamente`,
    `- [Personagens Bíblicos](${siteUrl}/personagens): biografias infantis, versículos e episódios relacionados`,
    `- [Heróis da Fé (Temporada 5)](${siteUrl}/herois-da-fe): histórias inspiradas em Hebreus 11`,
    `- [LabKids Ciências](${siteUrl}/labkids): 30 aulas animadas de ciências e descobertas`,
    '',
    '## Temporadas e Episódios',
    `- [Temporada 1 — O Começo](${siteUrl}/temporadas/s1): A Criação (/episodio/t1e1), Adão e Eva (/episodio/t1e2), A Arca de Noé (/episodio/t1e3), A Torre de Babel (/episodio/t1e4), Abraão (/episodio/t1e5)`,
    `- [Temporada 2 — Grandes Líderes](${siteUrl}/temporadas/s2): José do Egito (/episodio/t2e1), Moisés (/episodio/t2e2), O Mar Vermelho (/episodio/t2e3), Josué e Jericó (/episodio/t2e4), Davi e Golias (/episodio/t2e5)`,
    `- [Temporada 3 — Jesus](${siteUrl}/temporadas/s3): Nascimento (/episodio/t3e1), Jesus no Templo (/episodio/t3e2), Batismo (/episodio/t3e3), Os Discípulos (/episodio/t3e4), Milagres (/episodio/t3e5), Parábolas (/episodio/t3e6), Tempestade no Mar (/episodio/t3e7), Multiplicação (/episodio/t3e8), Ressurreição (/episodio/t3e9)`,
    `- [Temporada 4 — Atos dos Apóstolos](${siteUrl}/temporadas/s4): Pentecostes (/episodio/t4e1), Pedro (/episodio/t4e2), Estêvão (/episodio/t4e3), Paulo (/episodio/t4e4), Paulo e Silas (/episodio/t4e5), Paulo para Roma (/episodio/t4e6), A Tempestade (/episodio/t4e7), O Naufrágio (/episodio/t4e8), Ilha de Malta (/episodio/t4e9), Paulo em Roma (/episodio/t4e10)`,
    `- [Temporada 5 — Heróis da Fé](${siteUrl}/temporadas/s5): Abertura (/episodio/t5e0), Enoque (/episodio/t5e1)`,
    '',
    '## Contato',
    '- Suporte: alssolucoesltda@gmail.com',
    '',
  ].join('\n');
  await fs.writeFile(path.join(DIST_DIR, 'llms.txt'), llmsLines, 'utf8');

  // Remove dist-ssr temporario
  await fs.rm(SSR_DIR, { recursive: true, force: true });

  console.log(`Prerendered ${ALL_PRERENDER_PATHS.length} routes + 404.html, sitemap.xml, robots.txt, llms.txt`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
