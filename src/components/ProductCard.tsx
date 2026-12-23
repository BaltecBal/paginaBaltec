import type { ProductPage } from '../lib/store';
import { useCart } from '../lib/cart';
import AddToCart from './AddToCart';
import ProductPhoto from './ProductPhoto';

/**
 * Every card has the same skeleton, whatever the product brings: a 4:3 photo
 * tile, room for two lines of name plus two of description, and a 44px action
 * row pinned to the bottom. Photo and name are links to the product's page.
 */
const ProductCard = ({ page }: { page: ProductPage }) => {
  const { items } = useCart();
  const { product, path } = page;
  const inCart = items.some((i) => i.id === product.id);
  // "115x16" alone says nothing to someone who hears it as a link: the words of
  // the full name that are not in sight go along.
  const shown = product.name.toLowerCase().split(/\s+/);
  const unseen = page.name.split(' ').filter((w) => !shown.includes(w.toLowerCase()));

  return (
    <article
      className={`group relative flex flex-col h-full bg-white border transition-[border-color,box-shadow] duration-200 hover:border-navy-800 hover:shadow-[0_12px_32px_-12px_rgba(20,45,99,0.25)] ${
        inCart ? 'border-navy-800' : 'border-ink-200'
      }`}
    >
      {/* Same destination as the name: out of the tab order, not read twice. */}
      <a href={path} tabIndex={-1} aria-hidden="true" className="block">
        <ProductPhoto page={page} />
      </a>

      <div className="flex flex-col flex-1 p-3 sm:p-4">
        {/* Two lines of name + two of description, so rows match each other
            too. The clamped <p> must not grow itself: stretched past its
            clamp, the hidden lines show below the ellipsis. */}
        <div className="min-h-[4.85rem] sm:min-h-[5.4rem]">
          <h3 className="text-sm sm:text-base font-semibold leading-snug sm:leading-snug text-navy-900 break-words">
            <a href={path} className="hover:underline underline-offset-2">
              {product.name}
              {unseen.length > 0 && <span className="sr-only"> {unseen.join(' ')}</span>}
            </a>
          </h3>
          {product.shortDesc && (
            <p className="mt-1.5 text-xs sm:text-[13px] leading-snug sm:leading-snug text-ink-500 line-clamp-3">
              {product.shortDesc}
            </p>
          )}
        </div>
        {product.tipo && (
          <p className="mt-2 text-[11px] sm:text-xs font-medium uppercase tracking-[0.12em] text-accent">
            {product.tipo}
          </p>
        )}

        <div className="mt-auto pt-3 sm:pt-4">
          {inCart && <span className="sr-only">En tu carrito</span>}
          <AddToCart page={page} compact />
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
