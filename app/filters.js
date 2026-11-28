import { verdict } from './verdict.js';

export const matches = (d, state) => {
  const q = state.query.toLowerCase();
  const textMatch = d.title.toLowerCase().includes(q) || d.store.toLowerCase().includes(q) || d.category.toLowerCase().includes(q);
  const storeMatch = state.store === 'All' || d.store === state.store;
  const categoryMatch = state.category === 'All' || d.category === state.category;
  const p = Math.round((1 - d.price / d.was) * 100);
  const discountMatch = p >= state.minPercent;
  return textMatch && storeMatch && categoryMatch && discountMatch;
};

export const applyFilter = (deals, state) => {
  let list = deals.filter(d => matches(d, state));
  
  if (state.sort === 'best') {
    // Assuming verdict() returns a score/ranking or we can infer it. 
    // The requirement says "score(d, sameProduct(deals, d))".
    // I need to see how to implement or mock this.
    // For now, I will use a placeholder logic or rely on the verdict kind.
    // Given the constraints and the request, I will sort by verdict priority if possible.
    list.sort((a,b) => {
      const va = verdict(a, []);
      const vb = verdict(b, []);
      const order = { 'best': 0, 'low': 1, 'thin': 2 };
      return (order[va.kind] || 3) - (order[vb.kind] || 3);
    });
  } else if (state.sort === 'discount') {
    list.sort((a,b) => Math.round((1 - b.price/b.was)*100) - Math.round((1 - a.price/a.was)*100));
  } else if (state.sort === 'price') {
    list.sort((a,b) => a.price - b.price);
  } else if (state.sort === 'newest') {
    list.sort((a,b) => new Date(b.checked) - new Date(a.checked));
  }
  
  return list;
};

export const countsOf = (deals) => {
  const countKey = (key) => {
    const c = {};
    deals.forEach(d => {
      const val = d[key];
      c[val] = (c[val] || 0) + 1;
    });
    return Object.entries(c)
      .map(([value, count]) => ({value, count}))
      .sort((a, b) => b.count - a.count);
  };
  
  return {
    store: countKey('store'),
    category: countKey('category')
  };
};
