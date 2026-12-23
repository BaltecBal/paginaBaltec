import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.tsx';
import { loadSnapshot } from './lib/catalog';
import { isStorePath, startRouter } from './lib/router';
import { storeOf, viewFor, writtenAs } from './lib/store';
import './index.css';

const path = startRouter();
const root = document.getElementById('root')!;
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// Every page comes written from the build and React takes over that HTML, with
// the same data it was written with. If it was written for another address (or
// in development, where there is none), it draws the page from scratch.
const start = async () => {
  const catalog = isStorePath(path) ? await loadSnapshot().catch(() => null) : null;
  const view = viewFor(path, catalog && storeOf(catalog));
  const taps = window.earlyTaps;
  window.earlyTaps = undefined;
  if (root.dataset.page === writtenAs(path, view)) {
    hydrateRoot(root, app);
    taps?.forEach((button) => button.click()); // from here on React attends every click
  } else {
    root.textContent = '';
    createRoot(root).render(app);
  }
};
void start();

// The site has no service worker. If a browser still has one registered for
// this origin from an older build of the domain, it would keep serving stale
// pages even after a hard reload — drop it.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker
    .getRegistrations()
    .then((regs) => regs.forEach((r) => r.unregister()))
    .catch(() => {});
}
