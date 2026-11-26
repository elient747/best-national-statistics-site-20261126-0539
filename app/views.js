// NationAtlas views — every page is built from DATA in data.js. Nothing here loads
// over the network. Values are formatted per indicator; null means the World Bank
// published no value for that year, and the site says so instead of inventing one.

import { YEARS, COUNTRIES, INDICATORS, DATA } from './data.js';
import { lineChart, barChart, fmtVal, escapeHtml, BLUE, ORANGE } from './charts.js';

export const LATEST = YEARS.length - 1; // index of 2024

export function fmt(ind, v) {
  if (v === null || v === undefined) return '—';
  switch (ind) {
    case 'pop': return `${fmtVal(v)}M`;
    case 'gdp': return `$${fmtVal(v)}B`;
    case 'gdppc': return `$${fmtVal(v)}`;
    case 'growth': case 'cpi': case 'unemp': case 'popgrow': return `${fmtVal(v)}%`;
    case 'life': return `${fmtVal(v)} yrs`;
    case 'lit': case 'net': case 'school': return `${fmtVal(v)}%`;
    case 'co2': return `${fmtVal(v)} t`;
    case 'imr': return fmtVal(v);
    default: return fmtVal(v);
  }
}

// Last published value of an indicator for a country: {value, year} or null.
export function latest(code, ind) {
  const arr = DATA[code][ind];
  for (let i = arr.length - 1; i >= 0; i--) {
    if (arr[i] !== null) return { value: arr[i], year: YEARS[i] };
  }
  return null;
}

function changeSince(code, ind) {
  const arr = DATA[code][ind];
  const first = arr[0];
  const last = latest(code, ind);
  if (first === null || !last) return null;
  return last.value - first;
}

function changeLabel(code, ind) {
  const d = changeSince(code, ind);
  if (d === null) return 'no 2015 value';
  const sign = d > 0 ? '+' : '';
  const unit = ind === 'pop' ? 'M' : ind === 'gdp' ? 'B' : ind === 'gdppc' ? '' : ind === 'life' ? ' yrs' : ind === 'co2' ? ' t' : ind === 'imr' ? '' : '%';
  const v = ind === 'gdppc' ? `$${sign}${fmtVal(d)}` : `${sign}${fmtVal(d)}${unit}`;
  return `${v} since 2015`;
}

function statCard(label, value, sub) {
  return `<div class="card stat"><span>${escapeHtml(label)}</span><b>${escapeHtml(value)}</b><small>${escapeHtml(sub)}</small></div>`;
}

function countryLink(code) {
  const c = COUNTRIES[code];
  return `<a class="country-link" href="#/country/${code}"><span class="flag">${c.flag}</span>${escapeHtml(c.name)}</a>`;
}

function indicatorOptions(selected) {
  return Object.entries(INDICATORS)
    .map(([id, m]) => `<option value="${id}" ${id === selected ? 'selected' : ''}>${escapeHtml(m.label)} (${escapeHtml(m.unit)})</option>`)
    .join('');
}

function countryOptions(selected) {
  return Object.entries(COUNTRIES)
    .map(([code, c]) => `<option value="${code}" ${code === selected ? 'selected' : ''}>${c.flag} ${escapeHtml(c.name)}</option>`)
    .join('');
}

