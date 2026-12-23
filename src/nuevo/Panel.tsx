import { useRef, useState, type KeyboardEvent } from 'react';

const TABS = [
  { id: 'trabajos', label: 'Trabajos', alt: 'Lista de trabajos del panel, con el paso en que está cada uno.' },
  { id: 'informes', label: 'Informes', alt: 'Lista de informes de balanceo del panel, cada uno con su PDF.' },
  { id: 'facturas', label: 'Facturas', alt: 'Lista de facturas del panel, pagadas y a pagar, con los importes tapados.' },
  {
    id: 'mediciones',
    label: 'Mediciones',
    alt: 'Curva de vibración de 30 días: la de la turbina sube al final y pasa el límite de peligro.',
  },
];

/** The customer's panel: four words and one screenshot at a time. */
const Panel = () => {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: KeyboardEvent) => {
    const last = TABS.length - 1;
    const next = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <section id="panel" className="section bg-navy-900 text-white border-t border-white/15">
      <div className="wrap flex flex-col items-center">
        <h2 className="display-3 text-center">Tu servicio, en un panel.</h2>
        <div role="tablist" aria-label="Partes del panel" className="pestanas" onKeyDown={onKeyDown}>
          {TABS.map(({ id, label }, i) => (
            <button
              key={id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`panel-${id}`}
              aria-selected={i === active}
              aria-controls={`captura-${id}`}
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
            >
              {label}
            </button>
          ))}
        </div>
        {TABS.map(({ id, alt }, i) => (
          <div key={id} role="tabpanel" id={`captura-${id}`} aria-labelledby={`panel-${id}`} hidden={i !== active} className="captura">
            <img src={`/folleto/panel/panel-${id}.webp`} alt={alt} width={824} height={636} loading="lazy" decoding="async" />
          </div>
        ))}
        <p className="nota text-white/70">En preparación. Datos de ejemplo.</p>
      </div>
    </section>
  );
};

export default Panel;
