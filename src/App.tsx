import { useEffect, useLayoutEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import HomeStore from './components/HomeStore';
import Problems from './components/Problems';
import Services from './components/Services';
import About from './components/About';
import FAQ from './components/FAQ';
import Clients from './components/Clients';
import GoogleReviews from './components/GoogleReviews';
import Contact from './components/Contact';
import Footer from './components/Footer';
import WhatsAppFAB from './components/WhatsAppFAB';
import Productos from './components/Productos';
import Producto from './components/Producto';
import NoEncontrado from './components/NoEncontrado';
import CartSidebar from './components/CartSidebar';
import CartBanner from './components/CartBanner';
import ErrorBoundary from './components/ErrorBoundary';
import Nuevo from './nuevo/Nuevo';
import { NAV as NUEVO_NAV } from './nuevo/nav';
import { ToastProvider } from './components/ui/Toast';
import { CartProvider } from './lib/cart';
import { useStore, type CatalogStatus } from './lib/catalog';
import { applyHead, headFor } from './lib/head';
import { useRoute, isStorePath, navigate, settleScroll, withQuery } from './lib/router';
import { viewFor, type View } from './lib/store';

const Page = ({ view, status }: { view: View; status: CatalogStatus }) => {
  switch (view.kind) {
    case 'home':
      return (
        <main className="outline-none" tabIndex={-1}>
          <Hero />
          <Services />
          <Problems />
          <HomeStore />
          <About />
          <GoogleReviews />
          <Clients />
          <Contact />
          <FAQ />
        </main>
      );
    case 'nuevo':
      return <Nuevo />;
    case 'store':
      return <Productos store={view.store} active={null} />;
    case 'category':
      return <Productos store={view.store} active={view} />;
    case 'product':
      return <Producto key={view.path} page={view} />;
    default:
      return <NoEncontrado view={view} status={status} />;
  }
};

// The server has no layout to measure, and React complains if it is asked to.
const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function App() {
  const { path, q, nav } = useRoute();
  const { store, before, status } = useStore(isStorePath(path));
  const view = viewFor(path, store, before);
  const isNuevo = view.kind === 'nuevo'; // brings its own contact and footer

  useBrowserLayoutEffect(settleScroll, [nav]);
  useEffect(() => applyHead(headFor(viewFor(path, store, before), status)), [path, store, before, status]);

  // A product that changed address (moved category, or gained a twin): once the
  // live catalog confirms it is not here, go where it is now. The old id of a
  // category is known beforehand.
  const movedTo =
    view.kind === 'missing' && (status !== 'loading' || view.what === 'category') ? view.movedTo : null;
  useEffect(() => {
    if (movedTo) navigate(withQuery(movedTo, q), { replace: true });
  }, [movedTo, q]);

  return (
    <ErrorBoundary>
      <ToastProvider>
        <CartProvider>
          <div className="bg-paper min-h-screen">
            <Header items={isNuevo ? NUEVO_NAV : undefined} />
            <Page view={view} status={status} />
            {!isNuevo && <Footer />}
            {!isNuevo && <WhatsAppFAB />}
            <CartSidebar />
            <CartBanner />
          </div>
        </CartProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;
