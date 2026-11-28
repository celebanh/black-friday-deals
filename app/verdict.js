export const sameProduct = (deals, d) => deals.filter(o => o.productId === d.productId && o.id !== d.id);

export const verdict = (d, others) => {
  const p = Math.round((1 - d.price / d.was) * 100);
  const lowest = others.every(o => d.price <= o.price);
  
  if (others.length > 0 && lowest) {
    const better = others.find(o => o.price > d.price) || others[0];
    return {kind: 'best', label: 'Best price found', why: `$${d.price} here, $${better.price} at ${better.store} for the same model`};
  }
  if (others.length > 0 && !lowest) {
    const best = [...others, d].sort((a,b) => a.price - b.price)[0];
    return {kind: 'high', label: 'Cheaper elsewhere', why: `Cheaper at ${best.store} ($${best.price})`};
  }
  if (p >= 40) return {kind: 'low', label: 'Real drop', why: `${p}% below the ${d.store} list price, not an inflated sticker`};
  if (p >= 20) return {kind: 'fair', label: 'Solid discount', why: `${p}% off the regular price`};
  return {kind: 'thin', label: 'Thin discount', why: `only ${p}% off — the list price is holding`};
};

export const score = (d, others) => {
  const p = Math.round((1 - d.price / d.was) * 100);
  const v = verdict(d, others);
  let s = p;
  if (v.kind === 'best') s += 15;
  if (p >= 40) s += 5;
  return s;
};
