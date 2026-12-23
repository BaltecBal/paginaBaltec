import { useState } from 'react';
import { CategoryIcon } from './CategoryIcon';
import type { ProductPage } from '../lib/store';

/**
 * 4:3 tile. Photos come from the stock panel in any proportion, so it uses
 * `object-contain`: the whole piece is always visible. Never switch it to
 * `cover`, it crops the product. Without a photo, or if it does not load, the
 * icon of the category.
 */
interface ProductPhotoProps {
  page: { name: string; product: Pick<ProductPage['product'], 'image'>; category: Pick<ProductPage['category'], 'id'> };
  large?: boolean;
}

const ProductPhoto = ({ page, large = false }: ProductPhotoProps) => {
  const { image } = page.product;
  const [failedSrc, setFailedSrc] = useState<string>();
  const showPhoto = !!image && image !== failedSrc;

  return (
    <div
      className={`relative aspect-[4/3] ${large ? '' : 'border-b border-ink-200'} ${showPhoto ? 'bg-white' : 'bg-ink-50'}`}
    >
      {showPhoto ? (
        <img
          // The photo may have failed before React took over the page.
          ref={(img) => {
            if (img?.complete && img.naturalWidth === 0) setFailedSrc(image);
          }}
          src={image}
          alt={page.name}
          loading={large ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailedSrc(image)}
          className={`absolute inset-0 w-full h-full object-contain ${large ? 'p-3 sm:p-6' : 'p-2 sm:p-3'}`}
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-navy-800">
          <CategoryIcon
            categoryId={page.category.id}
            className={large ? 'w-24 h-24 sm:w-32 sm:h-32' : 'w-14 h-14 sm:w-16 sm:h-16'}
          />
        </div>
      )}
    </div>
  );
};

export default ProductPhoto;
