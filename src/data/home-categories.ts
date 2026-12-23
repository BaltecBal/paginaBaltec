import { homeCategoriesOf, storeOf, type HomeCategory } from '../lib/store';
import { categories } from './products';

/**
 * What the home page needs to know about the store, so it does not have to
 * carry the whole catalog. Like snapshot.ts, `npm run build` replaces this
 * module with the data of that build.
 */
export const homeCategories: HomeCategory[] = homeCategoriesOf(storeOf(categories));
