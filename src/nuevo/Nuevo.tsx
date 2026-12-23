import GoogleReviews from '../components/GoogleReviews';
import Hero from '../components/Hero';
import ProductPhoto from '../components/ProductPhoto';
import { homeCategories } from '../data/home-categories';
import reviews from '../data/reviews.json';
import { STORE_PATH } from '../lib/router';
import { OFFICE_WHATSAPP, whatsappUrl } from '../lib/site';
import Folleto from './Folleto';
import Panel from './Panel';

const SERVICES = [
  { photo: 'extractor', name: 'Extractores e inyectores', alt: 'Extractor centrífugo en su base, con el eje y el rodamiento a la vista.' },
  { photo: 'uta', name: 'Unidades de tratamiento de aire', alt: 'Sala con unidades de tratamiento de aire, una con la turbina a la vista.' },
  { photo: 'bombas-agua', name: 'Bombas de agua', alt: 'Sala de máquinas con cañerías y equipos de bombeo.' },
  { photo: 'molinos', name: 'Molinos industriales', alt: 'Molinos industriales en línea, con sus motores.' },
  { photo: 'laser', name: 'Alineación láser', alt: 'Alineación láser de dos ejes, con los equipos montados y la pantalla al lado.' },
];

const CLIENTS = [
  { logo: 'acindar', name: 'Acindar, grupo ArcelorMittal', width: 177, height: 114 },
  { logo: 'amesud', name: 'Amesud', width: 119, height: 118 },
  { logo: 'asofarma', name: 'Asofarma', width: 103, height: 136 },
  { logo: 'bna', name: 'Banco Nación', width: 234, height: 86 },
  { logo: 'coto', name: 'Coto', width: 264, height: 80 },
  { logo: 'telecom', name: 'Telecom', width: 261, height: 52 },
];

/**
 * /nuevo: what may take the place of the home. Few words on purpose: the photos
 * and the screenshots do the telling. Repairs come first, the sensor is an extra.
 * Services, clients and reviews are the ones published on the home: nothing here is
 * made up, and what the sensor does is what the panel's code does.
 */
const Nuevo = () => (
  <div className="nuevo">
    <main className="outline-none" tabIndex={-1}>
      <Hero lead="Reparación y balanceo de equipos rotativos, en taller o en tu planta." />

      <section id="servicios" className="bloque bg-white">
        <div className="wrap">
          <h2 className="text-navy-900">Lo que hacemos</h2>
          <ul className="servicios">
            {SERVICES.map(({ photo, name, alt }) => (
              <li key={photo}>
                <img src={`/servicios/${photo}.webp`} alt={alt} width={1024} height={731} loading="lazy" decoding="async" />
                <h3>{name}</h3>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Folleto />

      <Panel />

      <section id="tienda" className="bloque bg-white">
        <div className="wrap flex flex-wrap items-center justify-between gap-6">
          <h2 className="text-navy-900">Repuestos</h2>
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

      <GoogleReviews />

      <section id="clientes" className="bloque bg-white">
        <ul className="wrap logos" aria-label="Clientes">
          {CLIENTS.map(({ logo, name, width, height }) => (
            <li key={logo}>
              <img src={`/folleto/clientes/${logo}.webp`} alt={name} width={width} height={height} loading="lazy" decoding="async" />
            </li>
          ))}
        </ul>
      </section>
    </main>

    <footer id="contacto" className="bloque bg-navy-900 text-white">
      <div className="wrap">
        <h2>Hablemos</h2>
        <a
          href={whatsappUrl(OFFICE_WHATSAPP, 'Hola, quiero hacer una consulta. Máquina: ')}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp: 15 3574-4732"
          className="whatsapp"
        >
          <img src="/whatsapp-logo.svg" alt="" width={64} height={64} loading="lazy" />
          15 3574-4732
        </a>
        <address className="datos">
          <a href="tel:+541149199922">011 4919-9922</a>
          <a href="mailto:info@balanceobaltec.com">info@balanceobaltec.com</a>
          <a href={reviews.placeUrl} target="_blank" rel="noopener noreferrer">
            Av. Del Barco Centenera 3405, Nueva Pompeya, CABA
          </a>
          <p>Lunes a viernes, 8 a 12 y 13 a 17</p>
        </address>
      </div>
    </footer>
  </div>
);

export default Nuevo;
