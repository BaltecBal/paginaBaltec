import type { Category, Product } from '../data/products';
import { STORE_PATH } from './router';

/**
 * The one place that turns the catalog into pages: addresses, full names,
 * titles and descriptions. The build and the browser both use it, so what was
 * written in the HTML and what the app shows can never disagree.
 *
 * Nothing here may depend on the order of the catalog, and an address that
 * changes because another product came or went must keep answering
 * (redirectsOf): it is the one search engines know.
 */

export interface ProductPage {
  kind: 'product';
  product: Product;
  category: CategoryPage;
  slug: string;
  path: string;
  /** Its path, or the one of the product it repeats. */
  canonical: string;
  /** Readable on its own: "Ventilador Koynor 115x16 refrigerante". */
  name: string;
  /** The same as people type it, for search engines: "160×100" → "160x100". */
  plainName: string;
  /** Empty when the catalog's "marca" is not one. */
  brand: string;
  type: string;
  /** The catalog's description, when it says more than the name. */
  summary: string;
  /** That it is for sale, and how to ask for it. */
  sale: string;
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
  /** Visible text: what the catalog says of it. */
  text: string;
  /** That it is for sale, and how to ask for it. */
  sale: string;
  title: string;
  description: string;
  products: ProductPage[];
}

export interface Store {
  title: string;
  description: string;
  /** Visible text. */
  text: string;
  categories: CategoryPage[];
  products: ProductPage[];
  byPath: Map<string, CategoryPage | ProductPage>;
}

const TITLE_MAX = 60;
const DESCRIPTION_MAX = 155;
const SLUG_MAX = 80;
const SITE_SUFFIX = ' | Baltec';
const ASK = 'Consulte precio y disponibilidad por WhatsApp.';
const FOR_SALE = 'en venta en Baltec: consulte por WhatsApp o en el taller de Nueva Pompeya, Buenos Aires.';

// ── Text helpers ──────────────────────────────────────────────────────────

/** Lowercase, no accents: "trifasico" finds "trifásico". */
export const norm = (s: string): string =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

/** As it is typed: "160×100" and "146X19" → "160x100", "146x19"; "10 µF" → "10 uF". */
const typeable = (s: string): string =>
  s
    .replace(/[µμ]/g, 'u')
    .replace(/(\d)\s*[×xX]\s*(?=\d)/g, '$1x')
    .replace(/×/g, 'x');

/**
 * For the search box: sizes match however they are typed, on both sides
 * ("160 x 100" = "160×100", "10uf" = "10 µF", "2,5" = "2.5").
 */
