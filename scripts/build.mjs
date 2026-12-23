#!/usr/bin/env node
/**
 * The whole build (`npm run build`, what Netlify runs):
 *
 *   1. asks the panel for the catalog; if it does not answer, uses the copy in
 *      src/data/products.ts and says so loudly, or fails if a build hook (the
 *      daily rebuild) started it;
 *   2. builds the browser's bundle with that catalog inside;
 *   3. writes the HTML of every page (home, store, categories, products), the
 *      404, the sitemap, the redirects and respaldo.html, into dist/.
 *
 * respaldo.html is what _redirects serves, with a 404, for a store address that
 * has no file. It claims nothing about itself (no canonical, no list, noindex);
 * if it is a product published after this build, the app shows it when the live
 * catalog arrives.
 */
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Before Vite: it would settle for "development" when it opens the dev server.
process.env.NODE_ENV ??= 'production';
const { build, createServer, loadEnv } = await import('vite');

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const mode = 'production';

const ATTEMPTS = 3;
const TIMEOUT_MS = 10_000;

/** Null = use the bundled copy. */
let snapshot = null;

/** What the home page says about the store. */
let homeCategories = null;

/** Puts the data of this build in src/data/snapshot.ts and home-categories.ts. */
const snapshotPlugin = {
  name: 'baltec-snapshot',
  enforce: 'pre',
  load(id) {
    const file = id.split('?')[0];
    if (snapshot && file.endsWith('/src/data/snapshot.ts')) {
      return `export const snapshot = ${JSON.stringify(snapshot)};`;
    }
    if (homeCategories && file.endsWith('/src/data/home-categories.ts')) {
      return `export const homeCategories = ${JSON.stringify(homeCategories)};`;
    }
    return null;
  },
};

const askPanel = async (url, readCatalog) => {
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (!res.ok) throw new Error(`respondió ${res.status}`);
      const catalog = readCatalog(await res.json());
      if (!catalog) throw new Error('la respuesta no es un catálogo');
      return catalog;
    } catch (err) {
      console.warn(`Catálogo, intento ${attempt} de ${ATTEMPTS}: ${err.cause?.code ?? err.message}`);
      if (attempt < ATTEMPTS) await new Promise((done) => setTimeout(done, attempt * 2000));
    }
  }
  return null;
};

// Vite as a loader, to run the site's own TypeScript here in Node.
const loader = await createServer({
  root,
  mode,
  appType: 'custom',
  logLevel: 'warn',
  plugins: [snapshotPlugin],
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
  optimizeDeps: { noDiscovery: true, include: [] },
});

try {
  const { readCatalog } = await loader.ssrLoadModule('/src/lib/store.ts');
  const source = JSON.parse(await readFile(join(root, 'src/data/catalog-source.json'), 'utf8'));
  const url = loadEnv(mode, root).VITE_STOCK_CATALOG_URL || source.url;
  snapshot = await askPanel(url, readCatalog);
  // Netlify sets it when a build hook asked for the build: the daily one, that
  // nobody watches and only makes sense with a fresh catalog. Failing leaves the
  // published version, which is newer than the bundled copy.
  if (!snapshot && process.env.INCOMING_HOOK_TITLE) {
    throw new Error(`el panel no respondió (${url}): no se reconstruye y queda la versión publicada`);
  }
  const { categories } = await loader.ssrLoadModule('/src/data/products.ts');
  homeCategories = (snapshot ?? categories).map(({ id, name, items }) => ({ id, name, total: items.length }));

  await build({ root, mode, plugins: [snapshotPlugin] });

  const { writePages, sitemap, redirects } = await loader.ssrLoadModule('/src/entry-server.tsx');
  const template = await readFile(join(dist, 'index.html'), 'utf8');
  const HEAD = '<!--head-->';
  const ROOT = '<div id="root"></div>';
  if (!template.includes(HEAD) || !template.includes(ROOT)) {
    throw new Error(`index.html tiene que conservar ${HEAD} y ${ROOT}`);
  }

  // The catalog's file is asked for by the script: announced here, it comes
  // along with it instead of after.
  const chunk = (await readdir(join(dist, 'assets'))).find((f) => /^snapshot-.*\.js$/.test(f));
  if (!chunk) throw new Error('falta el archivo del catálogo en dist/assets');
  const preload = `\n    <link rel="modulepreload" crossorigin href="/assets/${chunk}">`;

  const pages = writePages();
  for (const { file, page, head, body } of pages) {
    const html = template
      .replace(HEAD, () => head + (page.startsWith('/productos/') ? preload : ''))
      // email_off: Cloudflare rewrites the e-mail addresses it finds in the
      // HTML, and React would find a page that is not the one it wrote.
      .replace(ROOT, () => `<!--email_off--><div id="root" data-page="${page}">${body}</div><!--/email_off-->`);
    await mkdir(dirname(join(dist, file)), { recursive: true });
    await writeFile(join(dist, file), html);
  }
  await writeFile(join(dist, 'sitemap.xml'), sitemap());

  const rules = await readFile(join(dist, '_redirects'), 'utf8');
  const LAST = /^\/productos\/\* /m; // the first rule that matches wins
  if (!LAST.test(rules)) throw new Error('_redirects tiene que conservar la regla de /productos/*');
  await writeFile(join(dist, '_redirects'), rules.replace(LAST, (rule) => redirects() + rule));

  const products = pages.filter((p) => p.page.split('/').length === 5).length;
  if (snapshot) {
    console.log(`\n${pages.length} páginas escritas, ${products} de productos, con el catálogo del panel (${url}).`);
  } else {
    console.warn(`
======================================================================
  ATENCIÓN: el panel no respondió (${url}).
  La tienda se escribió con la copia de src/data/products.ts: ${products}
  productos, sin fotos y sin lo publicado después de esa copia.
  El sitio funciona y se pone al día solo en el navegador, pero conviene
  volver a construirlo cuando el catálogo responda.
======================================================================`);
  }
} finally {
  await loader.close();
}
