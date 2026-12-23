import type { Category, Product } from '../data/products';
import { STORE_PATH } from './router';

/**
 * The one place that turns the catalog into pages: addresses, full names,
 * titles and descriptions. The build and the browser both use it, so what was
 * written in the HTML and what the app shows can never disagree.
 *
 * Nothing here may depend on the order of the catalog: an address that changed
 * because another product was added would be a dead link in every search engine.
 */

export interface ProductPage {
  kind: 'product';
  product: Product;
  category: CategoryPage;
  slug: string;
  path: string;
  /** Readable on its own: "Ventilador Koynor 115x16 refrigerante". */
  name: string;
  /** Visible description. */
  summary: string;
  title: string;
  description: string;
  /** Other addresses this product had, or would have if a twin came or went. */
  aliases: string[];
}

export interface CategoryPage {
  kind: 'category';
  store: Store;
  id: string;
  path: string;
  name: string;
  /** Visible text. */
  text: string;
  title: string;
  description: string;
  products: ProductPage[];
}

export interface Store {
  title: string;
  description: string;
  categories: CategoryPage[];
  products: ProductPage[];
  byPath: Map<string, CategoryPage | ProductPage>;
}

const TITLE_MAX = 60;
const DESCRIPTION_MAX = 155;
const SLUG_MAX = 80;
const SITE_SUFFIX = ' | Baltec';
const ASK = 'Consulte precio y disponibilidad por WhatsApp.';

// ── Text helpers ──────────────────────────────────────────────────────────

/** Lowercase, no accents: "trifasico" finds "trifásico". */
export const norm = (s: string): string =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

/** The signs no keyboard has: "160×100" → "160x100", "10 µF" → "10 uF". */
const typeable = (s: string): string => s.replace(/[µμ]/g, 'u').replace(/×/g, 'x');

/**
 * For the search box: sizes match however they are typed, on both sides
 * ("160 x 100" = "160×100", "10uf" = "10 µF", "2,5" = "2.5").
 */
export const searchable = (s: string): string =>
  norm(typeable(s))
    .replace(/(\d)\s*x\s*(?=\d)/g, '$1x')
    .replace(/(\d),(?=\d)/g, '$1.')
    .replace(/(\d)\s+(?=(uf|v|mm|hp|kg)\b)/g, '$1');

const slugify = (s: string): string =>
  norm(typeable(s))
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const words = (s: string): string[] => norm(s).split(/[^a-z0-9]+/).filter(Boolean);

/** A catalog name inside a sentence: "Cajas de conexión" → "cajas de conexión". */
export const inSentence = (s: string): string =>
  /^\p{Lu}\p{Ll}/u.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s;