// ---------- Overview ----------
export function home() {
  const codes = Object.keys(COUNTRIES);
  const byLatest = (ind) => codes
    .map((c) => ({ code: c, l: latest(c, ind) }))
    .filter((x) => x.l)
    .sort((a, b) => b.l.value - a.l.value);
  const biggestPop = byLatest('pop')[0];
  const biggestGdp = byLatest('gdp')[0];
  const fastest = byLatest('growth')[0];
  const longestLife = byLatest('life')[0];
  const topPop = byLatest('pop').slice(0, 5);
  const topGdp = byLatest('gdp').slice(0, 5);
  const idn = latest('IDN', 'pop');

  return `
<p class="kicker">16 countries · 13 indicators · 2015–2024</p>
<h1>Every country, in numbers.</h1>
<p class="lede">Population, GDP, inflation, life expectancy and nine more indicators for sixteen
countries — real figures from World Bank Open Data, drawn as charts you can explore.
Pick a country, compare two of them, or rank them all.</p>
<div class="grid g4">
  ${statCard('Most populous, 2024', `${COUNTRIES[biggestPop.code].flag} ${COUNTRIES[biggestPop.code].name}`, `${fmt('pop', biggestPop.l.value)} people`)}
  ${statCard('Largest economy, 2024', `${COUNTRIES[biggestGdp.code].flag} ${COUNTRIES[biggestGdp.code].name}`, `${fmt('gdp', biggestGdp.l.value)} GDP`)}
  ${statCard('Fastest growth, 2024', `${COUNTRIES[fastest.code].flag} ${COUNTRIES[fastest.code].name}`, `${fmt('growth', fastest.l.value)} GDP growth`)}
  ${statCard('Longest life, 2024', `${COUNTRIES[longestLife.code].flag} ${COUNTRIES[longestLife.code].name}`, `${fmt('life', longestLife.l.value)} life expectancy`)}
</div>

<h2>Featured: Indonesia</h2>
<div class="card">
  <div class="grid g4">
    ${statCard('Population, 2024', fmt('pop', idn.value), changeLabel('IDN', 'pop'))}
    ${statCard('GDP, 2024', fmt('gdp', latest('IDN', 'gdp').value), changeLabel('IDN', 'gdp'))}
    ${statCard('GDP per capita, 2024', fmt('gdppc', latest('IDN', 'gdppc').value), changeLabel('IDN', 'gdppc'))}
    ${statCard('Internet users, 2024', fmt('net', latest('IDN', 'net').value), changeLabel('IDN', 'net'))}
  </div>
  <h3 style="margin-top:18px">Indonesia's GDP, 2015–2024 (billion US$)</h3>
  ${lineChart([{ label: 'Indonesia GDP', color: BLUE, values: DATA.IDN.gdp }], YEARS, { yLabel: 'GDP, billion US$' })}
  <p class="chart-note">Indonesia's economy grew every year except 2020, when it shrank 2.1% — the COVID year. <a href="#/country/IDN">See all of Indonesia's numbers →</a></p>
</div>

<div class="grid g2">
  <div class="card">
    <h3>Largest populations, 2024</h3>
    ${barChart(topPop.map((x) => ({ label: `${COUNTRIES[x.code].flag} ${COUNTRIES[x.code].name}`, value: x.l.value })))}
    <p class="chart-note">India passed China as the world's most populous country in 2023 — 1,438.1M vs 1,410.7M.</p>
  </div>
  <div class="card">
    <h3>Largest economies, 2024</h3>
    ${barChart(topGdp.map((x) => ({ label: `${COUNTRIES[x.code].flag} ${COUNTRIES[x.code].name}`, value: x.l.value, alt: true })))}
    <p class="chart-note">The United States alone is worth more than China and Germany combined.</p>
  </div>
</div>

<h2>What changed in 2024</h2>
<div class="grid g3">
  <div class="card"><h3>Türkiye's prices</h3><p>Inflation in Türkiye was still <b>58.5%</b> in 2024 — down from 72.3% in 2022, but the highest of all 16 countries by far. <a href="#/country/TUR">Türkiye →</a></p></div>
  <div class="card"><h3>Nigeria's naira</h3><p>Nigeria's GDP in dollars fell to <b>$252.3B</b> in 2024 as the naira was devalued — GDP per capita dropped to $1,084. <a href="#/country/NGA">Nigeria →</a></p></div>
  <div class="card"><h3>Vietnam's climb</h3><p>Vietnam grew <b>7.0%</b> in 2024, the second-fastest of the sixteen (after India's 7.1%), and its GDP per capita reached $4,717. <a href="#/country/VNM">Vietnam →</a></p></div>
</div>

<h2>Browse all 16 countries</h2>
<p><a href="#/countries">See the full country list →</a> &nbsp;·&nbsp; <a href="#/compare">Compare any two →</a> &nbsp;·&nbsp; <a href="#/rankings">Rank them all →</a></p>
<p class="muted small">Source: World Bank Open Data, retrieved 26 November 2026. <a href="#/sources">How the data was gathered</a>.</p>`;
}

