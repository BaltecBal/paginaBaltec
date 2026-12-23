import { faqs } from '../data/faqs';
import { homeCategories } from '../data/home-categories';
import type { CatalogStatus } from './catalog';
import { STORE_PATH } from './router';
import { SITE_URL } from './site';
import { categoryPath, type CategoryPage, type ProductPage, type View } from './store';

/**
 * Everything a page says about itself in <head>: title, description, canonical,
 * social cards and structured data. The build writes it in the HTML and the
 * browser replaces it when the page changes, both from here.
 *
 * On purpose there are no prices, stock, reviews or ratings on products: the
 * panel does not publish the first two, and Google's reviews are about the
 * business, not about a product.
 */
interface Head {
  title: string;
  description?: string;
  /** Address search engines should keep. None = do not claim any. */
  path?: string;
  image?: string;
  imageAlt?: string;
  noindex?: boolean;
  graph?: object[];
}

const BUSINESS_ID = `${SITE_URL}/#baltec`;
const SITE_ID = `${SITE_URL}/#sitio`;
const COVER = `${SITE_URL}/og-image.png`;

const HOME_TITLE = 'Balanceo dinámico, reparación y venta | Baltec Buenos Aires';
const HOME_DESCRIPTION =
  'Balanceo dinámico, alineación láser y reparación de bombas, extractores, UTAs y molinos en Buenos Aires. Venta de ventiladores, borneras y capacitores.';

// ── Structured data ───────────────────────────────────────────────────────

const business = {
  '@type': ['LocalBusiness', 'ProfessionalService', 'Store'],
  '@id': BUSINESS_ID,
  name: 'Balanceo Dinámico Baltec SRL',
  alternateName: 'Baltec',
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/baltec.png`,
  image: COVER,
  telephone: '+541149199922',
  email: 'info@balanceobaltec.com',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Av. Del Barco Centenera 3405',
    addressLocality: 'Nueva Pompeya, Buenos Aires',
    addressRegion: 'CABA',
    postalCode: 'C1437',
    addressCountry: 'AR',
  },
};

const SERVICES = [
  'Balanceo dinámico industrial en banco',
  'Balanceo dinámico in situ',
  'Reparación y balanceo dinámico de extractores e inyectores de aire',
  'Reparación y balanceo dinámico de UTAs (Unidades de Tratamiento de Aire)',
  'Reparación y balanceo dinámico de bombas centrífugas y electrobombas',
  'Reparación y balanceo dinámico de molinos industriales',
  'Alineación láser de ejes y acoplamientos industriales',
  'Control de vibraciones en equipos rotativos',
];

const HOURS = [
  ['08:00', '12:00'],
  ['13:00', '17:00'],
];

/** The complete card of the business: home page only, the rest point to it. */
const fullBusiness = () => {
  const geo = { '@type': 'GeoCoordinates', latitude: -34.6542928, longitude: -58.4197444 };
  return {
    ...business,
    description:
      'Balanceo dinámico industrial en banco e in situ, reparación de equipos rotativos, alineación láser y control de vibraciones en CABA y AMBA, con más de 40 años de experiencia. También es tienda: vende productos y repuestos para motores eléctricos y equipos rotativos.',
    geo,
    openingHoursSpecification: HOURS.map(([opens, closes]) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      opens,
      closes,
    })),
    foundingDate: '1985',
    areaServed: { '@type': 'GeoCircle', geoMidpoint: geo, geoRadius: '100000' },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: business.telephone,
      contactType: 'customer service',
      areaServed: 'AR',
      availableLanguage: 'Spanish',
    },
    hasOfferCatalog: [
      {
        '@type': 'OfferCatalog',
        name: 'Servicios de Balanceo y Reparación Industrial',
        itemListElement: SERVICES.map((name) => ({
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name },
        })),
      },
      {
        '@type': 'OfferCatalog',
        name: 'Productos en venta',
        url: SITE_URL + STORE_PATH,
        itemListElement: homeCategories.map((c) => ({
          '@type': 'OfferCatalog',
          name: c.name,
          url: SITE_URL + categoryPath(c.id),
          numberOfItems: c.total,
        })),
      },
    ],
  };
};

const website = {
  '@type': 'WebSite',
  '@id': SITE_ID,
  name: 'Balanceo Baltec',
  alternateName: 'Baltec',
  url: `${SITE_URL}/`,
  inLanguage: 'es-AR',
  publisher: { '@id': BUSINESS_ID },
  potentialAction: {
    '@type': 'SearchAction',
    target: { '@type': 'EntryPoint', urlTemplate: `${SITE_URL}${STORE_PATH}?q={search_term_string}` },
    'query-input': 'required name=search_term_string',
  },
};

const breadcrumbs = (steps: { name: string; path: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [{ name: 'Inicio', path: '/' }, { name: 'Productos', path: STORE_PATH }, ...steps].map(
    ({ name, path }, i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE_URL + path }),
  ),
});

/** A product loaded twice counts once. */
const unique = (products: ProductPage[]) => products.filter((p) => p.canonical === p.path);

const collection = (path: string, name: string, description: string, products: ProductPage[]) => ({
  '@type': 'CollectionPage',
  '@id': SITE_URL + path,
  url: SITE_URL + path,
  name,
  description,
  isPartOf: { '@type': 'WebSite', '@id': SITE_ID, name: website.name, url: website.url },
  publisher: { '@id': BUSINESS_ID },
  mainEntity: {
    '@type': 'ItemList',
    numberOfItems: products.length,
    itemListElement: products.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: p.plainName,
      url: SITE_URL + p.path,
    })),
  },
});

const productSchema = ({ product, category, plainName, brand, description, canonical }: ProductPage) => ({
  '@type': 'Product',
  '@id': `${SITE_URL}${canonical}#producto`,
  name: plainName,
  description,
  url: SITE_URL + canonical,
  category: category.name,
  ...(brand && { brand: { '@type': 'Brand', name: brand } }),
  ...(product.image && { image: [product.image] }),
  ...(product.sku && { sku: product.sku }),
});

