import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { useRoute, isStorePath, STORE_PATH } from '../lib/router';
import CartIcon from './CartIcon';

interface NavItem {
  id: string;
  label: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'servicios', label: 'Servicios' },
  { id: 'nosotros', label: 'Nosotros' },
  { id: 'clientes', label: 'Clientes' },
  { id: 'contacto', label: 'Contacto' },
];

/** `items`: the sections of the page it is in, instead of those of the home. */
const Header = ({ items }: { items?: NavItem[] }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('inicio');
  const [scrolled, setScrolled] = useState(false);

  const { path } = useRoute();
  const onProductos = isStorePath(path);
  const nav = items ?? NAV_ITEMS;
  const hasSections = !!items || path === '/';
  const sectionHref = (id: string) => `${items ? '' : '/'}#${id}`;
  const closeMenu = () => setIsMenuOpen(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
      // Only update active section on the pages that have them
      if (!hasSections) return;

      const sections = ['inicio', ...nav.map((i) => i.id)];
      const scrollPosition = window.scrollY + 300;
      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const offsetTop = element.offsetTop;
          const offsetHeight = element.offsetHeight;
          if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
            setActiveSection(section);
            break;
          }
        }
      }
    };
    window.addEventListener('scroll', handleScroll);
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hasSections, nav]);

  const isItemActive = (item: NavItem) => {
    return hasSections && activeSection === item.id;
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b ${
        scrolled
          ? 'border-white/10 backdrop-blur-md'
          : 'border-transparent'
      }`}
      style={{
        background: scrolled ? 'rgba(20, 45, 99, 0.92)' : 'var(--navy-900)',
      }}
    >
      <div className="wrap">
        <div className="flex items-center justify-between h-20">
          {/* Logo + divider + tagline */}
          <a
            href="/"
            onClick={closeMenu}
            className="flex items-center gap-3 flex-shrink-0"
            aria-label="Baltec — Inicio"
          >
            <img src="/baltec.png" alt="Baltec" className="h-9 md:h-10 w-auto" />
            <span className="font-mono text-[10px] tracking-[0.12em] uppercase text-white/70 text-center border-l border-white/20 pl-3 leading-tight">
              Balanceo
              <br />
              Industrial
            </span>
          </a>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-2">
            {nav.map((item) => {
              const isActive = isItemActive(item);
              return (
                <a
                  key={item.id}
                  href={sectionHref(item.id)}
                  className={`relative px-4 py-2 text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? 'text-white font-semibold'
                      : 'text-white/70 hover:text-white'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {item.label}
                  {isActive && (
                    <span
                      className="absolute -bottom-1 left-4 right-4 h-1"
                      style={{ background: 'var(--accent)' }}
                    />
                  )}
                </a>
              );
            })}

            {/* Productos CTA */}
            {!items && (
              <a
                href={STORE_PATH}
                className="ml-4 btn btn-ghost-dark"
                aria-current={onProductos ? 'page' : undefined}
              >
                Productos <span className="arrow">→</span>
              </a>
            )}

            {/* Cart icon (desktop) */}
            <CartIcon variant="header" className="ml-2" />
          </nav>

          {/* Mobile top-right: cart + burger */}
          <div className="lg:hidden flex items-center gap-1">
            <CartIcon variant="header" />
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="inline-flex items-center justify-center w-11 h-11 -mr-2.5 text-white"
              aria-expanded={isMenuOpen}
              aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile dropdown */}
      {isMenuOpen && (
        <div className="lg:hidden border-t border-white/10" style={{ background: 'var(--navy-900)' }}>
          <div className="wrap py-4 flex flex-col gap-1">
            {nav.map((item) => {
              const isActive = isItemActive(item);
              return (
                <a
                  key={item.id}
                  href={sectionHref(item.id)}
                  onClick={closeMenu}
                  className={`text-left px-4 py-3 text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? 'text-white bg-white/10 border-l-2 border-accent'
                      : 'text-white/80 hover:text-white border-l-2 border-transparent'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            {!items && (
              <a
                href={STORE_PATH}
                onClick={closeMenu}
                className="mt-2 btn btn-light w-full justify-center"
                aria-current={onProductos ? 'page' : undefined}
              >
                Productos <span className="arrow">→</span>
              </a>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