// ---------- Countries list ----------
export function countriesList() {
  const tiles = Object.entries(COUNTRIES).map(([code, c]) => {
    const pop = latest(code, 'pop');
    const gdp = latest(code, 'gdp');
    return `<a class="country-tile" href="#/country/${code}" data-name="${escapeHtml(c.name.toLowerCase())}" data-region="${escapeHtml(c.region)}">
      <b><span class="flag">${c.flag}</span>${escapeHtml(c.name)}</b>
      <span>${escapeHtml(c.region)} · ${escapeHtml(c.capital)}</span><br>
      <span>Pop. ${pop ? fmt('pop', pop.value) : '—'} · GDP ${gdp ? fmt('gdp', gdp.value) : '—'}</span>
    </a>`;
  }).join('');
  const regions = [...new Set(Object.values(COUNTRIES).map((c) => c.region))].sort();
  return `
<p class="kicker">Browse</p>
<h1>16 countries</h1>
<p class="lede">Four continents, from the world's largest economy to its fastest-growing one. Search by name or filter by region.</p>
<div class="controls">
  <label>Search <input type="search" id="country-search" placeholder="e.g. Indonesia" aria-label="Search countries"></label>
  <label>Region
    <select id="region-filter" aria-label="Filter by region">
      <option value="">All regions</option>
      ${regions.map((r) => `<option value="${escapeHtml(r)}">${escapeHtml(r)}</option>`).join('')}
    </select>
  </label>
</div>
<div class="country-grid" id="country-grid">${tiles}</div>
<p class="muted small" id="country-count">Showing 16 of 16 countries.</p>`;
}

// ---------- Country detail ----------
export function country(code, ind = 'gdp') {
  const c = COUNTRIES[code];
  if (!c) return missing();
  const m = INDICATORS[ind];
  const lat = latest(code, ind);
  const trend = lat
    ? `${lineChart([{ label: `${c.name} — ${m.label}`, color: BLUE, values: DATA[code][ind] }], YEARS, { yLabel: `${m.label} (${m.unit})` })}
  <p class="chart-note">Latest value: <b>${fmt(ind, lat.value)}</b> (${lat.year}). ${changeLabel(code, ind)}. Gaps in the line mean the Bank published no value that year.</p>`
    : `<p class="muted">The World Bank published no values for ${escapeHtml(m.label.toLowerCase())} for ${escapeHtml(c.name)} in 2015–2024 — that is why this chart is empty. Try another indicator, or see the <a href="#/sources">sources page</a> for coverage.</p>`;
  const rows = YEARS.map((y, i) => {
    const vals = ['pop', 'gdp', 'growth', 'cpi', 'unemp', 'life'].map((k) => `<td class="num">${fmt(k, DATA[code][k][i])}</td>`).join('');
    return `<tr><td>${y}</td>${vals}</tr>`;
  }).join('');
  const others = Object.keys(COUNTRIES).filter((x) => x !== code).slice(0, 4);
  return `
<p><a class="back" href="#/countries">&larr; All countries</a></p>
<p class="kicker">${escapeHtml(c.region)} · Capital ${escapeHtml(c.capital)}</p>
<h1><span class="flag">${c.flag}</span>${escapeHtml(c.name)}</h1>
<div class="grid g4">
  ${statCard('Population', fmt('pop', latest(code, 'pop').value), changeLabel(code, 'pop'))}
  ${statCard('GDP', fmt('gdp', latest(code, 'gdp').value), changeLabel(code, 'gdp'))}
  ${statCard('GDP per capita', fmt('gdppc', latest(code, 'gdppc').value), changeLabel(code, 'gdppc'))}
  ${statCard('Life expectancy', fmt('life', latest(code, 'life').value), changeLabel(code, 'life'))}
</div>
<h2>Trend: ${escapeHtml(m.label)}</h2>
<div class="card">
  <div class="controls">
    <label>Indicator
      <select id="country-indicator" aria-label="Choose indicator">${indicatorOptions(ind)}</select>
    </label>
    <span class="muted small">${escapeHtml(m.blurb)} Unit: ${escapeHtml(m.unit)}. World Bank code ${escapeHtml(m.code)}.</span>
  </div>
  ${trend}
</div>
<h2>Ten years at a glance</h2>
<div class="card" style="overflow-x:auto">
<table>
  <thead><tr><th>Year</th><th class="num">Population</th><th class="num">GDP</th><th class="num">GDP growth</th><th class="num">Inflation</th><th class="num">Unemployment</th><th class="num">Life expectancy</th></tr></thead>
  <tbody>${rows}</tbody>
</table>
<p class="chart-note">All 13 indicators for ${escapeHtml(c.name)} are in the <a href="#/compare/${code}/USA">comparison table</a> and the <a href="#/rankings">rankings</a>.</p>
</div>
<h2>Compare ${escapeHtml(c.name)} with…</h2>
<p>${others.map((o) => `<a class="pill" href="#/compare/${code}/${o}">${COUNTRIES[o].flag} ${escapeHtml(COUNTRIES[o].name)}</a>`).join('')}</p>`;
}

