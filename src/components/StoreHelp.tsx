import { MessageCircle } from 'lucide-react';
import { OFFICE_WHATSAPP, whatsappUrl } from '../lib/site';

/** Slim closing strip of the store pages. */
const StoreHelp = () => (
  <section className="py-10" style={{ background: 'var(--navy-900)' }}>
    <div className="wrap flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <p className="text-white/80">
        ¿No encuentra lo que busca? <span className="text-white font-medium">Tenemos más opciones.</span>
      </p>
      <a
        href={whatsappUrl(OFFICE_WHATSAPP, 'Hola, necesito un producto que no encuentro en el catálogo.')}
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn-light self-start sm:self-auto"
      >
        <MessageCircle className="w-4 h-4" />
        Consultar por WhatsApp
      </a>
    </div>
  </section>
);

export default StoreHelp;
