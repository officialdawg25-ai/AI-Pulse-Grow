// Renders public/og.png (1200×630), public/logo.png (512×512) and writes
// public/favicon.svg from the official AI PulseGrow network mark (same node
// map as src/components/Logo.astro). Uses the pre-installed Playwright Chromium.
// Run: node scripts/generate-images.cjs
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const ORANGE = '#fc7834';
const INK = '#050505';
const nodes = [
  [21, 92, 10], [97, 105, 15], [155, 55, 10], [290, 18, 10], [254, 104, 21],
  [151, 174, 30], [245, 186, 15], [61, 205, 10], [111, 256, 10], [180, 265, 15],
  [283, 242, 10], [44, 283, 15], [276, 310, 21],
];
const edges = [
  [1, 2], [1, 8], [2, 3], [2, 6], [2, 8], [3, 6], [3, 4], [3, 5], [4, 5], [5, 6], [5, 7], [6, 7],
  [6, 8], [6, 9], [6, 10], [7, 11], [8, 9], [8, 12], [9, 12], [9, 10], [10, 11], [10, 13], [11, 13],
].map(([a, b]) => [a - 1, b - 1]);

const person = (R) =>
  `M0 ${-0.62 * R}a${0.15 * R} ${0.15 * R} 0 1 1 0 ${0.3 * R}a${0.15 * R} ${0.15 * R} 0 1 1 0 ${-0.3 * R}Z` +
  `M${-0.2 * R} ${-0.26 * R}h${0.4 * R}v${0.42 * R}h${-0.06 * R}v${0.48 * R}h${-0.11 * R}v${-0.42 * R}h${-0.06 * R}v${0.42 * R}h${-0.11 * R}v${-0.48 * R}h${-0.06 * R}Z`;

function mark(size, { glyphs = true, rScale = 1, stroke = 3.6 } = {}) {
  const lines = edges.map(([a, b]) => `<line x1="${nodes[a][0]}" y1="${nodes[a][1]}" x2="${nodes[b][0]}" y2="${nodes[b][1]}"/>`).join('');
  const dots = nodes.map(([x, y, r]) => {
    const R = r * rScale;
    return `<g transform="translate(${x} ${y})"><circle r="${R}" fill="${ORANGE}"/>${glyphs ? `<path d="${person(R)}" fill="${INK}"/>` : ''}</g>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="-2 -6 316 350"><g stroke="${ORANGE}" stroke-width="${stroke}" stroke-linecap="round">${lines}</g>${dots}</svg>`;
}

// Favicon: dark tile, thicker links, enlarged nodes, no glyphs (legible at 16px).
const fav = mark(32, { glyphs: false, rScale: 1.7, stroke: 13 })
  .replace('<svg ', '<svg ')
  .replace(/width="32" height="32" viewBox="-2 -6 316 350">/, 'viewBox="-40 -38 392 422"><rect x="-40" y="-38" width="392" height="422" rx="86" fill="#0b0b0c"/>');
fs.writeFileSync(path.join(__dirname, '../public/favicon.svg'), fav + '\n');

const og = `<html><body style="margin:0;width:1200px;height:630px;background:${INK};color:#ededed;font-family:Arial,'Liberation Sans',sans-serif;position:relative;overflow:hidden">
<div style="position:absolute;right:-60px;top:-40px;width:720px;height:720px;background:radial-gradient(closest-side,rgba(252,120,52,.10),transparent 70%)"></div>
<div style="position:absolute;right:110px;top:95px">${mark(420)}</div>
<div style="position:absolute;left:80px;top:84px;font:400 17px Arial,'Liberation Sans',sans-serif;letter-spacing:.2em;color:#8a8a8a">INTELLIGENCE BEHIND GROWTH</div>
<div style="position:absolute;left:80px;top:228px;font-weight:600;font-size:64px;line-height:1;letter-spacing:.12em;text-transform:uppercase;color:#c4c4c4">AI PulseGrow</div>
<div style="position:absolute;left:82px;top:318px;font-size:17px;font-weight:500;letter-spacing:.12em;text-transform:uppercase;color:${ORANGE}">Amplify your presence, accelerate your growth</div>
<div style="position:absolute;left:80px;bottom:72px;font-size:22px;line-height:1.35;color:#b8b8b8;width:560px">Business, growth, creative, market, campaign and performance intelligence — connected.</div>
</body></html>`;
const logo = `<html><body style="margin:0;width:512px;height:512px;background:${INK};display:grid;place-items:center">${mark(420)}</body></html>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.setContent(og); await p.screenshot({ path: path.join(__dirname, '../public/og.png') });
  await p.setViewportSize({ width: 512, height: 512 });
  await p.setContent(logo); await p.screenshot({ path: path.join(__dirname, '../public/logo.png') });
  await b.close();
  console.log('generated public/favicon.svg, public/og.png and public/logo.png');
})();