export const searchable = (s: string): string =>
  norm(typeable(s))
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
  const loose = /[\s,.;:·—–(-]*(\s(de|del|y|a|con|para|en|la|el)[\s,.;:·—–(-]*)*$/i;
  return `${room.slice(0, at > max / 2 ? at : max - 1).replace(loose, '')}…`;
};

/** Where the last word with a number starts: the code a part is searched by. */
const codeAt = (all: string[]): number => all.reduce((at, w, i) => (/\d/.test(w) ? i : at), -1);

/** Shortens a name in the middle, so that code (it tends to come last) stays. */
const shorten = (name: string, max: number): string => {
  const short = cut(name, max);
  const all = name.split(' ');
  const at = codeAt(all);
  if (at < 1 || short.includes(all[at])) return short;
  const end = [all.slice(at).join(' '), all[at]].find((s) => s.length < max / 2);
  return end ? `${cut(all.slice(0, at).join(' '), max - end.length - 1)} ${end}` : short;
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
  if (/hélices$/i.test(w)) return w.slice(0, -1);
  if (/ces$/i.test(w)) return w.replace(/ces$/i, 'z');
  if (/[aeiou].*[aeiou]nes$/i.test(w)) {
    return w.replace(/(.)nes$/i, (_, v: string) => `${'áéíóú'['aeiou'.indexOf(v.toLowerCase())]}n`); // retén, conexión
  }
  if (/[aeiou]nes$/i.test(w)) return w.slice(0, -2); // tren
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
 * What the panel writes in "marca" and is not one, but a kind of part: its
 * terminals (Fast-On, Axial), a standard (Normalizados), or what it fits ("Tipo
 * Weg" is precisely not a Weg). Here, how each reads inside a name. They are
 * shown as the type, and never told to a search engine as the brand: whoever
 * looks for that brand would be sold something else.
 */
const NOT_BRANDS = new Map([
  ['fast-on', 'Fast-On'],
  ['axial', 'axial'],
  ['normalizados', 'normalizado'],
  ['tipo weg', 'tipo Weg'],
  ['t.adaptable', 'T.Adaptable'],
]);

const brandOf = (p: Product): string => (NOT_BRANDS.has(norm(p.marca)) ? '' : p.marca);

const typeOf = (p: Product): string =>
  [p.tipo, brandOf(p) ? '' : p.marca.replace(/^tipo\s+/i, '')].filter(Boolean).join(' · ');

/**
 * "Protector para ventilador 160" already says what it is. A size, a code, an
 * acronym ("115x16", "C/71", "BCR 2"), a "de aluminio…", the brand or the type
 * do not.
 */
const saysWhat = (p: Product): boolean => {
  const [first] = p.name.trim().split(/\s+/);
  return (
    /^\p{L}{3,}[,.:]?$/u.test(first) &&
    !/^(\p{Lu}{3}|del|para|con|sin)$/u.test(first) &&
    !words(`${p.marca} ${p.tipo ?? ''}`).includes(words(first)[0])
  );
};

/**
 * Category in singular + brand + name + type, without repeating words. The
 * catalog has names such as "115x16" that only make sense inside their
 * category; out there (a search result, a message) they need the rest.
 */
const fullName = (p: Product, c: Category): string => {
  const noun = nounFor(p, c);
  const nounWords = words(noun);
  const own = p.name.trim().split(/\s+/);
  const left = [...own];
  while (left.length > 0 && nounWords.length > 0) {
    const [first] = words(singular(left[0]));
    if (!first || first !== nounWords[0]) break;
    nounWords.shift();
    left.shift();
  }
  // The name starts with the whole noun, or with none of it that counts.
  const whole = nounWords.length === 0;
  const rest = (whole ? left : own).join(' ');
  const lead = whole || p.subGroup || !saysWhat(p) ? noun : '';

  const used = new Set(words(`${lead} ${p.name}`));
  const isNew = (s: string | undefined): s is string => !!s && words(s).some((w) => !used.has(w));
  const kind = NOT_BRANDS.get(norm(p.marca))?.replace(/ado$/, /^\S*a(\s|$)/.test(lead || rest) ? 'ada' : 'ado');
  const brand = isNew(p.marca) ? (kind ?? p.marca) : '';
  // "rígido de bolas…" is a phrase that goes on from the noun: the brand goes last.
  const phrase = !lead || /^[a-záéíóúñü]{3,}(\s|$)/.test(rest);
  const type = isNew(p.tipo) ? inSentence(p.tipo) : '';
  const name = [lead, phrase ? '' : brand, rest, type, phrase ? brand : '']
    .filter(Boolean)
    .join(' ');
  // A bare code in a category that does not say what it is ("n38" in "Cajas y tapas").
  return lead || saysWhat(p) || /[a-záéíóúñü]{4,}/i.test(p.name) ? name : `${name} (${inSentence(c.name)})`;
};

const summaryFor = (p: Product, name: string): string => {
  const known = new Set(words(name));
  return words(p.shortDesc).some((w) => !known.has(w)) ? p.shortDesc : '';
};

// ── Addresses ─────────────────────────────────────────────────────────────

const tail = (id: string): string => slugify(id).slice(-6).replace(/^-/, '');

/** From the shortest address to the one that cannot be shared. */
const addressesFor = (p: Product): string[] => {
  const join = (...parts: (string | undefined)[]) => {
    const all = parts.filter(Boolean).join(' ').split(/\s+/);
    const slug = slugify(all.join(' '));
    if (slug.length <= SLUG_MAX) return slug;
    const start = (max: number) => slug.slice(0, max).replace(/-[^-]*$/, '');
    const code = slugify(all[codeAt(all)] ?? '');
    return !code || code.length > SLUG_MAX / 2 || start(SLUG_MAX).includes(code)
      ? start(SLUG_MAX)
      : `${start(SLUG_MAX - code.length - 1)}-${code}`;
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
  items.map(brandOf).forEach((m) => m && times.set(m, (times.get(m) ?? 0) + 1));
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
  return name.length <= TITLE_MAX ? name : shorten(name, TITLE_MAX - SITE_SUFFIX.length) + SITE_SUFFIX;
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
    text: sentences([c.description, madeBy], Infinity),
    sale: `${c.name} ${FOR_SALE}`,
    title:
      titleWith(`${c.name} `, brands, SITE_SUFFIX) ||
      titleWith(`${c.name} en venta en `, ['Buenos Aires'], SITE_SUFFIX) ||
      titleFor(c.name),
    description: sentences([`${c.name} en venta en Baltec, Buenos Aires`, c.description, madeBy, ASK], DESCRIPTION_MAX),
    products: [],
  };
  const slugs = slugsFor(c.items);
  page.products = c.items.map((product, i) => {
    const name = fullName(product, c);
    const plainName = typeable(name);
    const summary = summaryFor(product, name);
    return {
      kind: 'product',
      product,
      category: page,
      slug: slugs[i],
      path: `${path}${slugs[i]}/`,
      canonical: `${path}${slugs[i]}/`,
      name,
      plainName,
      brand: brandOf(product),
      type: typeOf(product),
      summary,
      sale: `${plainName} ${FOR_SALE}`,
      title: titleFor(plainName),
      description: sentences(
        [`${plainName}, en venta en Baltec, Buenos Aires`, typeable(summary), ASK],
        DESCRIPTION_MAX,
      ),
      aliases: addressesFor(product).slice(0, 3),
    };
  });
  return page;
};

/** Of the products an old address may stand for, always the same one. */
const byId = (a: ProductPage, b: ProductPage) => (a.product.id < b.product.id ? -1 : 1);

/**
 * Products loaded twice ("146x19" and "146X19"): search engines get one page and
 * the other points to it. It is the one their shared address leads to.
 */
const joinTwins = (products: ProductPage[]) => {
  const first = new Map<string, ProductPage>();
  [...products].sort(byId).forEach((p) => {
    const key = norm([p.plainName, typeable(p.product.shortDesc), p.product.sku].join('|'));
    const twin = first.get(key);
    if (twin) p.canonical = twin.path;
    else first.set(key, p);
  });
  // Same name, but not the same product: the title adds what tells them apart.
  const pages = [...first.values()];
  pages
    .filter((p) => pages.some((other) => other !== p && other.title === p.title))
    .forEach((p) => {
      p.title = titleFor(`${p.plainName}, ${p.product.sku || typeable(p.summary) || inSentence(p.category.name)}`);
    });
};

const cache = new WeakMap<Category[], Store>();

export const storeOf = (catalog: Category[]): Store => {
  const known = cache.get(catalog);
  if (known) return known;
  const store = {} as Store; // the categories point back to it
  const categories = catalog.map((c) => categoryPage(c, store));
  const products = categories.flatMap((c) => c.products);
  joinTwins(products);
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
    text: `Productos y repuestos para motores eléctricos y equipos rotativos, ${FOR_SALE}`,
    categories,
    products,
    byPath: new Map([...categories, ...products].map((page) => [page.path, page])),
  } satisfies Store);
  cache.set(catalog, store);
  return store;
};

/** What the home page and /nuevo tell of each category (src/data/home-categories.ts). */
export interface HomeCategory {
  id: string;
  name: string;
  total: number;
  /** One product to show: the first with a photo, if any has it. */
  sample: { name: string; path: string; image?: string };
}

export const homeCategoriesOf = (store: Store): HomeCategory[] =>
  store.categories.map(({ id, name, products }) => {
    const sample = products.find((p) => p.product.image) ?? products[0];
    return {
      id,
      name,
      total: products.length,
      sample: { name: sample.name, path: sample.path, image: sample.product.image },
    };
  });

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
  /** Being prepared: nothing links to it and search engines are told to leave it out. */
  | { kind: 'nuevo' }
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
    store.categories
      .filter((c) => c.id.split('-')[0] === categoryId.split('-')[0])
      .sort((a, b) => (a.id < b.id ? -1 : 1))[0] ??
    null;
  if (!slug) return { category, movedTo: category?.path ?? null };
  const same = (products: ProductPage[] = []) =>
    products.filter((p) => p.slug === slug || p.aliases.includes(slug)).sort(byId)[0];
  return { category, movedTo: (same(category?.products) ?? same(store.products))?.path ?? null };
};

