import { createDrawing, REST } from './dibujo';

/** Floating is slow: at rest it is drawn every 32 ms, not on every frame. */
const AT_REST_MS = 32;
/** Degrees it turns while it crosses the screen. */
const WITH_SCROLL = 80;

/**
 * Puts the 3D sensor in the canvas and lets the visitor turn it. It stays in its
 * place and only works while it is on the screen. Resolves once it is drawn.
 */
export const mountSensor = async (canvas: HTMLCanvasElement): Promise<() => void> => {
  const drawing = await createDrawing(canvas);

  let frame = 0;
  let drawn = 0;
  /** Milliseconds it has been seen: hidden, it neither floats nor blinks. */
  let life = 0;
  let onScreen = true;
  /** What the visitor turned it, and the speed it was left with. */
  const hand = { turn: 0, tilt: 0, speed: 0, x: 0, y: 0, at: 0, held: false };

  /** Coming up from below, in the middle of the screen, leaving by the top: -0.5, 0, 0.5. */
  let passed = 0;
  const passing = () => {
    const { top, height } = canvas.getBoundingClientRect();
    return Math.min(Math.max((innerHeight - top) / (innerHeight + height), 0), 1) - 0.5;
  };

  const draw = () =>
    drawing.draw({ turn: REST.turn + hand.turn + passed * WITH_SCROLL, tilt: REST.tilt + hand.tilt, time: life / 1000 });

  const onFrame = (now: number) => {
    frame = 0;
    wake();
    const elapsed = Math.min(now - drawn, 100);
    const before = passed;
    passed = passing();
    if (passed === before && !hand.held && Math.abs(hand.speed) < 0.01 && elapsed < AT_REST_MS) return;
    drawn = now;
    life += elapsed;
    if (!hand.held) {
      hand.turn += hand.speed * elapsed;
      hand.speed *= Math.exp(-elapsed / 350);
      hand.tilt *= Math.exp(-elapsed / 400); // it straightens up by itself
    }
    draw();
  };

  function wake() {
    if (!frame && onScreen && !document.hidden) frame = requestAnimationFrame(onFrame);
  }
  const rest = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };

  const listeners = new AbortController();
  const { signal } = listeners;
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    Object.assign(hand, { x: e.clientX, y: e.clientY, at: e.timeStamp, speed: 0, held: true });
  }, { signal });
  canvas.addEventListener('pointermove', (e) => {
    if (!hand.held) return;
    const moved = (e.clientX - hand.x) * 0.5;
    hand.turn += moved;
    hand.tilt = Math.min(Math.max(hand.tilt + (e.clientY - hand.y) * 0.3, -50), 50);
    hand.speed = moved / Math.max(e.timeStamp - hand.at, 8);
    Object.assign(hand, { x: e.clientX, y: e.clientY, at: e.timeStamp });
  }, { signal });
  const letGo = (e: PointerEvent) => {
    if (e.timeStamp - hand.at > 80) hand.speed = 0; // it was held still before letting go
    hand.held = false;
  };
  canvas.addEventListener('pointerup', letGo, { signal });
  canvas.addEventListener('pointercancel', letGo, { signal });
  document.addEventListener('visibilitychange', () => (document.hidden ? rest() : wake()), { signal });

  const seen = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) wake();
    else rest();
  });
  seen.observe(canvas);
  const resized = new ResizeObserver(() => {
    if (!canvas.clientWidth) return;
    drawing.fit(canvas.clientWidth, Math.min(Math.max(window.devicePixelRatio, 1.5), 2)); // edges stay smooth on a plain screen
    draw(); // changing the size leaves the canvas empty
  });
  resized.observe(canvas);

  const unmount = () => {
    listeners.abort();
    seen.disconnect();
    resized.disconnect();
    onScreen = false;
    rest();
    drawing.dispose();
    delete canvas.dataset.ready; // back to the picture
  };
  canvas.addEventListener('webglcontextlost', unmount, { signal, once: true });

  await new Promise(requestAnimationFrame);
  canvas.dataset.ready = '';
  return unmount;
};
