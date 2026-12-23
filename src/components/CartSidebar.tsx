import { useEffect, useRef } from 'react';
import { X, Trash2, Plus, Minus, MessageCircle, ShoppingCart } from 'lucide-react';
import { useCart } from '../lib/cart';
import { navigateProductos } from '../lib/router';

const VENTAS_WHATSAPP = '541149397144';

const buildWhatsAppUrl = (
  items: { name: string; quantity: number }[]
): string => {
  const totalUnits = items.reduce((sum, i) => sum + i.quantity, 0);
  const lines = [
    'Hola, me gustaría consultar por los siguientes productos del catálogo:',
    '',
    ...items.map((i) => `- ${i.name} (x${i.quantity})`),
    '',
    `Total: ${totalUnits} ${totalUnits === 1 ? 'unidad' : 'unidades'}.`,
  ];
  const text = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${VENTAS_WHATSAPP}?text=${text}`;
};

const CartSidebar = () => {
  const { items, count, totalUnits, isOpen, close, remove, setQuantity } = useCart();

  const closeRef = useRef<HTMLButtonElement>(null);

  // Move keyboard focus into the panel when it opens
  useEffect(() => {
    if (isOpen) closeRef.current?.focus({ preventScroll: true });
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, close]);

  // Lock body scroll when open
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={close}
        aria-hidden="true"
        className={`fixed inset-0 z-[60] bg-black/50 transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Carrito de cotización"
        className={`fixed top-0 right-0 z-[61] h-[100dvh] w-full sm:w-[400px] bg-white flex flex-col duration-300 ease-out ${
          isOpen
            ? 'translate-x-0 shadow-2xl transition-transform'
            : 'translate-x-full invisible transition-[transform,visibility]' // invisible: out of tab order
        }`}
      >
        {/* Header */}
        <header className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-ink-200 flex-shrink-0">
          <div>
            <h2 className="h2 text-navy-900">Tu carrito</h2>
            <p className="caption text-ink-500 mt-0.5">
              {count === 0
                ? 'Sin productos'
                : `${count} ${count === 1 ? 'producto' : 'productos'} · ${totalUnits} ${totalUnits === 1 ? 'unidad' : 'unidades'}`}
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            className="inline-flex items-center justify-center w-11 h-11 -mr-3 text-ink-800 hover:text-navy-800 hover:bg-ink-100 transition-colors"
            aria-label="Cerrar carrito"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center px-4 py-12">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
                style={{ background: 'var(--ink-100)' }}
              >
                <ShoppingCart className="w-7 h-7 text-ink-500" aria-hidden="true" />
              </div>
              <p className="h3 text-navy-900 mb-2">Tu carrito está vacío</p>
              <p className="body text-ink-500 max-w-xs">
                Agregá productos desde el catálogo para armar tu lista de cotización.
              </p>
              <button
                type="button"
                onClick={() => {
                  close();
                  navigateProductos();
                }}
                className="btn btn-primary mt-6"
              >
                Ver productos <span className="arrow">→</span>
              </button>
            </div>
          ) : (
            <ul className="list-none divide-y divide-ink-200 -my-4">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="py-4"
                >
                  <div className="flex-1 min-w-0">
                    <h3 className="text-[15px] font-semibold text-navy-900 break-words leading-snug">{item.name}</h3>
                    {item.shortDesc && (
                      <p className="caption text-ink-500 line-clamp-2 mt-1">{item.shortDesc}</p>
                    )}

                    <div className="mt-3 flex items-center justify-between gap-2">
                      {/* Quantity stepper */}
                      <div className="inline-flex items-center border border-ink-200">
                        <button
                          type="button"
                          onClick={() => setQuantity(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="inline-flex items-center justify-center w-10 h-10 text-ink-800 hover:text-navy-800 hover:bg-ink-100 disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors"
                          aria-label={`Disminuir cantidad de ${item.name}`}
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span
                          className="inline-flex items-center justify-center min-w-[44px] h-10 font-mono text-base text-navy-900 border-x border-ink-200"
                          aria-label={`Cantidad actual: ${item.quantity}`}
                        >
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= 99}
                          className="inline-flex items-center justify-center w-10 h-10 text-ink-800 hover:text-navy-800 hover:bg-ink-100 disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors"
                          aria-label={`Aumentar cantidad de ${item.name}`}
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Remove */}
                      <button
                        type="button"
                        onClick={() => remove(item.id)}
                        className="inline-flex items-center justify-center w-10 h-10 text-ink-500 hover:text-accent hover:bg-ink-100 transition-colors"
                        aria-label={`Quitar ${item.name} del carrito`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer — sticky CTA */}
        {items.length > 0 && (
          <footer className="border-t border-ink-200 px-5 sm:px-6 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] flex-shrink-0 bg-white">
            <a
              href={buildWhatsAppUrl(items.map((i) => ({ name: i.name, quantity: i.quantity })))}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary w-full justify-center"
              style={{ minHeight: '48px' }}
              onClick={close}
            >
              <MessageCircle className="w-4 h-4" />
              Consultar por WhatsApp
            </a>
            <p className="caption text-ink-500 text-center mt-3">
              Te responderemos a la brevedad con disponibilidad y precios.
            </p>
          </footer>
        )}
      </aside>
    </>
  );
};

export default CartSidebar;
