import { deals } from './data.js';
import { applyFilter, countsOf } from './filters.js';
import { toolbar, grid, detail, notFound, pageHead, pageFoot } from './views.js';

const state = { query: '', store: 'All', category: 'All', minPercent: 0, sort: 'best' };
const main = document.querySelector('main');
const footer = document.querySelector('footer');

const renderBoard = () => {
  window.__shotReady = false;
  main.innerHTML = `<div class="page-head">${pageHead()}</div>` + toolbar(state, countsOf(deals)) + grid(applyFilter(deals, state), deals);
  footer.innerHTML = pageFoot();
  wire();
  window.__shotReady = true;
};

const refreshList = () => {
  window.__shotReady = false;
  const filtered = applyFilter(deals, state);
  const newGrid = document.createElement('div');
  newGrid.innerHTML = grid(filtered, deals);
  document.getElementById('grid').innerHTML = newGrid.querySelector('#grid').innerHTML;
  document.getElementById('results').textContent = newGrid.querySelector('#results').textContent;
  window.__shotReady = true;
};

const wire = () => {
  document.getElementById('q').addEventListener('input', (e) => {
    state.query = e.target.value;
    refreshList();
  });

  document.querySelectorAll('[data-store], [data-category]').forEach(chip => {
    chip.addEventListener('click', (e) => {
      const target = e.target.closest('button');
      if (target.dataset.store) state.store = target.dataset.store;
      if (target.dataset.category) state.category = target.dataset.category;
      renderBoard();
    });
  });

  document.getElementById('discount').addEventListener('change', (e) => {
    state.minPercent = Number(e.target.value);
    renderBoard();
  });

  document.getElementById('sort').addEventListener('change', (e) => {
    state.sort = e.target.value;
    renderBoard();
  });

  const reset = document.getElementById('reset');
  if (reset) {
    reset.addEventListener('click', () => {
      state.query = '';
      state.store = 'All';
      state.category = 'All';
      state.minPercent = 0;
      state.sort = 'best';
      renderBoard();
    });
  }
};

const render = () => {
  const hash = window.location.hash.slice(2);
  
  if (hash.startsWith('deal/')) {
    const id = hash.split('/')[1];
    const d = deals.find(d => d.id === id);
    if (d) {
      window.__shotReady = false;
      main.innerHTML = detail(d, deals.filter(o => o.productId === d.productId && o.id !== d.id));
      footer.innerHTML = pageFoot();
      window.__shotReady = true;
    } else {
      main.innerHTML = notFound();
      footer.innerHTML = pageFoot();
    }
  } else {
    renderBoard();
  }
};

window.addEventListener('hashchange', render);
render();
