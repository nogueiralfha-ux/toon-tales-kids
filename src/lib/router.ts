import { useSyncExternalStore } from 'react';

export interface RouterLocation {
  pathname: string;
  search: string;
  hash: string;
}

const listeners = new Set<() => void>();

let cachedKey = '';
let cachedLocation: RouterLocation = { pathname: '/', search: '', hash: '' };

function readWindowLocation(): RouterLocation {
  if (typeof window === 'undefined') {
    return cachedLocation;
  }
  const { pathname, search, hash } = window.location;
  const key = `${pathname}|${search}|${hash}`;
  if (key !== cachedKey) {
    cachedKey = key;
    cachedLocation = { pathname, search, hash };
  }
  return cachedLocation;
}

function notify() {
  listeners.forEach((listener) => listener());
}

if (typeof window !== 'undefined') {
  window.addEventListener('popstate', notify);
  window.addEventListener('hashchange', notify);
}

export function navigate(to: string, options?: { replace?: boolean }) {
  if (typeof window === 'undefined') return;
  const target = to.startsWith('/') ? to : `/${to}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (current === target) return;
  if (options?.replace) {
    window.history.replaceState(null, '', target);
  } else {
    window.history.pushState(null, '', target);
  }
  window.scrollTo({ top: 0, behavior: 'auto' });
  notify();
}

export function useRoute(): RouterLocation {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
    readWindowLocation,
    () => cachedLocation
  );
}
