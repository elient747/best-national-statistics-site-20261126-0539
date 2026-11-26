// Pure-SVG charts for NationAtlas. No libraries, no network: every chart is drawn
// from the site's own data at render time. Gaps (null) break a line; a series with
// fewer than two points renders as dots only.

const NS = 'http://www.w3.org/2000/svg';
const BLUE = '#0b5fa5';
const ORANGE = '#e07b00';

function niceTicks(min, max, count = 4) {
  if (min === max) { min -= 1; max += 1; }
  const span = max - min;
  const step0 = span / count;
  const mag = Math.pow(10, Math.floor(Math.log10(step0)));
  const norm = step0 / mag;
  const step = (norm < 1.5 ? 1 : norm < 3.5 ? 2 : norm < 7.5 ? 5 : 10) * mag;
  const lo = Math.floor(min / step) * step;
  const ticks = [];
  for (let v = lo; v <= max + step * 0.001; v += step) ticks.push(v);
  return ticks;
}

function fmtTick(v) {
  const a = Math.abs(v);
  if (a >= 1000) return v.toLocaleString('en-US', { maximumFractionDigits: 0 });
  if (a >= 100) return v.toLocaleString('en-US', { maximumFractionDigits: 0 });
  if (Number.isInteger(v)) return String(v);
  return v.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

// series: [{label, color, values: [v|null...] per YEARS}], years: [2015..2024]
// Returns an SVG string, viewBox 760x300 (responsive via CSS width:100%).
export function lineChart(series, years, { yLabel = '' } = {}) {
  const W = 760, H = 300, L = 64, R = 14, T = 14, B = 30;
  const all = series.flatMap((s) => s.values.filter((v) => v !== null));
  if (!all.length) return '<p class="muted">No data for this chart.</p>';
  let min = Math.min(...all), max = Math.max(...all);
  if (min > 0 && min / max > 0.55) min = min * 0.92; // keep the line readable, never fake a zero
  else if (min >= 0) min = 0;
  const ticks = niceTicks(min, max);
  const yMax = Math.max(max, ticks[ticks.length - 1]);
  const yMin = Math.min(min, ticks[0]);
  const x = (i) => L + (i / (years.length - 1)) * (W - L - R);
  const y = (v) => T + (1 - (v - yMin) / (yMax - yMin)) * (H - T - B);
  let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Line chart, ${yLabel}">`;
  for (const t of ticks) {
    s += `<line x1="${L}" y1="${y(t)}" x2="${W - R}" y2="${y(t)}" stroke="#e3e9ef" stroke-width="1"/>`;
    s += `<text x="${L - 8}" y="${y(t) + 4}" text-anchor="end" font-size="11" fill="#5a6b7d">${fmtTick(t)}</text>`;
  }
  for (let i = 0; i < years.length; i++) {
    s += `<text x="${x(i)}" y="${H - 8}" text-anchor="middle" font-size="11" fill="#5a6b7d">${years[i]}</text>`;
  }
  for (const ser of series) {
    const pts = ser.values.map((v, i) => (v === null ? null : [x(i), y(v)]));
    let path = '';
    let started = false;
    for (const p of pts) {
      if (!p) { started = false; continue; }
      path += `${started ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)} `;
      started = true;
    }
    if (path) {
      s += `<path d="${path}" fill="none" stroke="${ser.color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
      // area fill under the first series only
      if (ser === series[0]) {
        const first = pts.find(Boolean), last = [...pts].reverse().find(Boolean);
        if (first && last) s += `<path d="${path}L${last[0].toFixed(1)},${y(yMin)} L${first[0].toFixed(1)},${y(yMin)} Z" fill="${ser.color}" opacity="0.07"/>`;
      }
    }
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p) s += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.2" fill="#fff" stroke="${ser.color}" stroke-width="2"><title>${ser.label} ${years[i]}: ${ser.values[i]}</title></circle>`;
    }
  }
  s += '</svg>';
  return s;
}

// rows: [{label, value, color?}] — horizontal bars, sorted by the caller.
export function barChart(rows, { unit = '' } = {}) {
  const max = Math.max(...rows.map((r) => r.value));
  if (!max || max <= 0) return '<p class="muted">No data for this chart.</p>';
  return rows.map((r) => {
    const pct = (r.value / max) * 100;
    return `<div class="bar-row"><span>${escapeHtml(r.label)}</span><span class="bar"><i class="${r.alt ? 'alt' : ''}" style="width:${pct.toFixed(1)}%"></i></span><span class="val">${fmtVal(r.value)}${unit ? ' ' + unit : ''}</span></div>`;
  }).join('');
}

export function fmtVal(v) {
  if (v === null || v === undefined) return '—';
  return Number(v).toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

export { BLUE, ORANGE };
