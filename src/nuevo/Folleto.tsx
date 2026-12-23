import { useState } from 'react';
import { OFFICE_WHATSAPP, whatsappUrl } from '../lib/site';
import Curva from './Curva';
import Sensor from './Sensor';

/** What it does, as the panel's code has it (convex/sensores); the contract (convex/abonos) includes installing it, not the repair. */
const FACTS = ['Mide cada 10 minutos', 'Aprende lo normal de tu máquina', 'Lo instalamos y cotizamos la reparación'];

const SAVINGS = [
  { what: 'Tiempo', before: 'Parada de golpe', after: 'Parada programada' },
  { what: 'Dinero', before: 'Reparación de urgencia', after: 'Mantenimiento preventivo' },
  { what: 'Máquina', before: 'Eje arruinado', after: 'Rodamiento cambiado a tiempo' },
];

const money = (n: number) => Math.round(n).toLocaleString('es-AR');
/** What is typed, with its points: "1200000,5" is "1.200.000,5". */
const tidy = (text: string, max: number) => {
  const [whole, ...cents] = text.replace(/[^\d,]/g, '').split(',');
  const points = whole.slice(0, max).replace(/\B(?=(\d{3})+$)/g, '.');
  return cents.length ? `${points},${cents.join('').slice(0, 2)}` : points;
};
const valueOf = (text: string) => Number(text.replace(/\./g, '').replace(',', '.')) || 0;

/** A sentence to fill in: what one breakdown costs, with the visitor's own numbers. */
const Cost = () => {
  const [perHour, setPerHour] = useState('500.000');
  const [hours, setHours] = useState('8');
  const field = (label: string, value: string, max: number, set: (text: string) => void) => (
    <input
      type="text"
      inputMode="decimal"
      autoComplete="off"
      aria-label={label}
      value={value}
      onChange={({ target }) => {
        const after = target.value.length - (target.selectionStart ?? 0);
        // Hours have no thousands: there, a point is a comma.
        target.value = tidy(max > 3 ? target.value : target.value.replace('.', ','), max);
        // The cursor stays where it was, and never behind a point: deleting would do nothing.
        let at = Math.max(target.value.length - after, 0);
        if (target.value[at - 1] === '.') at -= 1;
        target.setSelectionRange(at, at);
        set(target.value);
      }}
      style={{ width: `${Math.max(value.length, 1) + 0.6}ch` }}
    />
  );

  return (
    <div className="cuenta">
      <p>
        Si una hora parada te cuesta <span>${field('Costo de una hora parada, en pesos', perHour, 9, setPerHour)}</span> y la
        rotura te frena <span>{field('Horas de parada', hours, 3, setHours)} horas</span>, perdés{' '}
        <output>${money(valueOf(perHour) * valueOf(hours))}</output>
      </p>
    </div>
  );
};

/** The sensor as a leaflet: the problem, what changes, and what a breakdown costs. */
const Folleto = () => (
  <section id="sensor" className="section">
    <div className="wrap">
      <div className="folleto">
        <div className="tapa">
          <p className="eyebrow">Sensor de vibraciones inalámbrico</p>
          <h2 className="text-navy-900">No pierdas más dinero por máquinas rotas.</h2>
          <p className="body-lg">Para mantenimiento preventivo: si un extractor o una bomba vibra distinto, el sensor nos avisa.</p>
          <a
            href={whatsappUrl(OFFICE_WHATSAPP, 'Hola, quiero consultar por los sensores de vibración. Máquina: ')}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
          >
            Consultar por el sensor <span className="arrow">→</span>
          </a>
          <ul>
            {FACTS.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
        </div>

        <div className="interior">
          <Curva />
          <Sensor />
        </div>

        <ul className="cambia">
          {SAVINGS.map(({ what, before, after }) => (
            <li key={what}>
              <span className="eyebrow">{what}</span>
              <s>{before}</s>
              <strong>{after}</strong>
            </li>
          ))}
        </ul>

        <Cost />
      </div>
      <p className="nota text-ink-500">
        Servicio nuevo. Modelo 3D y curva de ejemplo, con los límites de nuestro panel para una máquina
        mediana sobre base rígida (ISO 20816-3). El sensor no garantiza que la máquina no se rompa.
      </p>
    </div>
  </section>
);

export default Folleto;