/**
 * `store` is null while the catalog is on its way. `before` is the one the page
 * was written with: the visitor stays with the product they opened, even if its
 * name changed or another one took its address since.
 */
export const viewFor = (path: string, store: Store | null, before: Store | null = null): View => {
  if (path === '/') return { kind: 'home' };
  if (path === '/nuevo/') return { kind: 'nuevo' };
  if (!path.startsWith(STORE_PATH)) return { kind: 'notFound' };
  const page = path === STORE_PATH ? store && { kind: 'store' as const, store } : store?.byPath.get(path);
  if (page) return page;
  const [, , categoryId, slug, extra] = path.split('/');
  const what = slug ? 'product' : 'category';
  if (extra || !store) return { kind: 'missing', what, category: null, movedTo: null };
  const was = before?.byPath.get(path);
  const now = was?.kind === 'product' && store.products.find((p) => p.product.id === was.product.id);
  return { kind: 'missing', what, ...findMoved(store, categoryId, slug), ...(now && { movedTo: now.path }) };
};

/**
 * For _redirects: addresses without a page that a product had, or would have,
 * as others with its name come and go, plus the short ids of the old category
 * links. Each goes where viewFor would take it.
 */
export const redirectsOf = (store: Store): [from: string, to: string][] => {
  const old = new Set([
    ...store.categories.map((c) => categoryPath(c.id.split('-')[0])),
    ...store.products.flatMap((p) => p.aliases.map((slug) => `${p.category.path}${slug}/`)),
  ]);
  return [...old].flatMap((from) => {
    const view = viewFor(from, store);
    return view.kind === 'missing' && view.movedTo ? [[from, view.movedTo]] : [];
  });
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

/** What people write in a field that has no answer. */
const NONE = /^(\W+|n\/?a|s\/?m|s\/marca|sin marca)$/i;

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
          marca: text(p.marca).replace(NONE, ''),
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
