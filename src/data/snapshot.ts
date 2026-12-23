/**
 * The catalog the pages were written with. `npm run build` replaces this module
 * with what the panel answered at that moment (scripts/build.mjs), so the HTML
 * and the first render in the browser use exactly the same data. In
 * development, or if the panel did not answer, it is the bundled copy.
 *
 * Only through lib/catalog.ts: it is a file apart, so the home page does not
 * carry it.
 */
export { categories as snapshot } from './products';