// ── One head per view ─────────────────────────────────────────────────────

const categoryHead = (c: CategoryPage): Head => ({
  title: c.title,
  description: c.description,
  path: c.path,
  graph: [collection(c.path, c.name, `${c.text} ${c.sale}`.trim(), unique(c.products)), breadcrumbs([c]), business],
});

const productHead = (page: ProductPage): Head => ({
  title: page.title,
  description: page.description,
  path: page.canonical,
  image: page.product.image,
  imageAlt: page.plainName,
  graph: [productSchema(page), breadcrumbs([page.category, { name: page.plainName, path: page.canonical }]), business],
});

export const headFor = (view: View, status: CatalogStatus): Head => {
  switch (view.kind) {
    case 'home':
      return {
        title: HOME_TITLE,
        description: HOME_DESCRIPTION,
        path: '/',
        graph: [
          fullBusiness(),
          website,
          {
            '@type': 'FAQPage',
            mainEntity: faqs.map(({ q, a }) => ({
              '@type': 'Question',
              name: q,
              acceptedAnswer: { '@type': 'Answer', text: a },
            })),
          },
        ],
      };
    case 'nuevo':
      return {
        title: 'Balanceo y reparación de equipos rotativos | Baltec',
        description: 'Reparación y balanceo de equipos rotativos, en taller o en tu planta.',
        noindex: true,
      };
    case 'store':
      return {
        title: view.store.title,
        description: view.store.description,
        path: STORE_PATH,
        graph: [
          collection(STORE_PATH, 'Productos', view.store.description, unique(view.store.products)),
          breadcrumbs([]),
          business,
        ],
      };
    case 'category':
      return categoryHead(view);
    case 'product':
      return productHead(view);
    case 'missing':
      // Never indexed as such. A product published after the build gets its own
      // head, without the noindex, as soon as the live catalog shows it.
      return {
        title:
          status === 'live' && !view.movedTo
            ? 'No encontramos esa página de la tienda | Baltec'
            : 'Productos en venta | Baltec',
        noindex: true,
      };
    case 'notFound':
      return { title: 'No encontramos esa página | Baltec', noindex: true };
  }
};

// ── Writing it ────────────────────────────────────────────────────────────

const escapeHtml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** "<" never goes out raw: a product name could close the script. */
const jsonForHtml = (data: unknown): string => JSON.stringify(data).replace(/</g, '\\u003c');

export const headHtml = (head: Head): string => {
  const { title, description, path, image, imageAlt, noindex, graph } = head;
  const url = path && SITE_URL + path;
  const meta = (attr: 'name' | 'property', key: string, content: string | undefined) =>
    content ? `<meta data-head ${attr}="${key}" content="${escapeHtml(content)}">` : '';
  const link = (attrs: string) => (url ? `<link data-head ${attrs} href="${escapeHtml(url)}">` : '');

  return [
    `<title data-head>${escapeHtml(title)}</title>`,
    meta('name', 'description', description),
    meta('name', 'robots', noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'),
    link('rel="canonical"'),
    link('rel="alternate" hreflang="es-AR"'),
    link('rel="alternate" hreflang="es"'),
    meta('property', 'og:type', 'website'),
    meta('property', 'og:locale', 'es_AR'),
    meta('property', 'og:site_name', 'Balanceo Baltec'),
    meta('property', 'og:title', title),
    meta('property', 'og:description', description),
    meta('property', 'og:url', url),
    meta('property', 'og:image', image ?? COVER),
    meta('property', 'og:image:width', image ? undefined : '1200'),
    meta('property', 'og:image:height', image ? undefined : '630'),
    meta('property', 'og:image:alt', image ? imageAlt : 'Baltec: balanceo dinámico industrial y venta de repuestos'),
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:title', title),
    meta('name', 'twitter:description', description),
    meta('name', 'twitter:image', image ?? COVER),
    graph
      ? `<script data-head type="application/ld+json">${jsonForHtml({ '@context': 'https://schema.org', '@graph': graph })}</script>`
      : '',
  ]
    .filter(Boolean)
    .join('\n    ');
};

/** In the browser: swaps the tags of the previous page for the ones of this. */
export const applyHead = (head: Head): void => {
  const next = document.createElement('template');
  next.innerHTML = headHtml(head);
  const old = [...document.head.querySelectorAll('[data-head]')];
  const tags = [...next.content.children];
  const html = (els: Element[]) => els.map((el) => el.outerHTML).join('');
  if (html(old) === html(tags)) return; // the page came written with it
  old.forEach((el) => el.remove());
  document.head.append(...tags);
};
