import { useState } from 'react';
import { Plus, Minus, Trash2 } from 'lucide-react';
import { CategoryIcon } from './CategoryIcon';
import type { Product } from '../data/products';
import { useCart } from '../lib/cart';

interface ProductCardProps {
  product: Product;
  /** Category slug for the placeholder icon. Falls back to sniffing the
   * bundled data's id prefixes when absent. */
  categoryId?: string;
}

const categoryFromId = (id: string): string => {
  if (id.startsWith('borneras')) return 'borneras';
  if (id.startsWith('caja-conexion') || id.startsWith('cubre-cap')) return 'cajas';
  if (id.startsWith('cap')) return 'capacitores';
  if (id.startsWith('imp')) return 'impulsores';
  if (id.startsWith('turb')) return 'turbinas';
  if (id.startsWith('vent')) return 'ventiladores';
  return 'cajas';
};

const stepBtn =
  'items-center justify-center w-10 flex-shrink-0 text-navy-800 hover:bg-ink-100 disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors';

/**
 * Every card has the same skeleton, whatever the product brings: a 4:3 photo
 * tile, room for two lines of name plus two of description, and a 44px action
 * row pinned to the bottom. Photos come from the stock panel in any
 * proportion, so the tile uses `object-contain`: the whole piece is always
 * visible. Never switch it to `cover`, it crops the product.
 */
const ProductCard = ({ product, categoryId }: ProductCardProps) => {
  const { items, add, remove, setQuantity } = useCart();
  const cartItem = items.find((i) => i.id === product.id);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showPhoto = !!product.image && product.image !== failedSrc;

  return (
    <article
      className={`group relative flex flex-col h-full bg-white border transition-[border-color,box-shadow] duration-200 hover:border-navy-800 hover:shadow-[0_12px_32px_-12px_rgba(20,45,99,0.25)] ${
        cartItem ? 'border-navy-800' : 'border-ink-200'
      }`}
    >
      <div
        className={`relative aspect-[4/3] border-b border-ink-200 ${showPhoto ? 'bg-white' : 'bg-ink-50'}`}
      >
        {showPhoto ? (
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            decoding="async"
            onError={() => setFailedSrc(product.image ?? null)}
            className="absolute inset-0 w-full h-full object-contain p-2 sm:p-3"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-navy-800">
            <CategoryIcon
              categoryId={categoryId ?? categoryFromId(product.id)}
              className="w-14 h-14 sm:w-16 sm:h-16"
            />
          </div>
        )}
        {cartItem && (
          <span className="sr-only">En tu carrito</span>
        )}
      </div>

      <div className="flex flex-col flex-1 p-3 sm:p-4">
        {/* Two lines of name + two of description, so rows match each other
            too. The clamped <p> must not grow itself: stretched past its
            clamp, the hidden lines show below the ellipsis. */}
        <div className="min-h-[4.85rem] sm:min-h-[5.4rem]">
          <h3 className="text-sm sm:text-base font-semibold leading-snug sm:leading-snug text-navy-900 break-words">
            {product.name}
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
          {cartItem ? (
            <div className="flex gap-1">
              <div className="flex flex-1 min-w-0 h-11 border border-navy-800">
                {/* On phones there is no room for a separate bin, so at one
                    unit the minus becomes "quitar". */}
                {cartItem.quantity === 1 && (
                  <button
                    type="button"
                    onClick={() => remove(product.id)}
                    className={`inline-flex sm:hidden ${stepBtn}`}
                    aria-label={`Quitar ${product.name} del carrito`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setQuantity(product.id, cartItem.quantity - 1)}
                  disabled={cartItem.quantity <= 1}
                  className={`${cartItem.quantity === 1 ? 'hidden sm:inline-flex' : 'inline-flex'} ${stepBtn}`}
                  aria-label={`Disminuir cantidad de ${product.name}`}
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="flex flex-1 items-center justify-center font-mono text-base text-navy-900 border-x border-navy-800">
                  <span className="sr-only">Cantidad en carrito: </span>
                  {cartItem.quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity(product.id, cartItem.quantity + 1)}
                  disabled={cartItem.quantity >= 99}
                  className={`inline-flex ${stepBtn}`}
                  aria-label={`Aumentar cantidad de ${product.name}`}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => remove(product.id)}
                className="hidden sm:inline-flex items-center justify-center w-10 h-11 flex-shrink-0 text-ink-500 hover:text-accent hover:bg-ink-100 transition-colors"
                aria-label={`Quitar ${product.name} del carrito`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() =>
                add({ id: product.id, name: product.name, shortDesc: product.shortDesc })
              }
              className="btn btn-primary w-full whitespace-nowrap !px-2"
              aria-label={`Agregar ${product.name} al carrito`}
            >
              <Plus className="w-4 h-4 flex-shrink-0" />
              <span>
                Agregar<span className="hidden sm:inline"> al carrito</span>
              </span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