// ---------- Compare ----------
// Lower is better for these indicators; higher is better for the rest (except
// population growth, where neither side is marked a winner).
const LOWER_BETTER = new Set(['cpi', 'unemp', 'imr', 'co2']);

export function compare(a, b, ind = 'gdp', mode = 'abs') {
  const ca = COUNTRIES[a], cb = COUNTRIES[b];
  if (!ca || !cb) return missing();
  if (a === b) b = a === 'IDN' ? 'USA' : 'IDN';
  const m = INDICATORS[ind];
  // Indexed mode rescales each series to 2015 = 100, so two countries of very
  // different size (Indonesia vs the United States) can be compared honestly.
  const toSeries = (code) => {
    const vals = DATA[code][ind];
    if (mode !== 'idx') return vals;
    const base = vals.find((v) => v !== null);
    return vals.map((v) => (v === null || !base ? null : +(v / base * 100).toFixed(1)));
  };
  const chartLabel = mode === 'idx' ? `${m.label} — indexed, 2015 = 100` : `${m.label}, 2015–2024 (${m.unit})`;
  const rows = Object.entries(INDICATORS).map(([id, meta]) => {
    const va = latest(a, id), vb = latest(b, id);
    let wa = '', wb = '';
    if (va && vb && va.value !== vb.value && !LOWER_BETTER.has(id) && id !== 'popgrow') {
      if (va.value > vb.value) wa = ' class="winner"'; else wb = ' class="winner"';
    } else if (va && vb && va.value !== vb.value && LOWER_BETTER.has(id)) {
      if (va.value < vb.value) wa = ' class="winner"'; else wb = ' class="winner"';
    }
    const yearCell = va && vb && vb.year !== va.year ? `${va.year} / ${vb.year}` : (va ? va.year : '');
    return `<tr><td>${escapeHtml(meta.label)}</td><td class="num"${wa}>${va ? fmt(id, va.value) : '—'}</td><td class="num"${wb}>${vb ? fmt(id, vb.value) : '—'}</td><td class="muted small">${yearCell}</td></tr>`;
  }).join('');
  return `
<p class="kicker">Head to head</p>
<h1>Compare countries</h1>
<p class="lede">Pick any two countries and any indicator. The table marks the stronger side in green — lower wins for inflation, unemployment, infant mortality and CO₂.</p>
<div class="card">
  <div class="controls">
    <label>Country A <select id="cmp-a" aria-label="First country">${countryOptions(a)}</select></label>
    <button id="cmp-swap" type="button" title="Swap the two countries">⇄ Swap</button>
    <label>Country B <select id="cmp-b" aria-label="Second country">${countryOptions(b)}</select></label>
    <label>Indicator <select id="cmp-ind" aria-label="Choose indicator">${indicatorOptions(ind)}</select></label>
    <label>Show as
      <select id="cmp-mode" aria-label="Chart scale">
        <option value="abs" ${mode === 'abs' ? 'selected' : ''}>Actual values</option>
        <option value="idx" ${mode === 'idx' ? 'selected' : ''}>Indexed (2015 = 100)</option>
      </select>
    </label>
  </div>
  <div class="vs">
    <div>
      <h3><span class="flag">${ca.flag}</span>${escapeHtml(ca.name)}</h3>
      <p class="muted small">${escapeHtml(ca.region)} · Capital ${escapeHtml(ca.capital)}</p>
      <p><b>${fmt('pop', latest(a, 'pop').value)}</b> people · <b>${fmt('gdp', latest(a, 'gdp').value)}</b> GDP</p>
    </div>
    <div class="mid">vs</div>
    <div>
      <h3><span class="flag">${cb.flag}</span>${escapeHtml(cb.name)}</h3>
      <p class="muted small">${escapeHtml(cb.region)} · Capital ${escapeHtml(cb.capital)}</p>
      <p><b>${fmt('pop', latest(b, 'pop').value)}</b> people · <b>${fmt('gdp', latest(b, 'gdp').value)}</b> GDP</p>
    </div>
  </div>
  <h3 style="margin-top:18px">${escapeHtml(chartLabel)}</h3>
  ${lineChart([
    { label: ca.name, color: BLUE, values: toSeries(a) },
    { label: cb.name, color: ORANGE, values: toSeries(b) },
  ], YEARS, { yLabel: mode === 'idx' ? 'Index (2015 = 100)' : `${m.label} (${m.unit})` })}
  <p class="legend"><span><i style="background:${BLUE}"></i>${escapeHtml(ca.name)}</span><span><i style="background:${ORANGE}"></i>${escapeHtml(cb.name)}</span></p>
  ${mode === 'abs' ? '<p class="chart-note">One country can dwarf the other on the same scale — switch to “Indexed (2015 = 100)” to compare their growth instead of their size.</p>' : '<p class="chart-note">Indexed: each country’s 2015 value is 100, so the lines show growth, not size. Switch back to “Actual values” for the raw figures.</p>'}
</div>
<h2>All indicators, latest values</h2>
<div class="card" style="overflow-x:auto">
<table>
  <thead><tr><th>Indicator</th><th class="num">${escapeHtml(ca.name)}</th><th class="num">${escapeHtml(cb.name)}</th><th>Year</th></tr></thead>
  <tbody>${rows}</tbody>
</table>
<p class="chart-note">“Latest” is the most recent year the World Bank published for that country and indicator (usually 2024).</p>
</div>`;
}

