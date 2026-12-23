import { useLayoutEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import Problems from './components/Problems';
import Services from './components/Services';
import About from './components/About';
import FAQ from './components/FAQ';
import Clients from './components/Clients';
import GoogleReviews from './components/GoogleReviews';
import Contact from './components/Contact';
import Footer from './components/Footer';
import WhatsAppFAB from './components/WhatsAppFAB';
import SEOHead from './components/SEOHead';
import Productos from './components/Productos';
import CartSidebar from './components/CartSidebar';
import CartBanner from './components/CartBanner';
import ErrorBoundary from './components/ErrorBoundary';
import { ToastProvider } from './components/ui/Toast';
import { CartProvider } from './lib/cart';
import { useRoute, isStorePath, settleScroll } from './lib/router';

function App() {
  const { path, nav } = useRoute();
  useLayoutEffect(settleScroll, [nav]);

  return (
    <ErrorBoundary>
      <ToastProvider>
        <CartProvider>
          <SEOHead />
          <div className="bg-paper min-h-screen">
            <Header />
            {isStorePath(path) ? (
              <Productos categoryId={path.split('/')[2] || null} />
            ) : (
              <>
                <Hero />
                <Services />
                <Problems />
                <About />
                <GoogleReviews />
                <Clients />
                <Contact />
                <FAQ />
              </>
            )}
            <Footer />
            <WhatsAppFAB />
            <CartSidebar />
            <CartBanner />
          </div>
        </CartProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;
