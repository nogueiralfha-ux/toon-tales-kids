const viteEnvUrl =
  typeof import.meta !== 'undefined' &&
  (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_SITE_URL;

const nodeEnvUrl =
  typeof process !== 'undefined' && typeof process.env !== 'undefined'
    ? process.env.VITE_SITE_URL
    : undefined;

export const SITE_URL = (viteEnvUrl || nodeEnvUrl || 'https://toon-tales-kids.vercel.app').replace(/\/$/, '');
export const SITE_NAME = 'Toon Tales Kids';

export function absoluteUrl(path = '/'): string {
  if (!path || path === '/') return `${SITE_URL}/`;
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}