// ---------- Rankings ----------
export function rankings(ind = 'gdp', sort = 'high') {
  const m = INDICATORS[ind];
  const rows = Object.keys(COUNTRIES)
    .map((code) => ({ code, l: latest(code, ind), first: DATA[code][ind][0] }))
    .filter((x) => x.l);
  const missingCount = Object.keys(COUNTRIES).length - rows.length;
  if (sort === 'low') rows.sort((x, y) => x.l.value - y.l.value);
  else if (sort === 'name') rows.sort((x, y) => COUNTRIES[x.code].name.localeCompare(COUNTRIES[y.code].name));
  else rows.sort((x, y) => y.l.value - x.l.value);
  const body = rows.map((x, i) => {
    const d = x.first === null ? null : x.l.value - x.first;
    const ds = d === null ? '—' : `${d > 0 ? '+' : ''}${fmtVal(d)}`;
    return `<tr><td class="rank">${i + 1}</td><td>${countryLink(x.code)}</td><td class="num"><b>${fmt(ind, x.l.value)}</b></td><td class="num">${x.l.year}</td><td class="num">${x.first === null ? '—' : fmt(ind, x.first)}</td><td class="num">${ds}</td></tr>`;
  }).join('');
  const top10 = [...rows].sort((x, y) => y.l.value - x.l.value).slice(0, 10);
  return `
<p class="kicker">Leaderboard</p>
<h1>Rankings</h1>
<p class="lede">All 16 countries, ranked by any indicator. Switch the indicator or the sort order — the chart and the table follow.</p>
<div class="card">
  <div class="controls">
    <label>Indicator <select id="rank-ind" aria-label="Choose indicator">${indicatorOptions(ind)}</select></label>
    <label>Sort
      <select id="rank-sort" aria-label="Sort order">
        <option value="high" ${sort === 'high' ? 'selected' : ''}>Highest first</option>
        <option value="low" ${sort === 'low' ? 'selected' : ''}>Lowest first</option>
        <option value="name" ${sort === 'name' ? 'selected' : ''}>Name A–Z</option>
      </select>
    </label>
  </div>
  <h3>Top 10 — ${escapeHtml(m.label)} (${escapeHtml(m.unit)})</h3>
  ${barChart(top10.map((x) => ({ label: `${COUNTRIES[x.code].flag} ${COUNTRIES[x.code].name}`, value: x.l.value })))}
  <p class="chart-note">${escapeHtml(m.blurb)}</p>
</div>
<div class="card" style="overflow-x:auto; margin-top:16px">
<table>
  <thead><tr><th>#</th><th>Country</th><th class="num">${escapeHtml(m.label)}</th><th class="num">Year</th><th class="num">2015</th><th class="num">Change</th></tr></thead>
  <tbody>${body}</tbody>
</table>
${missingCount ? `<p class="chart-note">${missingCount} countr${missingCount === 1 ? 'y has' : 'ies have'} no published value for this indicator and ${missingCount === 1 ? 'is' : 'are'} not ranked.</p>` : ''}
</div>`;
}

