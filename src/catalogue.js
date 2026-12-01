import data from './storefront-data.json';

export { data };
export const asset = key => import.meta.env.BASE_URL + 'media/' + data.media[key];
export const displayCategory = name => name === 'AAYURVEDA' ? 'Aayurveda' : name;
export const money = new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2,
});

const hidden = new Set(data.hiddenProducts.map(product => product.id));
export const visibleProducts = data.products.filter(product => !hidden.has(product.id) && data.media[product.image]);
export const byId = new Map(visibleProducts.map(product => [product.id, product]));
const listByIds = ids => ids.map(id => byId.get(id)).filter(Boolean);

export const collections = {
  all: visibleProducts,
  care: listByIds(data.collections.care),
  featured: listByIds(data.collections.featured),
  deals: visibleProducts.filter(product => product.stock > 0 && product.discount > 0)
    .sort((a, b) => b.discount - a.discount),
  recommended: listByIds(data.collections.recommended),
};

export const collectionNames = {
  all: 'Shop All', care: 'Everyday Care', featured: 'Featured Products',
  deals: 'Best Deals', recommended: 'Just For You',
};

export function getShelves(shelf, columns) {
  const used = new Set();
  const count = columns === 2 ? 4 : columns;

  function pick(preferred, limit, related = false) {
    const categories = new Set(preferred.map(product => product.category));
    const candidates = related
      ? [...preferred, ...visibleProducts.filter(product => categories.has(product.category))]
      : preferred;
    const selected = [];
    for (const product of candidates) {
      if (product.stock <= 0 || used.has(product.id)) continue;
      selected.push(product);
      used.add(product.id);
      if (selected.length === limit) break;
    }
    return selected;
  }

  const care = pick(collections.care, count, true);
  const recommended = pick(collections.recommended, count, true);
  const featured = pick(collections[shelf], count, shelf === 'featured');
  const wellness = pick(visibleProducts.filter(product => product.category === 'Healthcare'),
    columns === 5 || columns === 2 ? 4 : 3);
  return { care, recommended, featured, wellness };
}
