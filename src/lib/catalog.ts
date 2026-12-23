import { useEffect, useState } from 'react';
import type { Category } from '../data/products';
import source from '../data/catalog-source.json';
import { readCatalog, storeOf, type Store } from './store';

/**
 * The store starts with the catalog the site was built with and is refreshed
 * with the panel's live one (published products only, no prices, no
 * quantities). If the panel does not answer, the built one stays.
 */
const CATALOG_URL = import.meta.env.VITE_STOCK_CATALOG_URL || source.url;

/** loading: no answer yet · live: the panel's catalog · down: it did not answer. */
export type CatalogStatus = 'loading' | 'live' | 'down';

let pending: Promise<Category[] | null> | null = null;

const fetchCatalog = (): Promise<Category[] | null> => {
  pending ??= fetch(CATALOG_URL, { signal: AbortSignal.timeout?.(10_000) })
    .then((res) => (res.ok ? res.json() : null))
    .then(readCatalog)
    .catch(() => null)
    .then((catalog) => {
      if (!catalog) pending = null; // the next visit to the store tries again
      return catalog;
    });
  return pending;
};

let built: Category[] | null = null;

/** Brings the catalog of the build. Once: from then on it is at hand. */
export const loadSnapshot = async (): Promise<Category[]> => {
  built ??= (await import('../data/snapshot')).snapshot;
  return built;
};

const whenIdle = (fn: () => void) =>
  'requestIdleCallback' in window ? window.requestIdleCallback(fn) : setTimeout(fn, 2000);

/**
 * `active`: the visitor is in the store. The home only gets the built catalog
 * ready, once it has nothing better to do, so the store opens at once.
 * `before` is that built one, whatever the panel answers.
 */
export function useStore(active: boolean): { store: Store | null; before: Store | null; status: CatalogStatus } {
  const [live, setLive] = useState<Category[] | null>(null);
  const [status, setStatus] = useState<CatalogStatus>('loading');
  const [, setReady] = useState(false);

  useEffect(() => {
    if (!active) {
      whenIdle(() => void loadSnapshot().catch(() => {}));
      return;
    }
    let mounted = true;
    loadSnapshot().then(
      () => mounted && setReady(true),
      () => {}, // the live one may still come
    );
    void fetchCatalog().then((catalog) => {
      if (!mounted) return;
      if (catalog) setLive(catalog);
      setStatus((was) => (catalog || was === 'live' ? 'live' : 'down'));
    });
    return () => {
      mounted = false;
    };
  }, [active]);

  const catalog = live ?? built;
  return { store: catalog && storeOf(catalog), before: built && storeOf(built), status };
}
