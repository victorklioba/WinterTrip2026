import { chromium } from 'playwright';
const dir = process.argv[2]; const pages = (process.argv[3] || 'index.html,apple.html,material.html').split(',');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++ } else { fail++; console.log('FAIL', m) } };
const days = ['2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13', '2026-12-14'];
const one = t => ({ daily: { time: days, weather_code: [3, 71, 0, 61, 2], temperature_2m_max: [t, -12, t + 2, t + 1, t], temperature_2m_min: [t - 5, -18, t - 3, t - 4, t - 5], precipitation_probability_max: [10, 100, 0, 60, 20] } });
const browser = await chromium.launch({ channel: 'chrome' });
for (const page of pages) for (const w of [320, 375, 390, 430, 768]) for (const scheme of ['light', 'dark']) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 800 }, colorScheme: scheme, deviceScaleFactor: 2 });
  await ctx.route(/open-meteo\.com/, r => r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify([one(3), one(2), one(4), one(1), one(0)]) }));
  await ctx.route(/er-api\.com/, r => r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ result: 'success', rates: { EUR: 1 / 50.37, HUF: 1 / 0.1288, CZK: 1 / 2.05 } }) }));
  const p = await ctx.newPage();
  await p.clock.setFixedTime(new Date('2026-12-11T12:00:00'));
  await p.goto('file://' + dir + '/' + page);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(700);
  const bad = await p.evaluate(() => {
    const out = [];
    const boxed = e => { const s = getComputedStyle(e); return (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== 'transparent') || parseFloat(s.borderTopWidth) > 0 || e.matches('button,a.btn,.lnk,input,select'); };
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const t = walker.currentNode; if (!t.textContent.trim()) continue;
      const el = t.parentElement; if (el.closest('svg,script,style')) continue;
      const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
      const r = document.createRange(); r.selectNodeContents(t);
      const rects = [...r.getClientRects()].filter(x => x.width > 0); if (!rects.length) continue;
      let box = el; while (box && box !== document.body && !boxed(box)) box = box.parentElement;
      const own = el.closest('a,button'); if (own && getComputedStyle(own).display !== 'inline' && (!box || own.contains(box) || box.contains(own))) box = own;
      const br = (box && box !== document.body ? box : document.documentElement).getBoundingClientRect();
      const lim = box === document.body || !box ? { left: 0, right: innerWidth } : br;
      for (const q of rects) if (q.right > lim.right + 1.5 || q.left < lim.left - 1.5) { out.push(`"${t.textContent.trim().slice(0, 40)}" виходить за ${box && box.className ? '.' + String(box.className).split(' ')[0] : box ? box.tagName : 'екран'} на ${Math.round(Math.max(q.right - lim.right, lim.left - q.left))}px`); break; }
    }
    if (document.documentElement.scrollWidth > innerWidth) out.push('горизонтальний скрол ' + (document.documentElement.scrollWidth - innerWidth) + 'px');
    return [...new Set(out)];
  });
  ok(bad.length === 0, `${page} ${w}px ${scheme}:\n   ` + bad.join('\n   '));
  if (scheme === 'light' && (w === 320 || w === 390)) await p.screenshot({ path: `ov-${page}-${w}.png`, fullPage: true });
  await ctx.close();
}
await browser.close();
console.log(`\n${pass} пройдено, ${fail} не пройдено`);
process.exit(fail ? 1 : 0);
