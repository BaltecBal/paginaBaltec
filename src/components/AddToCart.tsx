import { Plus, Minus, Trash2 } from 'lucide-react';
import type { ProductPage } from '../lib/store';
import { useCart } from '../lib/cart';

const stepBtn =
  'items-center justify-center w-10 flex-shrink-0 text-navy-800 hover:bg-ink-100 disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors';

/** "Agregar" and, once it is in the cart, the quantity. Same 44px row always. */
const AddToCart = ({ page, compact = false }: { page: ProductPage; compact?: boolean }) => {
  const { items, add, remove, setQuantity } = useCart();
  const { product, name } = page;
  const cartItem = items.find((i) => i.id === product.id);

  if (!cartItem) {
    return (
      <button
        type="button"
        onClick={() => add({ id: product.id, name, shortDesc: product.shortDesc })}
        className="btn btn-primary w-full whitespace-nowrap !px-2"
        aria-label={`Agregar ${name} al carrito`}
      >
        <Plus className="w-4 h-4 flex-shrink-0" />
        <span>
          Agregar<span className={compact ? 'hidden sm:inline' : undefined}> al carrito</span>
        </span>
      </button>
    );
  }

  return (
    <div className="flex gap-1">
      <div className="flex flex-1 min-w-0 h-11 border border-navy-800">
        {/* On phones there is no room for a separate bin, so at one
            unit the minus becomes "quitar". */}
        {cartItem.quantity === 1 && (
          <button
            type="button"
            onClick={() => remove(product.id)}
            className={`inline-flex sm:hidden ${stepBtn}`}
            aria-label={`Quitar ${name} del carrito`}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
        <button
          type="button"
          onClick={() => setQuantity(product.id, cartItem.quantity - 1)}
          disabled={cartItem.quantity <= 1}
          className={`${cartItem.quantity === 1 ? 'hidden sm:inline-flex' : 'inline-flex'} ${stepBtn}`}
          aria-label={`Disminuir cantidad de ${name}`}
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
          aria-label={`Aumentar cantidad de ${name}`}
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
      <button
        type="button"
        onClick={() => remove(product.id)}
        className="hidden sm:inline-flex items-center justify-center w-10 h-11 flex-shrink-0 text-ink-500 hover:text-accent hover:bg-ink-100 transition-colors"
        aria-label={`Quitar ${name} del carrito`}
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
};

export default AddToCart;
