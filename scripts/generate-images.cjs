// Renders public/og.png (1200×630) and public/logo.png (512×512) from HTML
// using the pre-installed Playwright Chromium. Run: node scripts/generate-images.cjs
const { chromium } = require('playwright');
const path = require('path');
const mark = (s) => `<svg width="${s}" height="${s}" viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="14.25" stroke="#ece9e2" stroke-opacity=".35" stroke-width="1.5"/><path d="M3.5 17.5h6l2.2-5.5 3.6 11 3-8.5 1.9 3h3.3l2.5-4h3.5" stroke="#f2b84b" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16" cy="16" r="2" fill="#ece9e2"/></svg>`;
const og = `<html><body style="margin:0;width:1200px;height:630px;background:#060708;color:#ece9e2;font-family:'Inter Tight',system-ui,sans-serif;position:relative;overflow:hidden">
<div style="position:absolute;right:-120px;top:-60px;width:760px;height:760px;background:radial-gradient(closest-side,rgba(242,184,75,.16),transparent 70%)"></div>
<div style="position:absolute;right:150px;top:115px;opacity:.9">${mark(400)}</div>
<div style="position:absolute;left:80px;top:80px;font:500 18px monospace;letter-spacing:.2em;color:#8b8a85">INTELLIGENCE / 001</div>
<div style="position:absolute;left:80px;top:200px;font-weight:700;font-size:86px;line-height:.92;letter-spacing:-.045em;text-transform:uppercase;width:640px">AI Pulse<br/>Grow</div>
<div style="position:absolute;left:80px;top:395px;font:italic 44px Georgia,serif;color:#f2b84b">Intelligence behind growth.</div>
<div style="position:absolute;left:80px;bottom:70px;font-size:22px;color:#b9b6ae;width:640px">Business, growth, creative, market, campaign and performance intelligence — connected.</div>
</body></html>`;
const logo = `<html><body style="margin:0;width:512px;height:512px;background:#060708;display:grid;place-items:center">${mark(400)}</body></html>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.setContent(og); await p.screenshot({ path: path.join(__dirname, '../public/og.png') });
  await p.setViewportSize({ width: 512, height: 512 });
  await p.setContent(logo); await p.screenshot({ path: path.join(__dirname, '../public/logo.png') });
  await b.close();
  console.log('generated public/og.png and public/logo.png');
})();
