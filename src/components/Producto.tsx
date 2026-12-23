import { MessageCircle } from 'lucide-react';
import AddToCart from './AddToCart';
import ProductCard from './ProductCard';
import ProductPhoto from './ProductPhoto';
import StoreHelp from './StoreHelp';
import { similarTo, type ProductPage } from '../lib/store';
import { STORE_PATH } from '../lib/router';
import { SALES_WHATSAPP, SITE_URL, whatsappUrl } from '../lib/site';

/** One product: what it is, how to ask for it, and what else is like it. */
const Producto = ({ page }: { page: ProductPage }) => {
  const { product, category, name, brand, type, summary, sale, path } = page;
  const similar = similarTo(page);
  const facts = [
    { label: 'Marca', value: brand },
    { label: 'Tipo', value: type },
    { label: 'Línea', value: product.subGroup },
  ].filter((f) => f.value);

  return (
    <main className="bg-paper outline-none" tabIndex={-1}>
      <nav aria-label="Migas de pan" className="pt-24 pb-4 md:pt-28 md:pb-5" style={{ background: 'var(--navy-800)' }}>
        <ol className="wrap flex flex-wrap items-center gap-x-2 list-none text-sm text-white/70">
          {[
            { href: '/', label: 'Inicio' },
            { href: STORE_PATH, label: 'Productos' },
            { href: category.path, label: category.name },
          ].map(({ href, label }) => (
            <li key={href} className="flex items-center gap-x-2">
              <a href={href} className="inline-flex items-center min-h-[32px] hover:text-white hover:underline underline-offset-4">
                {label}
              </a>
              <span aria-hidden="true">/</span>
            </li>
          ))}
          <li aria-current="page" className="min-w-0 max-w-full truncate text-white">
            {name}
          </li>
        </ol>
      </nav>

      <article className="wrap py-6 md:py-10 grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 lg:gap-14 items-start">
        <div className="border border-ink-200">
          <ProductPhoto page={page} large />
        </div>

        <div className="min-w-0">
          <h1 className="h1 text-navy-900 break-words">{name}</h1>
          {summary && <p className="body text-ink-500 mt-4 whitespace-pre-line break-words">{summary}</p>}
          <p className="body text-ink-500 mt-4 break-words">{sale}</p>

          <dl className="mt-6 border-t border-ink-200 text-sm">
            {facts.map(({ label, value }) => (
              <div key={label} className="flex gap-4 py-3 border-b border-ink-200">
                <dt className="w-24 flex-shrink-0 text-ink-500">{label}</dt>
                <dd className="min-w-0 font-medium text-ink-900 break-words">{value}</dd>
              </div>
            ))}
            <div className="flex gap-4 py-3 border-b border-ink-200">
              <dt className="w-24 flex-shrink-0 text-ink-500">Categoría</dt>
              <dd className="min-w-0 font-medium">
                <a href={category.path} className="text-navy-800 hover:underline underline-offset-2">
                  {category.name}
                </a>
              </dd>
            </div>
          </dl>

          <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-3">
            <AddToCart page={page} />
            <a
              href={whatsappUrl(SALES_WHATSAPP, `Hola, quiero consultar por este producto: ${name}\n${SITE_URL}${path}`)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost whitespace-nowrap !px-2"
            >
              <MessageCircle className="w-4 h-4" />
              Consultar por WhatsApp
            </a>
          </div>
          <p className="caption text-ink-500 mt-3">
            Te responderemos a la brevedad con disponibilidad y precios.
          </p>
        </div>
      </article>

      {similar.length > 0 && (
        <section className="pt-8 pb-10 md:pt-12 md:pb-14 border-t border-ink-200" aria-labelledby="parecidos">
          <div className="wrap">
            <h2 id="parecidos" className="h2 text-navy-900">
              Más en {category.name}
            </h2>
            {category.text && (
              <p className="text-sm leading-relaxed text-ink-500 mt-2 max-w-2xl">{category.text}</p>
            )}
            <ul className="mt-5 md:mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5 list-none">
              {similar.map((p) => (
                <li key={p.product.id}>
                  <ProductCard page={p} />
                </li>
              ))}
            </ul>
            <a href={category.path} className="btn btn-ghost mt-6">
              Ver todo en {category.name} <span className="arrow">→</span>
            </a>
          </div>
        </section>
      )}

      <StoreHelp />
    </main>
  );
};

export default Producto;
