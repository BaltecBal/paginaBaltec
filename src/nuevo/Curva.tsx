import { useEffect, useRef } from 'react';

/* The limits of the panel (convex/sensores/vibracion.ts, LIMITES_ISO.g2_rigida):
   ISO 20816-3 for a machine of 15 to 300 kW on a rigid base, in mm/s. */
const ZONES = [
  { name: 'Bien', from: 0 },
  { name: 'Aceptable', from: 1.4 },
  { name: 'Atención', from: 2.8 },
  { name: 'Peligro', from: 4.5 },
];
const TOP = 8.4;
const STEP = 0.5;
const BREAKS = 90;

/* An example of a machine on its way to break: steady at 1.1 mm/s, then growing. */
const speedAt = (x: number) =>
  1.1 +
  0.09 * Math.sin(x * 0.7) +
  0.07 * Math.sin(x * 1.9 + 1) +
  0.05 * Math.sin(x * 4.3) +
  5.8 * Math.max(0, (x - 28) / (BREAKS - 28)) ** 1.85;

const xs = Array.from({ length: BREAKS / STEP + 1 }, (_, i) => i * STEP);
/** Where it goes into "Atención": the panel warns there. */
const WARNS = xs.find((x) => speedAt(x) >= ZONES[2].from) ?? BREAKS;
const up = (speed: number) => (100 * speed) / TOP;
const point = (x: number) => `${x} ${(100 - up(speedAt(x))).toFixed(2)}`;
const LINE = `M${xs.map(point).join('L')}`;
const MARGIN = `M${WARNS} 100L${xs.filter((x) => x >= WARNS).map(point).join('L')}V100Z`;
const at = (x: number) => ({ left: `${x}%`, bottom: `${up(speedAt(x)).toFixed(2)}%` });
const decimal = (n: number) => n.toFixed(1).replace('.', ',');

const DRAWN_IN_MS = 3200;

/**
 * What the sensor sees: the vibration goes up, it warns, and there is time to
 * repair before the breakdown. It is drawn once, when it comes on the screen;
 * with reduced motion, on paper, without JavaScript, or if the page opens right
 * there, it is just there.
 */
const Curva = () => {
  const figure = useRef<HTMLElement>(null);
  const head = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = figure.current;
    const line = el?.querySelector('svg');
    const dot = head.current;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!el || !line || !dot || calm.matches) return;
    let frame = 0;
    let before = 0;
    let x = 100;
    const show = () => {
      const here = Math.min(x, BREAKS);
      line.style.clipPath = `inset(0 ${100 - x}% 0 0)`;
      Object.assign(dot.style, at(here));
      dot.firstElementChild!.textContent = decimal(speedAt(here));
      el.dataset.step = x < WARNS ? 'mide' : x < BREAKS ? 'avisa' : 'rompe';
    };
    const draw = (now: number) => {
      // If the browser stops for a while, the line waits instead of jumping.
      x = Math.min(x + (100 * Math.min(now - before, 50)) / DRAWN_IN_MS, 100);
      before = now;
      show();
      if (x < 100) frame = requestAnimationFrame(draw);
    };
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          seen.disconnect();
          if (x < 100) frame = requestAnimationFrame(draw);
        } else {
          x = 0;
          show();
        }
      },
      { threshold: 0.5 },
    );
    seen.observe(el.querySelector('.zona-0')!); // the line starts there, at the bottom
    const stop = () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
    };
    const finish = () => {
      stop();
      x = 100;
      show();
    };
    calm.addEventListener('change', finish);
    window.addEventListener('beforeprint', finish);
    return () => {
      stop();
      calm.removeEventListener('change', finish);
      window.removeEventListener('beforeprint', finish);
    };
  }, []);

  return (
    <figure
      ref={figure}
      className="curva"
      data-step="rompe"
      role="img"
      aria-label="Ejemplo: la vibración de una máquina sube, el sensor avisa a los 2,8 milímetros por segundo y queda tiempo para reparar antes de que se rompa."
    >
      {ZONES.map(({ name, from }, i) => (
        <div
          key={name}
          className={`zona zona-${i}`}
          style={{ bottom: `${up(from)}%`, height: `${up((ZONES[i + 1]?.from ?? TOP) - from)}%` }}
        >
          <span>{name}</span>
          {from > 0 && <span>{decimal(from)}</span>}
        </div>
      ))}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <linearGradient id="curva-color" gradientUnits="userSpaceOnUse" x1="0" y1={100 - up(7)} x2="0" y2={100 - up(1.2)}>
            <stop offset="0" stopColor="#FF7A54" />
            <stop offset="0.45" stopColor="#FFC65C" />
            <stop offset="1" stopColor="#5BE38A" />
          </linearGradient>
        </defs>
        <path className="margen" d={MARGIN} />
        <path className="linea" d={LINE} vectorEffect="non-scaling-stroke" />
      </svg>
      <p className="tiempo" style={{ left: `${WARNS}%`, right: `${100 - BREAKS}%` }}>
        Tiempo para reparar
      </p>
      <div className="hito avisa" style={at(WARNS)}>
        <span>El sensor avisa</span>
      </div>
      <div className="hito rompe" style={at(BREAKS)}>
        <span>Se rompe</span>
      </div>
      <div ref={head} className="mide">
        <b />
      </div>
      <small className="unidad">
        Ejemplo: <span>vibración en mm/s</span>
      </small>
    </figure>
  );
};

export default Curva;