/** "a, b y c" */
export const listOf = (items: string[]): string =>
  items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}`;

/** Shortens at a word, never in the middle of one. */
const cut = (s: string, max: number): string => {
  if (s.length <= max) return s;
  const room = s.slice(0, max);
  const at = room.lastIndexOf(' ');
  return `${room.slice(0, at > max / 2 ? at : max - 1).replace(/(\s+(de|del|y|a|con|para|en|la|el))?[\s,.;:·—–(-]*$/i, '')}…`;
};

/** As many whole sentences as fit; the first one always goes in. */
const sentences = (parts: string[], max: number): string => {
  let out = '';
  for (const part of parts.map((p) => p.trim()).filter(Boolean)) {
    const next = `${out} ${/[.!?…]$/.test(part) ? part : `${part}.`}`.trim();
    if (next.length <= max) out = next;
    else if (!out || max - out.length > 45) return cut(next, max);
  }
  return out;
};

const singularWord = (w: string): string => {
  if (/iones$/i.test(w)) return w.replace(/iones$/i, 'ión');
  if (/ces$/i.test(w)) return w.replace(/ces$/i, 'z');
  if (/[aeiou][rl]es$/i.test(w)) return w.slice(0, -2); // ventiladores, metales
  return w.length > 3 ? w.replace(/s$/i, '') : w; // borneras, ejes
};

/** "Cajas de conexión" → "Caja de conexión": the words before the first "de". */
const singular = (s: string): string => {
  const [head, ...rest] = s.trim().split(/(?=\s+(?:de|del|para|con)\s)/i);
  return (head ?? '').split(' ').map(singularWord).join(' ') + rest.join('');
};

// ── Names ─────────────────────────────────────────────────────────────────

/** Category names that do not say what the thing is. */
const VAGUE = /\s(y|e|o)\s|[,/]|^(repuestos|accesorios|consumibles|insumos|herramientas|productos|varios|otros)\b/i;

/** What the product is, when its own name does not say it. */
const nounFor = (p: Product, c: Category): string =>
  singular(p.subGroup || (VAGUE.test(c.name) ? '' : c.name));

/**
 * Category in singular + brand + name + type, without repeating words. The
 * catalog has names such as "115x16" that only make sense inside their
 * category; out there (a search result, a message) they need the rest.
 */
const fullName = (p: Product, c: Category): string => {
  const noun = nounFor(p, c);
  const nounWords = words(noun);
  const nameWords = p.name.trim().split(/\s+/);
  while (nameWords.length > 0 && nounWords.length > 0) {
    const [first] = words(singular(nameWords[0]));
    if (!first || first !== nounWords[0]) break;
    nounWords.shift();
    nameWords.shift();
  }
  // Matched only part of the noun: put back what was taken from the name.
  const rest = nounWords.length === 0 || nounWords.length === words(noun).length ? nameWords.join(' ') : p.name;

  const used = new Set(words(`${noun} ${p.name}`));
  const isNew = (s: string | undefined): s is string => !!s && words(s).some((w) => !used.has(w));
  const brand = isNew(p.marca) ? p.marca : '';
  // "rígido de bolas…" is a phrase that goes on from the noun: the brand goes last.
  const phrase = !noun || /^[a-záéíóúñü]{3,}(\s|$)/.test(rest);
  const type = isNew(p.tipo) ? inSentence(p.tipo) : '';
  const name = [noun, phrase ? '' : brand, rest, type, phrase ? brand : '']
    .filter(Boolean)
    .join(' ');
  // A bare code in a category that does not say what it is ("n38" in "Cajas y tapas").
  return noun || /[a-záéíóúñü]{4,}/i.test(p.name) ? name : `${name} (${inSentence(c.name)})`;
};

/** The catalog's own description or, without one that adds something, its data. */
const summaryFor = (p: Product, c: Category, name: string): string => {
  const known = new Set(words(name));
  if (p.shortDesc && words(p.shortDesc).some((w) => !known.has(w))) return p.shortDesc;
  const what = [nounFor(p, c) || p.name, p.tipo && inSentence(p.tipo)].filter(Boolean).join(' ');
  return `${what}${p.marca ? `, marca ${p.marca}` : ''}. Categoría: ${inSentence(c.name)}.`;
};

// ── Addresses ─────────────────────────────────────────────────────────────

const tail = (id: string): string => slugify(id).slice(-6).replace(/^-/, '');

/** From the shortest address to the one that cannot be shared. */
const addressesFor = (p: Product): string[] => {
  const join = (...parts: (string | undefined)[]) => {
    const slug = slugify(parts.filter(Boolean).join(' '));
    return slug.length > SLUG_MAX ? slug.slice(0, SLUG_MAX).replace(/-[^-]*$/, '') : slug;
  };
  const base = join(p.marca, p.name) || tail(p.id);
  const withType = join(p.marca, p.name, p.tipo) || tail(p.id);
  return [base, withType, `${withType}-${tail(p.id)}`, `${withType}-${slugify(p.id)}`];
};

/**
 * Brand + name. Products that would share an address all add their type and,
 * if that is not enough, the end of their id.
 */
const slugsFor = (items: Product[]): string[] => {
  const addresses = items.map(addressesFor);
  const step = new Array<number>(items.length).fill(0);
  for (let round = 1; round < 4; round++) {
    const times = new Map<string, number>();
    const slugs = addresses.map((a, i) => a[step[i]]);
    slugs.forEach((s) => times.set(s, (times.get(s) ?? 0) + 1));
    slugs.forEach((s, i) => {
      if ((times.get(s) ?? 0) > 1) step[i] = round;
    });
  }
  return addresses.map((a, i) => a[step[i]]);
};

// ── Pages ─────────────────────────────────────────────────────────────────

/** The brands of a category, the ones with more products first. */
const brandsOf = (items: Product[]): string[] => {
  const times = new Map<string, number>();
  items.forEach((p) => p.marca && times.set(p.marca, (times.get(p.marca) ?? 0) + 1));
  return [...times].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([m]) => m);
};

/** `${before}a, b y más${after}`, with as many as fit in a title. */
const titleWith = (before: string, items: string[], after: string): string => {
  for (let n = items.length; n > 0; n--) {
    const list = n === items.length ? listOf(items) : `${items.slice(0, n).join(', ')} y más`;
    const title = before + list + after;
    if (title.length <= TITLE_MAX) return title;
  }
  return '';
};

const titleFor = (name: string): string => {
  if (name.length + SITE_SUFFIX.length <= TITLE_MAX) return name + SITE_SUFFIX;
  return name.length <= TITLE_MAX ? name : cut(name, TITLE_MAX - SITE_SUFFIX.length) + SITE_SUFFIX;
};

export const categoryPath = (id: string): string => `${STORE_PATH}${id}/`;

const categoryPage = (c: Category, store: Store): CategoryPage => {
  const path = categoryPath(c.id);
  const brands = brandsOf(c.items);
  const madeBy = brands.length > 0 ? `${brands.length === 1 ? 'Marca' : 'Marcas'}: ${listOf(brands)}.` : '';
  const page: CategoryPage = {
    kind: 'category',
    store,
    id: c.id,
    path,
    name: c.name,
    text: [c.description || `${c.name} en venta en Baltec, Buenos Aires.`, madeBy].filter(Boolean).join(' '),
    title: titleWith(`${c.name} `, brands, SITE_SUFFIX) || titleFor(c.name),
    description: sentences([`${c.name} en venta en Baltec, Buenos Aires`, c.description, madeBy, ASK], DESCRIPTION_MAX),
    products: [],
  };
  const slugs = slugsFor(c.items);
  page.products = c.items.map((product, i) => {
    const name = fullName(product, c);
    const summary = summaryFor(product, c, name);
    return {
      kind: 'product',
      product,
      category: page,
      slug: slugs[i],
      path: `${path}${slugs[i]}/`,
      name,
      summary,
      title: titleFor(name),
      description: sentences(
        [`${name}, en venta en Baltec, Buenos Aires`, summary === product.shortDesc ? summary : '', ASK],
        DESCRIPTION_MAX,
      ),
      aliases: addressesFor(product),
    };
  });
  return page;
};

/** Twins in the catalog (same brand, name and type) tell apart by their id. */
const tellApart = (products: ProductPage[]) => {
  const times = new Map<string, number>();
  const key = (s: string) => norm(s);
  products.forEach((p) => {
    times.set(key(p.title), (times.get(key(p.title)) ?? 0) + 1);
    times.set(key(p.description), (times.get(key(p.description)) ?? 0) + 1);
  });
  const repeated = products.map((p) => [p.title, p.description].map((s) => (times.get(key(s)) ?? 0) > 1));
  products.forEach((p, i) => {
    const ref = `(ref. ${tail(p.product.id)})`;
    if (repeated[i][0]) p.title = `${cut(p.name, TITLE_MAX - ref.length - 1)} ${ref}`;
    if (repeated[i][1]) p.description = `${cut(p.description, DESCRIPTION_MAX - ref.length - 1)} ${ref}`;
  });
};

const cache = new WeakMap<Category[], Store>();

export const storeOf = (catalog: Category[]): Store => {
  const known = cache.get(catalog);
  if (known) return known;
  const store = {} as Store; // the categories point back to it
  const categories = catalog.map((c) => categoryPage(c, store));
  const products = categories.flatMap((c) => c.products);
  tellApart(products);
  const names = categories.map((c) => inSentence(c.name));
  const bySize = [...categories]
    .sort((a, b) => b.products.length - a.products.length || a.name.localeCompare(b.name))
    .map((c) => inSentence(c.name));
  Object.assign(store, {
    title: titleWith('Tienda de ', bySize, SITE_SUFFIX) || `Tienda de productos${SITE_SUFFIX}`,
    description: sentences(
      [`Productos en venta en Baltec, Buenos Aires: ${listOf(names)}`, ASK],
      DESCRIPTION_MAX,
    ),
    categories,
    products,
    byPath: new Map([...categories, ...products].map((page) => [page.path, page])),
  } satisfies Store);
  cache.set(catalog, store);
  return store;
};

/** Same category and as close as possible: type or group, then brand, then size. */
export const similarTo = (page: ProductPage, max = 4): ProductPage[] => {
  const all = page.category.products;
  const at = all.indexOf(page);
  const { tipo, subGroup, marca } = page.product;
  const score = ({ product: p }: ProductPage) =>
    (p.subGroup === subGroup && p.tipo === tipo ? 2 : 0) + (p.marca === marca ? 1 : 0);
  return all
    .map((p, i) => ({ p, far: Math.abs(i - at), score: score(p) }))
    .filter(({ p }) => p !== page)
    .sort((a, b) => b.score - a.score || a.far - b.far)
    .slice(0, max)
    .map(({ p }) => p);
};

// ── From an address to a page ─────────────────────────────────────────────

export type View =
  | { kind: 'home' }
  | { kind: 'store'; store: Store }
  | CategoryPage
  | ProductPage
  /** Inside the store, but not in this catalog: published later, moved or gone. */
  | { kind: 'missing'; what: 'category' | 'product'; category: CategoryPage | null; movedTo: string | null }
  | { kind: 'notFound' };

const findMoved = (store: Store, categoryId: string, slug: string | undefined) => {
  // Short ids from the old links: "cajas" → "cajas-de-conexion-y-cubrecapacitor".
  const category =
    store.categories.find((c) => c.id === categoryId) ??
    store.categories.find((c) => c.id.split('-')[0] === categoryId.split('-')[0]) ??
    null;
  if (!slug) return { category, movedTo: category?.path ?? null };
  const same = (products: ProductPage[] = []) =>
    products
      .filter((p) => p.slug === slug || p.aliases.includes(slug))
      .sort((a, b) => (a.product.id < b.product.id ? -1 : 1))[0];
  return { category, movedTo: (same(category?.products) ?? same(store.products))?.path ?? null };
};

/** `store` is null while the catalog is on its way. */
export const viewFor = (path: string, store: Store | null): View => {
  if (path === '/') return { kind: 'home' };
  if (!path.startsWith(STORE_PATH)) return { kind: 'notFound' };
  const page = path === STORE_PATH ? store && { kind: 'store' as const, store } : store?.byPath.get(path);
  if (page) return page;
  const [, , categoryId, slug, extra] = path.split('/');
  return {
    kind: 'missing',
    what: slug ? 'product' : 'category',
    ...(extra || !store ? { category: null, movedTo: null } : findMoved(store, categoryId, slug)),
  };
};

/**
 * Which HTML file a view comes from: its own when the build knew it, or one of
 * the two generic ones. React only takes over a page written for the same view.
 */
export const RESCUE_PAGE = '/productos/*';
export const writtenAs = (path: string, view: View): string =>
  view.kind === 'missing' ? RESCUE_PAGE : view.kind === 'notFound' ? '404' : path;

// ── Reading the catalog ───────────────────────────────────────────────────

const text = (v: unknown): string => (typeof v === 'string' ? v.trim() : '');

/**
 * The panel's answer, checked. Null when it is not a usable catalog; a single
 * damaged product is left out instead of taking the whole store down.
 */
export const readCatalog = (data: unknown): Category[] | null => {
  const list = (data as { categories?: unknown } | null)?.categories;
  if (!Array.isArray(list)) return null;
  const categories = list.flatMap((raw): Category[] => {
    const id = slugify(text(raw?.id));
    const name = text(raw?.name);
    if (!id || !name || !Array.isArray(raw.items)) return [];
    const items = (raw.items as Record<string, unknown>[]).flatMap((p): Product[] => {
      if (!text(p?.id) || !text(p?.name)) return [];
      const image = text(p.image);
      return [
        {
          id: text(p.id),
          name: text(p.name),
          marca: text(p.marca),
          shortDesc: text(p.shortDesc),
          ...(/^https?:\/\//.test(image) && { image }),
          ...(text(p.tipo) && { tipo: text(p.tipo) }),
          ...(text(p.subGroup) && { subGroup: text(p.subGroup) }),
          ...(text(p.sku) && { sku: text(p.sku) }),
        },
      ];
    });
    return items.length > 0 ? [{ id, name, description: text(raw.description), items }] : [];
  });
  return categories.length > 0 ? categories : null;
};