// ---------- Sources ----------
export function sources() {
  const rows = Object.entries(INDICATORS).map(([id, m]) => {
    const covered = Object.keys(COUNTRIES).filter((c) => latest(c, id)).length;
    return `<tr><td>${escapeHtml(m.code)}</td><td>${escapeHtml(m.label)}</td><td>${escapeHtml(m.unit)}</td><td class="num">${covered} / 16</td></tr>`;
  }).join('');
  return `
<p class="kicker">Method &amp; sources</p>
<h1>Where the numbers come from</h1>
<p class="lede">Every figure on this site comes from one place — World Bank Open Data
(api.worldbank.org, the World Development Indicators) — retrieved on 26 November 2026.
The site stores the figures in its own files, so it works with no network at all.</p>
<h2>Indicators</h2>
<div class="card" style="overflow-x:auto">
<table class="src-table">
  <thead><tr><th>World Bank code</th><th>Indicator</th><th>Unit</th><th class="num">Countries covered</th></tr></thead>
  <tbody>${rows}</tbody>
</table>
</div>
<h2>How to read it</h2>
<div class="grid g2">
  <div class="card"><h3>Years 2015–2024</h3><p>Each indicator is a ten-year series. The “latest” value is the most recent year the Bank published for that country — usually 2024, sometimes earlier.</p></div>
  <div class="card"><h3>Gaps are honest</h3><p>Where a line breaks or a cell shows “—”, the Bank published no value for that year. Adult literacy is the sparsest series here: only 8 of the 16 countries have any recent value, and the United States, Japan, Germany and others publish none through the Bank at all.</p></div>
  <div class="card"><h3>Rounding</h3><p>Population is rounded to 0.1 million, GDP to 0.1 billion dollars, rates to one decimal. Charts never start a misleading axis: a line chart only zooms in when the values are close together, and the axis labels always show the true scale.</p></div>
  <div class="card"><h3>Two quirks in the data</h3><p>Nigeria's 2015 primary enrolment (25.6%) looks wrong next to 78.9% in 2016 — it is the figure the Bank publishes, so it stays, gaps and all. And Nigeria's dollar GDP fell sharply in 2024 after the naira was devalued; that is a currency effect, not a collapse in output.</p></div>
</div>
<h2>About this site</h2>
<p>NationAtlas is an original site built for the make.fun “best national statistics site” competition. Its design, text and charts are its own; the figures are World Bank Open Data, used under the Bank's open terms. No cookies, no tracking, no network requests — open the files and it works.</p>`;
}

export function missing() {
  return `<h1>Not found</h1><p>There is no page at this address. <a href="#/">Back to the overview</a>.</p>`;
}
