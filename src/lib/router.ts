import { useSyncExternalStore } from 'react';

/**
 * Real paths, always with a trailing slash: "/", "/productos/",
 * "/productos/<category>/", "/productos/<category>/<product>/".
 *
 * Links are plain <a href>. `startRouter` turns a normal click on an internal
 * one into a navigation without reload; new tabs, crawlers and visitors
 * without JS simply follow the href.
 */
export interface Route {
  path: string;
  /** Text typed in the store's search box, kept in ?q= so "back" brings it back. */
  q: string;
  /** Grows on every page change, never while typing a search. */
  nav: number;
}

export const STORE_PATH = '/productos/';

export const isStorePath = (path: string): boolean => path.startsWith(STORE_PATH);

export const withQuery = (path: string, q: string): string =>
  q ? `${path}?q=${encodeURIComponent(q)}` : path;

const cleanPath = (pathname: string): string => {
  const path = pathname.replace(/index\.html$/, '');
  return path.endsWith('/') ? path : `${path}/`;
};

let route: Route = { path: '/', q: '', nav: 0 };
/** What the HTML was written for: the first client render must match it. */
let writtenRoute = route;

const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export const useRoute = (): Route =>
  useSyncExternalStore(
    subscribe,
    () => route,
    () => writtenRoute,
  );

/** Build only: the page about to be rendered. */
export const setWrittenPath = (path: string): void => {
  writtenRoute = { path, q: '', nav: 0 };
};

const readRoute = (nav: number): Route => ({
  path: cleanPath(window.location.pathname),
  q: new URLSearchParams(window.location.search).get('q') ?? '',
  nav,
});

const emit = (next: Route) => {
  route = next;
  listeners.forEach((fn) => fn());
};

// ── Scroll ────────────────────────────────────────────────────────────────
// Every history entry remembers where it was left, so going back from a
// product finds the list in the same place.

const SCROLL_KEY = 'baltec-scroll';
let entry = '';
let positions = new Map<string, number>();
let target: { y: number } | { section: string } | null = null;

const newEntry = () => Math.random().toString(36).slice(2, 10);

const sectionTop = (el: HTMLElement): number =>
  el.getBoundingClientRect().top + window.scrollY - (el.id === 'contacto' ? 60 : 20);

/** Called once the new page is in the DOM. */
export const settleScroll = (): void => {
  const to = target;
  target = null;
  if (!to) return;
  let top = 'y' in to ? to.y : 0;
  if ('section' in to) {
    const el = document.getElementById(to.section);
    if (el) top = sectionTop(el);
  }
  window.scrollTo({ top, behavior: 'instant' });
  // The link that was clicked is gone: keyboard and screen readers go on from
  // the new page instead of from the top of the document.
  if (document.activeElement === document.body) {
    document.querySelector<HTMLElement>('main')?.focus({ preventScroll: true });
  }
};

// ── Navigation ────────────────────────────────────────────────────────────

export const navigate = (
  to: string,
  { replace = false, section }: { replace?: boolean; section?: string } = {},
): void => {
  positions.set(entry, window.scrollY);
  if (!replace) entry = newEntry();
  window.history[replace ? 'replaceState' : 'pushState']({ entry }, '', to);
  target = section ? { section } : { y: 0 };
  emit(readRoute(route.nav + 1));
};

/** Scrolls to a section of the home page, going there first if needed. */
export const goToSection = (id: string): void => {
  const el = document.getElementById(id);
  if (el) window.scrollTo({ top: sectionTop(el), behavior: 'smooth' });
  else navigate('/', { section: id });
};

export const setSearch = (q: string): void => {
  emit({ ...route, q });
  try {
    window.history.replaceState(window.history.state, '', withQuery(window.location.pathname, q));
  } catch {
    // Safari refuses more than 100 updates in 30 s: the box keeps working, the
    // address catches up with the next letter.
  }
};

/** Old links, from when the store lived behind the "#". */
const oldLink = (): string | null => {
  const m = /^#\/productos(\/[^/?#]+)?\/?$/.exec(window.location.hash);
  return m ? `/productos${m[1] ?? ''}/` : null;
};

const onClick = (e: MouseEvent) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target instanceof Element ? e.target.closest('a') : null;
  if (!a || a.target || a.hasAttribute('download') || a.origin !== window.location.origin) return;
  if (a.pathname === '/') {
    e.preventDefault();
    goToSection(a.hash.slice(1) || 'inicio');
  } else if (isStorePath(a.pathname)) {
    e.preventDefault();
    const to = a.pathname + a.search;
    if (to === window.location.pathname + window.location.search) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate(to);
    }
  }
};

/** Starts listening and returns the address the page was opened with. */
export const startRouter = (): string => {
  entry = window.history.state?.entry ?? newEntry();
  window.history.replaceState({ entry }, '', oldLink() ?? undefined);
  try {
    positions = new Map(JSON.parse(window.sessionStorage.getItem(SCROLL_KEY) ?? '[]'));
  } catch {
    // Storage off or damaged: positions are only remembered from here on.
  }

  route = readRoute(0);
  writtenRoute = { ...route, q: '' };
  if (!route.q) route = writtenRoute;
  // Reloading, or opening "/#contacto" in a new tab: the browser scrolls there by
  // itself, but animated (html has smooth scrolling) and sometimes not to the end.
  const y = positions.get(entry);
  if (y !== undefined) target = { y };
  else if (route.path === '/' && window.location.hash.length > 1) {
    target = { section: window.location.hash.slice(1) };
  }

  window.history.scrollRestoration = 'manual';
  window.addEventListener('scroll', () => positions.set(entry, window.scrollY), { passive: true });
  window.addEventListener('pagehide', () => {
    // Coming back to a page that has to load again is the browser's job.
    window.history.scrollRestoration = 'auto';
    try {
      window.sessionStorage.setItem(SCROLL_KEY, JSON.stringify([...positions].slice(-50)));
    } catch {
      // Same as above.
    }
  });
  window.addEventListener('pageshow', () => {
    window.history.scrollRestoration = 'manual';
  });
  window.addEventListener('popstate', () => {
    const known: string | undefined = window.history.state?.entry;
    entry = known ?? newEntry();
    const to = oldLink();
    if (!known || to) window.history.replaceState({ entry }, '', to ?? undefined);
    const next = readRoute(route.nav + 1);
    const y = positions.get(entry);
    // Same page and nothing remembered: it was a "#section" typed by hand.
    target = y !== undefined ? { y } : next.path !== route.path ? { y: 0 } : null;
    emit(next);
  });
  document.addEventListener('click', onClick);
  return route.path;
};
