import { CategoryIcon } from './CategoryIcon';
import { homeCategories } from '../data/home-categories';
import { STORE_PATH } from '../lib/router';
import { categoryPath } from '../lib/store';

/** The store, from the home page: every category one click away. */
const HomeStore = () => (
  <section id="tienda" className="section bg-white">
    <div className="wrap">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-8 md:mb-12">
        <div className="max-w-[720px]">
          <h2 className="display-3 text-navy-900">También vendemos productos y repuestos.</h2>
          <p className="body text-ink-500 mt-4">
            Componentes para motores eléctricos y equipos rotativos. Elija una categoría, arme su lista y
            consulte precio y disponibilidad por WhatsApp.
          </p>
        </div>
        <a href={STORE_PATH} className="btn btn-primary flex-shrink-0 self-start md:self-auto">
          Ver todos los productos <span className="arrow">→</span>
        </a>
      </div>

      {/* 1px gaps are the dividers, as in the service tabs. */}
      <ul className="grid grid-cols-2 lg:grid-cols-3 gap-px border border-ink-200 bg-ink-200 list-none">
        {homeCategories.map((c, i) => (
          <li
            key={c.id}
            // The last one fills its row, so no grey hole is left.
            className={
              i < homeCategories.length - 1
                ? ''
                : `${i % 2 === 0 ? 'col-span-2' : ''} ${['lg:col-span-3', 'lg:col-span-2', 'lg:col-span-1'][i % 3]}`
            }
          >
            <a
              href={categoryPath(c.id)}
              className="group flex flex-col sm:flex-row h-full sm:items-center gap-3 md:gap-5 p-4 md:p-6 bg-white hover:bg-ink-50 transition-colors"
            >
              <CategoryIcon categoryId={c.id} className="w-9 h-9 md:w-12 md:h-12 flex-shrink-0 text-navy-800" />
              <span className="min-w-0">
                <span className="block text-sm md:text-lg font-semibold leading-snug text-navy-900 break-words group-hover:underline underline-offset-4">
                  {c.name}
                </span>
                <span className="block text-xs md:text-sm text-ink-500 mt-1">
                  {c.total} {c.total === 1 ? 'producto' : 'productos'}
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default HomeStore;
