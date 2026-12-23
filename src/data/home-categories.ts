import { categories } from './products';

/**
 * What the home page needs to know about the store, so it does not have to
 * carry the whole catalog. Like snapshot.ts, `npm run build` replaces this
 * module with the data of that build.
 */
export interface HomeCategory {
  id: string;
  name: string;
  total: number;
}

export const homeCategories: HomeCategory[] = categories.map(({ id, name, items }) => ({
  id,
  name,
  total: items.length,
}));
