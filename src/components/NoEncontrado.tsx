import { useEffect } from 'react';
import type { View } from '../lib/store';
import type { CatalogStatus } from '../lib/catalog';
import { STORE_PATH } from '../lib/router';

/**
 * An address without a page. Inside the store it may be a product published
 * after the last build, so it waits for the live catalog before saying no; the
 * text of that wait is what the build writes in respaldo.html, so it must not
 * depend on the address.
 */
const NoEncontrado = ({
  view,
  status,
}: {
  view: Extract<View, { kind: 'missing' | 'notFound' }>;
  status: CatalogStatus;
}) => {
  // It may take the place of a product that was open, and scrolled, when the live
  // catalog said it is gone.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const inStore = view.kind === 'missing';
  const waiting = inStore && (status === 'loading' || !!view.movedTo);
  const category = inStore && !waiting ? view.category : null;

  const [title, text] = waiting
    ? ['Buscando en el catálogo…', 'Un momento, por favor.']
    : !inStore
      ? ['No encontramos esa página.', 'Puede que la dirección esté mal escrita o que la página ya no exista.']
      : status === 'down'
        ? ['No pudimos cargar esa página.', 'El catálogo no responde en este momento. Pruebe de nuevo en unos minutos.']
        : view.what === 'category'
          ? ['No encontramos esa categoría.', 'Puede que ya no esté en el catálogo.']
          : ['No encontramos ese producto.', 'Puede que ya no esté en el catálogo.'];

  return (
    <main className="bg-paper outline-none" tabIndex={-1}>
      <div className="h-20" style={{ background: 'var(--navy-900)' }} />
      <section className="wrap min-h-[60vh] py-16 md:py-24" aria-busy={waiting}>
        <div role="status">
          <h1 className="h1 text-navy-900">{title}</h1>
          <p className="body text-ink-500 mt-3">{text}</p>
        </div>
        <div className="mt-8 flex flex-col sm:flex-row gap-3">
          {category && (
            <a href={category.path} className="btn btn-primary">
              Ver {category.name} <span className="arrow">→</span>
            </a>
          )}
          <a href={STORE_PATH} className={`btn ${category ? 'btn-ghost' : 'btn-primary'}`}>
            Ver todos los productos {!category && <span className="arrow">→</span>}
          </a>
          {!inStore && (
            <a href="/" className="btn btn-ghost">
              Ir al inicio
            </a>
          )}
        </div>
      </section>
    </main>
  );
};

export default NoEncontrado;
