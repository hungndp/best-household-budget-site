// Hand-built inline SVG charts — no library, no network. Every chart is drawn
// from the numbers it is given, so a figure on a chart always matches the same
// figure in the tables beside it.

const PALETTE = ['#2563eb', '#0891b2', '#059669', '#d97706', '#dc2626', '#7c3aed', '#db2777', '#65a30d', '#475569', '#ea580c'];

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Horizontal bars: label | bar | value. Used for spending by category.
export function hbarChart(rows, opts = {}) {
  const w = opts.width || 640;
  const rowH = 34;
  const labelW = 150;
  const valW = 92;
  const max = Math.max(...rows.map((r) => r.value), 1);
  const h = rows.length * rowH + 8;
  let out = `<svg viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="Bar chart" xmlns="http://www.w3.org/2000/svg">`;
  rows.forEach((r, i) => {
    const y = 8 + i * rowH;
    const bw = Math.max(2, ((w - labelW - valW - 16) * r.value) / max);
    const fill = PALETTE[i % PALETTE.length];
    out += `<text x="0" y="${y + 15}" font-size="13" fill="#1e293b">${esc(r.label)}</text>`;
    out += `<rect x="${labelW}" y="${y}" width="${bw}" height="20" rx="4" fill="${fill}"/>`;
    out += `<text x="${labelW + bw + 8}" y="${y + 15}" font-size="13" font-weight="600" fill="#0f172a">${esc(r.display)}</text>`;
  });
  out += '</svg>';
  return out;
}

// Grouped vertical bars: one group per month, one bar per series.
export function groupBarChart(months, series, opts = {}) {
  const w = opts.width || 680;
  const h = opts.height || 260;
  const padL = 52;
  const padB = 28;
  const padT = 18;
  const max = Math.max(...series.flatMap((s) => s.values), 1);
  const gw = (w - padL - 12) / months.length;
  const bw = Math.min(26, (gw - 14) / series.length);
  let out = `<svg viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="Monthly bars" xmlns="http://www.w3.org/2000/svg">`;
  for (let g = 0; g <= 4; g++) {
    const v = (max * g) / 4;
    const y = padT + ((h - padB - padT) * (4 - g)) / 4;
    out += `<line x1="${padL}" y1="${y}" x2="${w - 8}" y2="${y}" stroke="#e2e8f0" stroke-width="1"/>`;
    out += `<text x="${padL - 6}" y="${y + 4}" font-size="11" text-anchor="end" fill="#64748b">${(v / 1000000).toFixed(0)}M</text>`;
  }
  months.forEach((m, i) => {
    const x0 = padL + i * gw + (gw - bw * series.length) / 2;
    series.forEach((s, j) => {
      const v = s.values[i];
      const bh = ((h - padB - padT) * v) / max;
      out += `<rect x="${x0 + j * bw}" y="${h - padB - bh}" width="${bw - 2}" height="${bh}" rx="3" fill="${s.color}"><title>${esc(m)} ${esc(s.name)}: ${esc(s.display[i])}</title></rect>`;
    });
    out += `<text x="${padL + i * gw + gw / 2}" y="${h - 8}" font-size="12" text-anchor="middle" fill="#334155">${esc(m)}</text>`;
  });
  out += '</svg>';
  return out;
}

// Line chart with dots and value labels. Used for the savings-rate trend.
export function lineChart(points, opts = {}) {
  const w = opts.width || 680;
  const h = opts.height || 240;
  const padL = 44;
  const padB = 28;
  const padT = 26;
  const min = Math.min(...points.map((p) => p.value));
  const max = Math.max(...points.map((p) => p.value));
  const lo = Math.max(0, min - (max - min) * 0.5);
  const hi = max + (max - min) * 0.5;
  const x = (i) => padL + (i * (w - padL - 16)) / (points.length - 1);
  const y = (v) => padT + ((h - padB - padT) * (hi - v)) / (hi - lo);
  let out = `<svg viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="Line chart" xmlns="http://www.w3.org/2000/svg">`;
  for (let g = 0; g <= 3; g++) {
    const v = lo + ((hi - lo) * g) / 3;
    const gy = y(v);
    out += `<line x1="${padL}" y1="${gy}" x2="${w - 8}" y2="${gy}" stroke="#e2e8f0" stroke-width="1"/>`;
    out += `<text x="${padL - 6}" y="${gy + 4}" font-size="11" text-anchor="end" fill="#64748b">${v.toFixed(1)}%</text>`;
  }
  const d = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ');
  out += `<path d="${d}" fill="none" stroke="#059669" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
  points.forEach((p, i) => {
    out += `<circle cx="${x(i)}" cy="${y(p.value)}" r="5" fill="#059669" stroke="#fff" stroke-width="2"><title>${esc(p.label)}: ${p.value.toFixed(1)}%</title></circle>`;
    out += `<text x="${x(i)}" y="${y(p.value) - 10}" font-size="12" font-weight="600" text-anchor="middle" fill="#065f46">${p.value.toFixed(1)}%</text>`;
    out += `<text x="${x(i)}" y="${h - 8}" font-size="12" text-anchor="middle" fill="#334155">${esc(p.label)}</text>`;
  });
  out += '</svg>';
  return out;
}

// One-decimal shares that always display as exactly 100.0: round every row
// to one decimal, then give the last row (the "Other" catch-all) the residual
// 100.0 minus the rest, so the legend can never add up to 99.9 or 100.1.
export function reconciledShares(rows, total) {
  if (!total) return rows.map((r) => ({ ...r, share: 0 }));
  const shares = rows.map((r) => Math.round((r.value / total) * 1000) / 10);
  const head = shares.slice(0, -1).reduce((s, x) => s + x, 0);
  shares[shares.length - 1] = Math.round((100 - head) * 10) / 10;
  return rows.map((r, i) => ({ ...r, share: shares[i] }));
}

// Donut: shares of a total, with a centre label. The caller passes rows that
// already carry a `share` (see reconciledShares): the slices are drawn from
// the values, so the ring is always complete, and the legend prints the
// shares, which always add to exactly 100.0 — a donut whose legend totals
// 89% reads as broken, however pretty the ring looks.
export function donutChart(rows, centre, opts = {}) {
  const size = opts.size || 220;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const total = rows.reduce((s, x) => s + x.value, 0) || 1;
  let a0 = -Math.PI / 2;
  let out = `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Share chart" xmlns="http://www.w3.org/2000/svg">`;
  rows.forEach((row, i) => {
    const frac = row.value / total;
    const a1 = a0 + frac * Math.PI * 2;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const shareNote = row.share !== undefined ? ` — ${row.share.toFixed(1)}%` : '';
    out += `<path d="M ${cx} ${cy} L ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z" fill="${PALETTE[i % PALETTE.length]}"><title>${esc(row.label)}: ${esc(row.display)}${shareNote}</title></path>`;
    a0 = a1;
  });
  out += `<circle cx="${cx}" cy="${cy}" r="${r - 34}" fill="#fff"/>`;
  out += `<text x="${cx}" y="${cy - 2}" font-size="15" font-weight="700" text-anchor="middle" fill="#0f172a">${esc(centre)}</text>`;
  out += `<text x="${cx}" y="${cy + 16}" font-size="11" text-anchor="middle" fill="#64748b">of spending</text>`;
  out += '</svg>';
  return out;
}
