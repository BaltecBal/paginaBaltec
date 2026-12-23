import { useCart, MIN_ITEMS_FOR_BANNER } from '../lib/cart';

const WhatsAppFAB = () => {
  const { count } = useCart();
  const aboveBanner = count >= MIN_ITEMS_FOR_BANNER;

  const handleClick = () => {
    const phoneNumber = '5491535744732';
    const message = encodeURIComponent('Hola quiero hacer una consulta.');
    window.open(`https://wa.me/${phoneNumber}?text=${message}`, '_blank');
  };

  return (
    <button
      onClick={handleClick}
      className={`fixed right-4 md:right-8 w-14 h-14 md:w-[60px] md:h-[60px] rounded-full flex items-center justify-center z-50 transition-transform duration-200 hover:scale-110 will-change-transform ${
        aboveBanner
          ? 'bottom-[calc(4.5rem+env(safe-area-inset-bottom))]'
          : 'bottom-[calc(1rem+env(safe-area-inset-bottom))] md:bottom-[calc(2rem+env(safe-area-inset-bottom))]'
      }`}
      style={{ background: 'var(--whatsapp)', boxShadow: '-3px 2px 10px rgba(0,0,0,0.35)' }}
      aria-label="Contactar por WhatsApp"
    >
      <img
        src="/icons/whatsapp-logo.svg"
        alt="WhatsApp"
        className="w-8 h-8"
        style={{ filter: 'invert(1)' }}
      />
    </button>
  );
};

export default WhatsAppFAB;
