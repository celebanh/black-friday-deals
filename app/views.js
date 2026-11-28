import { money, percent, saved, checkedAt } from './format.js';
import { verdict, sameProduct } from './verdict.js';

const esc = (s) => String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

const truncateNote = (note) => {
  if (!note) return "";
  if (note.length <= 92) return note;
  const cut = note.slice(0, 92);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > 0 ? cut.slice(0, lastSpace) : cut) + '…';
};

export const pageHead = () => `
  <h1>Black Friday deals, checked by hand</h1>
  <p class="lede">Eighteen live deals from Walmart, Amazon and Best Buy, every price read on the store's own product page on 28 November 2026 — each card says when it was checked and whether the cut is real.</p>
`;

export const pageFoot = () => `
  <p>Prices were read on each store's own product page on 28 November 2026 between 00:06 and 00:11 UTC. Nothing here is scraped from a roundup: every link goes to the store's own listing. Discounts are computed from the sale price and the list price the store shows on that page.</p>
  <p>Deal Watch · a static page, no tracking, no scripts from anywhere but this site.</p>
`;

export const card = (d, others) => {
  const v = verdict(d, others);
  return `
    <article class="card">
      <div class="card-top">
        <span class="store-tag" data-store="${esc(d.store)}">${esc(d.store[0])}</span>
        <span class="store-name">${esc(d.store)}</span>
        <span class="verdict-chip ${v.kind}" title="${esc(v.why)}">${esc(v.label)}</span>
      </div>
      <h3 class="card-title"><a href="#/deal/${esc(d.id)}">${esc(d.title)}</a></h3>
      <div class="price-row"><span class="price">${money(d.price)}</span><span class="was">was ${money(d.was)}</span><span class="discount">${esc(percent(d))}% off</span></div>
      <p class="card-note">${esc(truncateNote(d.note))}</p>
      <div class="card-meta"><span>Checked ${esc(checkedAt(d.checked))}</span><span>Read at ${esc(d.source)}</span></div>
      <a class="card-cta" href="${esc(d.url)}" target="_blank" rel="noopener noreferrer">Open at ${esc(d.store)} ↗</a>
    </article>
  `;
};

export const chipRow = (label, options, active) => `
  <div class="chip-row">
    <span class="label">${label}</span>
    <div class="chips">
      ${options.map(o => `
        <button class="chip ${active === o.value ? 'on' : ''}" data-${label.toLowerCase()}="${esc(o.value)}" aria-pressed="${active === o.value}">
          ${esc(o.value)} <span class="n">${o.count}</span>
        </button>
      `).join('')}
    </div>
  </div>
`;

export const toolbar = (state, counts) => `
  <div class="toolbar">
    <input id="q" type="search" placeholder="Search product, store or category" value="${esc(state.query)}" aria-label="Search deals">
    <span class="hint">18 deals · 3 stores · 28 Nov 2026</span>
    ${chipRow('Store', [{value: 'All', count: counts.store.reduce((acc, c) => acc + c.count, 0)}, ...counts.store], state.store)}
    ${chipRow('Category', [{value: 'All', count: counts.category.reduce((acc, c) => acc + c.count, 0)}, ...counts.category], state.category)}
    <div class="controls">
      <select id="discount">
        <option value="0" ${state.minPercent === 0 ? 'selected' : ''}>Any discount</option>
        <option value="20" ${state.minPercent === 20 ? 'selected' : ''}>20% or more</option>
        <option value="30" ${state.minPercent === 30 ? 'selected' : ''}>30% or more</option>
        <option value="50" ${state.minPercent === 50 ? 'selected' : ''}>50% or more</option>
      </select>
      <select id="sort">
        <option value="best" ${state.sort === 'best' ? 'selected' : ''}>Best deal first</option>
        <option value="discount" ${state.sort === 'discount' ? 'selected' : ''}>Biggest discount</option>
        <option value="price" ${state.sort === 'price' ? 'selected' : ''}>Lowest price</option>
        <option value="newest" ${state.sort === 'newest' ? 'selected' : ''}>Newest check</option>
      </select>
    </div>
  </div>
`;

export const grid = (list, all) => `
  <p class="results" id="results">Showing ${list.length} of ${all.length} deals</p>
  <div class="grid" id="grid">
    ${list.length > 0 ? list.map(d => card(d, sameProduct(all, d))).join('') : empty()}
  </div>
`;

export const empty = () => `
  <div class="empty">
    <h2>No deal matches those filters</h2>
    <p>Try a wider discount or another store.</p>
    <button id="reset" class="btn">Clear filters</button>
  </div>
`;

export const notFound = () => `
  <div class="empty">
    <h2>That deal isn't on the board</h2>
    <a href="#/">Back to all deals</a>
  </div>
`;

export const detail = (d, others) => {
  const v = verdict(d, others);
  return `
    <div class="detail">
      <a class="back" href="#/">← All 18 deals</a>
      <div class="card-top"><span class="store-tag" data-store="${esc(d.store)}">${esc(d.store[0])}</span><span class="store-name">${esc(d.store)}</span><span class="verdict-chip ${v.kind}">${esc(v.label)}</span></div>
      <h1>${esc(d.title)}</h1>
      <div class="price-row"><span class="price">${money(d.price)}</span><span class="was">was ${money(d.was)}</span><span class="discount">${esc(percent(d))}% off</span></div>
      <p class="save-line">You save ${money(saved(d))} on the ${esc(d.wasLabel)}.</p>
      <div class="panel">
        <h2>Is it really a deal?</h2>
        <p>${esc(v.why)}</p>
        <dl class="facts">
          <dt>Sale price</dt><dd>${money(d.price)} at ${esc(d.store)}</dd>
          <dt>List price</dt><dd>${money(d.was)} · ${esc(d.wasLabel)}</dd>
          <dt>Checked</dt><dd>${esc(checkedAt(d.checked))}</dd>
          <dt>Read at</dt><dd>${esc(d.source)}</dd>
        </dl>
      </div>
      ${others.length > 0 ? `
        <div class="panel">
          <h2>Same product, other stores</h2>
          <table class="compare">
            <tr><th>Store</th><th>Price</th><th>Checked</th></tr>
            ${[d, ...others].sort((a,b) => a.price - b.price).map(o => `
              <tr class="${o.price === Math.min(...[d, ...others].map(x => x.price)) ? 'lowest' : ''}">
                <td><a href="${esc(o.url)}" target="_blank" rel="noopener noreferrer">${esc(o.store)}</a>${o.price === Math.min(...[d, ...others].map(x => x.price)) ? '<span class="tag">lowest</span>' : ''}</td>
                <td>${money(o.price)}</td>
                <td>${esc(checkedAt(o.checked))}</td>
              </tr>
            `).join('')}
          </table>
        </div>
      ` : ''}
      <div class="panel">
        <h2>What you need to know</h2>
        <p>${esc(d.note)}</p>
      </div>
      <a class="btn" href="${esc(d.url)}" target="_blank" rel="noopener noreferrer">Open the deal at ${esc(d.store)} ↗</a>
    </div>
  `;
};
