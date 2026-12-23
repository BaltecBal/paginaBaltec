import { renderToString } from 'react-dom/server';
import App from './App';
import { loadSnapshot } from './lib/catalog';
import { headFor, headHtml } from './lib/head';
import { STORE_PATH, setWrittenPath } from './lib/router';
import { SITE_URL } from './lib/site';
import { redirectsOf, storeOf, viewFor, writtenAs } from './lib/store';

/** Used by scripts/build.mjs only: every page of the site, already written. */

const store = storeOf(await loadSnapshot());

export interface WrittenPage {
  /** Relative to dist/ */
  file: string;
  /** Value of data-page in the root: tells the browser what it was written for. */
  page: string;
  head: string;
  body: string;
}

const write = (path: string, file: string): WrittenPage => {
  setWrittenPath(path);
  const view = viewFor(path, store);
  return {
    file,
    page: writtenAs(path, view),
    head: headHtml(headFor(view, 'loading')),
    body: renderToString(<App />),
  };
};

const paths = ['/', STORE_PATH, ...store.byPath.keys()];

export const writePages = (): WrittenPage[] => [
  ...paths.map((path) => write(path, `${path.slice(1)}index.html`)),
  write('/nuevo/', 'nuevo/index.html'), // not in `paths`: the sitemap comes from there
  write(`${STORE_PATH}-/`, 'respaldo.html'),
  write('/404/', '404.html'),
];

/** Lines for _redirects. */
export const redirects = (): string => redirectsOf(store).map(([from, to]) => `${from} ${to} 301\n`).join('');

const xml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Every indexable page and its photo. No dates: the catalog does not have them. */
export const sitemap = (): string => {
  const urls = paths.flatMap((path) => {
    const view = viewFor(path, store);
    if (view.kind === 'product' && view.canonical !== path) return [];
    const image = view.kind === 'product' ? view.product.image : undefined;
    return `  <url>
    <loc>${xml(SITE_URL + path)}</loc>${
      image ? `\n    <image:image>\n      <image:loc>${xml(image)}</image:loc>\n    </image:image>` : ''
    }
  </url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.join('\n')}
</urlset>
`;
};
