import { useEffect, useRef } from 'react';

const savesData = () =>
  !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

/**
 * The sensor, floating in its place. The picture comes first; the 3D one, in a
 * file apart, is asked for when the visitor gets close, and takes its place. The
 * picture stays if 3D cannot or should not run (no WebGL, data saver, reduced
 * motion, a failed download).
 */
const Sensor = () => {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!el || calm.matches || savesData()) return;
    let gone = false;
    let unmount = () => {};
    const near = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        try {
          const { mountSensor } = await import('./sensor/montar');
          if (!gone) unmount = await mountSensor(el);
          if (gone) unmount();
        } catch {
          // The picture is already there.
        }
      },
      { rootMargin: '900px 0px' },
    );
    near.observe(el);
    const stop = () => {
      gone = true;
      near.disconnect();
      unmount();
    };
    calm.addEventListener('change', stop, { once: true });
    return () => {
      calm.removeEventListener('change', stop);
      stop();
    };
  }, []);

  return (
    <div className="sensor">
      <canvas ref={canvas} aria-hidden="true" />
      <img
        src="/folleto/sensor/espera.webp"
        alt="Sensor de vibración Baltec."
        width={1000}
        height={1000}
        loading="lazy"
        decoding="async"
        draggable={false}
      />
    </div>
  );
};

export default Sensor;
