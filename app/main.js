// NationAtlas router: hash routes, one page per route, every control live.
// window.__shotReady is false while a page renders and true once it is on screen,
// so a screenshot script knows when to capture.

import { home, countriesList, country, compare, rankings, sources, missing } from './views.js';

const app = document.getElementById('app');

// Per-page control state that the hash does not carry.
const state = { countryInd: 'gdp', cmpInd: 'gdp', cmpMode: 'abs', rankInd: 'gdp', rankSort: 'high' };

function setActiveNav(route) {
  for (const a of document.querySelectorAll('[data-nav]')) {
    a.classList.toggle('active', a.dataset.nav === route);
  }
}

function bindCountryPage(code) {
  const sel = document.getElementById('country-indicator');
  if (sel) sel.addEventListener('change', () => { state.countryInd = sel.value; render(); });
}

function bindCountriesList() {
  const search = document.getElementById('country-search');
  const region = document.getElementById('region-filter');
  const grid = document.getElementById('country-grid');
  const count = document.getElementById('country-count');
  if (!search || !region || !grid) return;
  const apply = () => {
    const q = search.value.trim().toLowerCase();
    const r = region.value;
    let shown = 0;
    for (const tile of grid.querySelectorAll('.country-tile')) {
      const okQ = !q || tile.dataset.name.includes(q);
      const okR = !r || tile.dataset.region === r;
      tile.style.display = okQ && okR ? '' : 'none';
      if (okQ && okR) shown += 1;
    }
    count.textContent = `Showing ${shown} of 16 countries.`;
  };
  search.addEventListener('input', apply);
  region.addEventListener('change', apply);
}

function bindCompare() {
  const a = document.getElementById('cmp-a');
  const b = document.getElementById('cmp-b');
  const ind = document.getElementById('cmp-ind');
  const mode = document.getElementById('cmp-mode');
  const swap = document.getElementById('cmp-swap');
  const go = () => { location.hash = `#/compare/${a.value}/${b.value}`; };
  if (a) a.addEventListener('change', go);
  if (b) b.addEventListener('change', go);
  if (ind) ind.addEventListener('change', () => { state.cmpInd = ind.value; render(); });
  if (mode) mode.addEventListener('change', () => { state.cmpMode = mode.value; render(); });
  if (swap) swap.addEventListener('click', () => { location.hash = `#/compare/${b.value}/${a.value}`; });
}

function bindRankings() {
  const ind = document.getElementById('rank-ind');
  const sort = document.getElementById('rank-sort');
  if (ind) ind.addEventListener('change', () => { state.rankInd = ind.value; location.hash = `#/rankings/${ind.value}`; });
  if (sort) sort.addEventListener('change', () => { state.rankSort = sort.value; render(); });
}

function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  const parts = hash.replace(/^#\//, '').split('/');
  let html;
  let nav = 'home';
  if (parts[0] === '' || parts[0] === undefined) { html = home(); nav = 'home'; }
  else if (parts[0] === 'countries') { html = countriesList(); nav = 'countries'; }
  else if (parts[0] === 'country' && parts[1]) { html = country(parts[1].toUpperCase(), state.countryInd); nav = 'countries'; }
  else if (parts[0] === 'compare') {
    const a = (parts[1] || 'IDN').toUpperCase();
    const b = (parts[2] || 'USA').toUpperCase();
    html = compare(a, b, state.cmpInd, state.cmpMode); nav = 'compare';
  }
  else if (parts[0] === 'rankings') {
    const ind = parts[1] || state.rankInd;
    state.rankInd = ind;
    html = rankings(ind, state.rankSort); nav = 'rankings';
  }
  else if (parts[0] === 'sources') { html = sources(); nav = 'sources'; }
  else { html = missing(); nav = ''; }
  app.innerHTML = html;
  setActiveNav(nav);
  if (parts[0] === 'countries') bindCountriesList();
  if (parts[0] === 'country' && parts[1]) bindCountryPage(parts[1].toUpperCase());
  if (parts[0] === 'compare') bindCompare();
  if (parts[0] === 'rankings') bindRankings();
  document.title = document.querySelector('h1') ? `${document.querySelector('h1').textContent} | NationAtlas` : 'NationAtlas — Every country, in numbers';
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
