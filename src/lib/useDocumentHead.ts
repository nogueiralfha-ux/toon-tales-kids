import { useEffect } from 'react';
import { RouteMeta } from '../routes';
import { absoluteUrl, SITE_NAME } from '../config/site';

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string) {
  let el = document.head.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function useDocumentHead(route: RouteMeta) {
  useEffect(() => {
    if (typeof document === 'undefined') return;

    document.title = route.title;
    const canonicalAbs = absoluteUrl(route.canonicalPath);
    const ogImageAbs = absoluteUrl(route.ogImage);
    const robotsValue = route.robots === 'noindex' ? 'noindex, nofollow' : 'index, follow';

    upsertMeta('name', 'description', route.description);
    upsertMeta('name', 'robots', robotsValue);
    upsertLink('canonical', canonicalAbs);

    upsertMeta('property', 'og:site_name', SITE_NAME);
    upsertMeta('property', 'og:locale', 'pt_BR');
    upsertMeta('property', 'og:type', route.ogType || 'website');
    upsertMeta('property', 'og:title', route.title);
    upsertMeta('property', 'og:description', route.description);
    upsertMeta('property', 'og:url', canonicalAbs);
    upsertMeta('property', 'og:image', ogImageAbs);
    upsertMeta('property', 'og:image:width', '1200');
    upsertMeta('property', 'og:image:height', '630');

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', route.title);
    upsertMeta('name', 'twitter:description', route.description);
    upsertMeta('name', 'twitter:image', ogImageAbs);

    const existingLd = document.getElementById('ld-json');
    if (existingLd) existingLd.remove();
    const ldData = route.jsonLd();
    const script = document.createElement('script');
    script.id = 'ld-json';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(ldData.length === 1 ? ldData[0] : ldData);
    document.head.appendChild(script);
  }, [route]);
}
