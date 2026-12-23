import About from '../components/About';
import Clients from '../components/Clients';
import Contact from '../components/Contact';
import GoogleReviews from '../components/GoogleReviews';
import Hero from '../components/Hero';
import ProductPhoto from '../components/ProductPhoto';
import Services from '../components/Services';
import { homeCategories } from '../data/home-categories';
import { STORE_PATH } from '../lib/router';
import Folleto from './Folleto';
import Panel from './Panel';

/**
 * /nuevo: what may take the place of the home. Services, about, reviews, clients and
 * contact are the very sections of the home, in its order. New are the sensor, the
 * panel and the strip of products, with few words on purpose. Repairs come first,
 * the sensor is an extra, and what it does is what the panel's code does: nothing
 * is made up.
 */
const Nuevo = () => (
  <div className="nuevo">
    <main className="outline-none" tabIndex={-1}>
      <Hero lead="Reparación y balanceo de equipos rotativos, en taller o en tu planta." />

      <Services />

      <Folleto />

      <Panel />

      <section id="tienda" className="section bg-white">
        <div className="wrap flex flex-wrap items-center justify-between gap-6">
          <h2 className="display-3 text-navy-900">Repuestos</h2>
          <a href={STORE_PATH} className="btn btn-ghost">
            Ir a la tienda <span className="arrow">→</span>
          </a>
        </div>
        <ul className="tira" tabIndex={0} aria-label="Productos">
          {homeCategories.map(({ id, sample: { name, path, image } }) => (
            <li key={id}>
              <a href={path}>
                <ProductPhoto page={{ name, product: { image }, category: { id } }} />
                <span>{name}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <About />

      <GoogleReviews />

      <Clients />

      <Contact />
    </main>
  </div>
);

export default Nuevo;
