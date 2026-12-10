import { chromium } from 'playwright';
import fs from 'fs';
const file = 'file://' + process.argv[2];
const html = fs.readFileSync(process.argv[2], 'utf8');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('PASS', m) } else { fail++; console.log('FAIL', m) } };
ok(!/[—–]/.test(html), 'немає довгих тире');
const browser = await chromium.launch({ channel: 'chrome' });
for (const [w, h, name] of [[360, 780, 'phone-360'], [390, 844, 'iphone-390'], [768, 1024, 'tablet-768'], [1280, 900, 'desktop-1280']]) {
  for (const scheme of ['light', 'dark']) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/fonts\.g|ERR_FAILED/.test(m.text())) errs.push(m.text()) });
    await page.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
    await page.goto(file);
    ok(errs.length === 0, `${name}/${scheme}: без помилок JS ${errs.join('; ')}`);
    const ov = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    ok(ov <= 0, `${name}/${scheme}: немає горизонтального скролу (${ov}px)`);
    if (scheme === 'light') {
      const wide = await page.evaluate(() => [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 1 && !e.closest('.links,.route,svg') }).map(e => e.className || e.tagName).slice(0, 5));
      ok(wide.length === 0, `${name}: жоден елемент не виходить за екран ${wide}`);
      const small = await page.evaluate(() => [...document.querySelectorAll('.bingo button,.pbingo button,.chk label,.btn,.vids a,#breset,#preset')].filter(e => e.getBoundingClientRect().height < 44).length);
      ok(small === 0, `${name}: усі кнопки мінімум 44px`);
    }
    await page.screenshot({ path: `${process.env.P||''}shot-${name}-${scheme}.png`, fullPage: scheme === 'light' && (w === 390 || w === 1280) });
    await ctx.close();
  }
}
// content and behaviour
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await ctx.newPage();
await page.route(/fonts\./, r => r.abort());
await page.clock.setFixedTime(new Date('2026-12-10T02:00:00Z'));
await page.goto(file);
const n = s => page.locator(s).count();
ok(await n('#people > *') === 6, '6 учасників');
const names = await page.locator('#people h3').allTextContents();
ok(JSON.stringify([...names].sort()) === JSON.stringify(['Саша', 'Мама Саші', 'Тітка Іра', 'Оля', 'Іван', 'Олексій'].sort()), 'імена правильні: ' + names.join(', '));
const roles = await page.locator('#people').innerText();
ok(/5-6/.test(roles) && /9 рок/.test(roles) && /9 клас/.test(roles) && /1 курсу/.test(roles), 'вік дітей вказано правильно');
ok(await n('#dayList > article') === 5, '5 днів програми');
ok(await n('#cityList .city') === 3, '3 міста з картками (Братислава лише ночівля)');
ok(await n('.vids a') === 9, '9 відео');
const hrefs = await page.locator('.vids a').evaluateAll(a => a.map(x => x.href));
ok(hrefs.every(h => /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/.test(h)), 'посилання на відео коректного формату');
ok(new Set(hrefs).size === 9, 'відео не повторюються');
ok(await n('#foodList .f') === 6, '6 смаколиків');
ok(await n('#packList li') === 12, '12 речей у списку');
ok(await n('#bingo button') === 16, '16 клітинок бінго');
ok(!(await page.locator('#cityList .city h3').allTextContents()).includes('Братислава'), 'Братислава без картки міста');
ok((await page.textContent('#dayList')).includes('лише ночівля') || (await page.textContent('#dayList')).includes('тільки ночівля'), 'день 2: Братислава лише ночівля');
const anchors = await page.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href')).filter(h => !document.querySelector(h)));
ok(anchors.length === 0, 'усі внутрішні посилання ведуть на розділи ' + anchors);
ok((await page.textContent('#cdText')).includes('До старту'), 'до 5:00 показує відлік до старту');
ok(await page.textContent('#cdH') === '01', 'відлік: 1 година до старту');
await page.clock.setFixedTime(new Date('2026-12-11T05:30:15Z'));
await page.reload();
ok((await page.textContent('#cdText')).includes('Ми в подорожі'), 'після 5:00 рахує час у подорожі');
ok(await page.textContent('#cdD') === '1' && await page.textContent('#cdH') === '02' && await page.textContent('#cdM') === '30' && await page.textContent('#cdS') === '15', 'таймер: 1 день 02:30:15');
ok(!(await page.content()).includes('До повернення'), 'немає відліку до повернення');
ok(await n('#dayList .now') === 1, 'сьогоднішній день підсвічено');
await page.locator('#pk0').check(); await page.locator('#pk1').check();
ok((await page.textContent('#pmeta')).includes('2 з 12'), 'галочки в списку рахуються');
await page.reload();
ok(await page.locator('#pk1').isChecked(), 'галочки зберігаються після перезавантаження');
for (const i of [0, 1, 2, 3]) await page.locator('#bg' + i).click();
ok((await page.textContent('#win')).includes('Бінго'), 'ряд у бінго дає «Бінго!»');
await page.locator('#breset').click();
ok((await page.textContent('#win')).includes('0 з 16'), 'бінго очищується');
await page.clock.setFixedTime(new Date('2026-12-15T10:00:00Z'));
await page.reload();
ok((await page.textContent('#cdText')).includes('завершилась'), 'після подорожі показує завершення');
if (await n('#pbingo button')) { const ctx2 = await browser.newContext({ viewport: { width: 390, height: 844 } }); const p2 = await ctx2.newPage(); await p2.route(/fonts\./, r => r.abort()); await p2.clock.setFixedTime(new Date('2026-12-11T20:30:00Z')); await p2.goto(file); ok(await p2.locator('#pbingo button').count() === 9, 'картинкове бінго: 9 клітинок'); for (let i = 0; i < 9; i++) await p2.locator('#pb' + i).click(); ok((await p2.textContent('#pwin')).includes('Ура'), 'картинкове бінго: перемога'); ok((await p2.textContent('#where')).includes('Братислав'), 'карта: 11.12 о 22:30 автобус у Братиславі'); const tr = await p2.locator('#tok').getAttribute('transform'); ok(/translate/.test(tr), 'карта: автобус намальовано'); await p2.clock.setFixedTime(new Date('2026-12-10T08:00:00Z')); await p2.reload(); ok((await p2.textContent('#where')).includes('в дорозі до міста Будапешт'), 'карта: 10.12 вдень в дорозі до Будапешта'); await ctx2.close(); }
await browser.close();
console.log(`\n${pass} пройдено, ${fail} не пройдено`);
process.exit(fail ? 1 : 0);
