import { useEffect, useMemo, useRef } from 'react';
import { Search, X } from 'lucide-react';
import ProductCard from './ProductCard';
import StoreHelp from './StoreHelp';
import { searchable, type CategoryPage, type Store } from '../lib/store';
import { STORE_PATH, setSearch, useRoute, withQuery } from '../lib/router';

/** "Z 3" and "BML-1" → "z3", "bml1", which is how a code tends to be typed. */
const glued = (s: string) => s.replace(/([a-z])[\s-]+(?=\d)/g, '$1');

/**
 * The whole catalog on one slim page: a compact header, category chips that
 * FILTER the single grid, and the cards. Each chip is a link to the category's
 * own page (/productos/<id>/); the search text travels along in ?q=.
 */
const Productos = ({ store, active }: { store: Store; active: CategoryPage | null }) => {
  const { q: query } = useRoute();
  const chipsRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLInputElement>(null);

  // The box is in sight before React takes over: what was typed until then counts.
  useEffect(() => {
    const typed = boxRef.current?.value;
    if (typed) setSearch(typed);
  }, []);

  // Every typed word must appear somewhere in the product (any order).
  const items = useMemo(() => {
    const words = searchable(query).split(/\s+/).filter(Boolean);
    return (active?.products ?? store.products).filter(({ product: p, name, category }) => {
      if (words.length === 0) return true;
      // A category's description starts by calling it another way: "Condensadores de…".
      const [alsoCalled] = category.text.split(' ');
      const text = searchable(
        [p.name, name, p.marca, p.shortDesc, p.tipo, category.name, alsoCalled].filter(Boolean).join(' '),
      );
      return words.every((w) => text.includes(w) || glued(text).includes(glued(w)));
    });
  }, [store, active, query]);

  const onSearch = (value: string) => {
    setSearch(value);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  // On phones the chips scroll sideways: keep the active one in view.
  useEffect(() => {
    const box = chipsRef.current;
    const on = box?.querySelector<HTMLElement>('[aria-current="page"]');
    if (box && on) box.scrollTo({ left: on.offsetLeft - (box.clientWidth - on.offsetWidth) / 2 });
  }, [active]);

  const chip = (label: string, isActive: boolean, path: string) => (
    <a
      key={path}
      href={withQuery(path, query)}
      aria-current={isActive ? 'page' : undefined}
      className={`flex-shrink-0 inline-flex items-center h-11 lg:h-10 px-4 text-sm font-medium border transition-colors duration-200 whitespace-nowrap ${
        isActive
          ? 'bg-navy-800 text-white border-navy-800'
          : 'bg-white text-ink-800 border-ink-200 hover:border-navy-800 hover:text-navy-800'
      }`}
    >
      {label}
    </a>
  );

  return (
    <main className="bg-paper outline-none" tabIndex={-1}>
      {/* ── Slim hero ──────────────────────────────── */}
      <section className="pt-24 pb-6 md:pt-28 md:pb-8" style={{ background: 'var(--navy-800)' }}>
        <div className="wrap flex items-end justify-between gap-4">
          <h1 className="text-2xl md:text-3xl font-semibold text-white">
            {active?.name ?? 'Productos'}
            <span className="text-accent">.</span>
          </h1>
          <p className="text-white/70 text-sm whitespace-nowrap" role="status">
            <span className="font-mono text-white">{items.length}</span>{' '}
            {items.length === 1 ? 'producto' : 'productos'}
          </p>
        </div>
      </section>

      {/* ── Category filter chips ──────────────────── */}
      {/* Below lg it sticks 56px higher, so the search row slides under the header
          and only the chips stay: phones keep the screen for products. */}
      <div className="sticky top-6 lg:top-20 z-30 bg-paper/95 backdrop-blur border-b border-ink-200">
        <div className="wrap pt-3">
          <div className="relative lg:max-w-md">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-500 pointer-events-none"
              aria-hidden="true"
            />
            <input
              ref={boxRef}
              type="text"
              inputMode="search"
              enterKeyHint="search"
              value={query}
              onChange={(e) => onSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') e.currentTarget.blur(); // closes the phone keyboard
              }}
              placeholder="Buscar por nombre, marca o medida"
              aria-label="Buscar productos"
              className="w-full h-11 pl-10 pr-11 bg-white border border-ink-300 text-base text-ink-900 placeholder:text-ink-500 outline-none focus:border-navy-800 focus:ring-1 focus:ring-navy-800"
            />
            {query && (
              <button
                type="button"
                onClick={() => onSearch('')}
                className="absolute right-0 top-0 w-11 h-11 inline-flex items-center justify-center text-ink-500 hover:text-navy-800"
                aria-label="Borrar búsqueda"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
        <nav
          ref={chipsRef}
          aria-label="Categorías"
          className="relative wrap py-3 flex gap-2 overflow-x-auto lg:flex-wrap [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {chip('Todas', !active, STORE_PATH)}
          {store.categories.map((c) => chip(c.name, active?.id === c.id, c.path))}
        </nav>
      </div>

      {/* ── The grid ───────────────────────────────── */}
      <section className="py-6 md:py-10">
        <div className="wrap">
          <p className="text-sm leading-relaxed text-ink-500 mb-5 md:mb-6 max-w-2xl">
            {active ? `${active.text} ${active.sale}` : store.text}
          </p>
          {items.length === 0 && (
            <div className="py-12 text-center">
              <p className="h3 text-navy-900">No encontramos productos con esa búsqueda.</p>
              <p className="body text-ink-500 mt-2">
                {active
                  ? `Estás buscando solo en ${active.name}.`
                  : 'Probá con otra palabra o consultanos por WhatsApp.'}
              </p>
              <a href={active ? withQuery(STORE_PATH, query) : STORE_PATH} className="btn btn-primary mt-6">
                {active ? 'Buscar en todas las categorías' : 'Ver todos los productos'}
              </a>
            </div>
          )}
          <ul
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5 list-none"
            aria-label={active ? `Productos en ${active.name}` : 'Todos los productos'}
          >
            {items.map((page) => (
              <li key={page.product.id}>
                <ProductCard page={page} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <StoreHelp />
    </main>
  );
};

export default Productos;
