import { chromium } from 'playwright';
import { spawn } from 'child_process';
const dir = process.argv[2];
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('PASS', m) } else { fail++; console.log('FAIL', m) } };
const srv = spawn('npx', ['http-server', dir, '-p', '8099', '-s', '-c-1'], { stdio: 'ignore' });
await new Promise(r => setTimeout(r, 2500));
const days = ['2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13', '2026-12-14'];
const one = (t) => ({ daily: { time: days, weather_code: [3, 71, 0, 61, 2], temperature_2m_max: [t, t + 1, t + 2, t + 1, t], temperature_2m_min: [t - 5, t - 4, t - 3, t - 4, t - 5], precipitation_probability_max: [10, 80, 0, 60, 20] } });
const mock = async ctx => {
  await ctx.route(/open-meteo\.com/, r => r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify([one(3), one(2), one(4), one(1), one(0)]) }));
  await ctx.route(/er-api\.com/, r => r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ result: 'success', rates: { EUR: 1 / 50, HUF: 1 / 0.125, CZK: 1 / 2 } }) }));
  await ctx.route(/fonts\./, r => r.abort());
};
const browser = await chromium.launch({ channel: 'chrome' });
for (const page of ['index.html', 'apple.html', 'material.html']) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await mock(ctx);
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.clock.setFixedTime(new Date('2026-12-11T12:00:00'));
  await p.goto('http://localhost:8099/' + page);
  await p.waitForSelector('#rWx .r-day');
  ok(errs.length === 0, `${page}: без помилок JS ${errs}`);
  ok(await p.locator('#rWx .r-day').count() === 5, `${page}: погода для 5 зупинок`);
  ok((await p.textContent('#rWx')).includes('Братислава (ночівля)'), `${page}: Братислава позначена як ночівля`);
  ok(await p.locator('#rWx .r-day.now').count() === 2, `${page}: сьогоднішні дні підсвічено`);
  ok(await p.locator('#rPh tr').count() === 9, `${page}: 9 фраз`);
  ok(await p.getAttribute('#rTab-hu', 'aria-selected') === 'true', `${page}: 11.12 відкрита угорська`);
  await p.click('#rTab-cs');
  ok((await p.textContent('#rPh')).includes('Děkuji'), `${page}: перемикання на чеську`);
  ok((await p.textContent('#rRates')).includes('50.00 ₴'), `${page}: курс євро показано`);
  ok((await p.textContent('#rRates')).includes('12.50 ₴'), `${page}: курс 100 форинтів показано`);
  await p.fill('#rAmt', '20'); await p.selectOption('#rCur', 'CZK');
  ok((await p.textContent('#rOut')).includes('40'), `${page}: конвертер 20 CZK = 40 ₴`);
  ok(await p.getAttribute('.r-sos', 'href') === 'tel:112', `${page}: кнопка 112`);
  await p.fill('#rC-guide', '+380 00 000 0000');
  await p.reload(); await p.waitForSelector('#rWx .r-day');
  ok(await p.inputValue('#rC-guide') === '+380 00 000 0000', `${page}: контакт зберігся`);
  const ov = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  ok(ov <= 0, `${page}: розділ не ламає мобільну ширину`);
  if (page === 'index.html') await p.locator('#onroad').screenshot({ path: 'road-phone.png' });
  // offline
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.reload(); await p.waitForTimeout(800);
  await ctx.setOffline(true);
  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.waitForSelector('#rWx .r-day', { timeout: 5000 }).catch(() => {});
  ok(await p.locator('#cityList .city').count() >= 3, `${page}: офлайн сторінка відкривається`);
  ok(await p.locator('#rWx .r-day').count() === 5, `${page}: офлайн погода зі збереженого`);
  ok(await p.locator('#road.offline').count() === 1, `${page}: офлайн показано плашку`);
  for (const other of ['index.html', 'apple.html', 'material.html']) {
    const r = await p.goto('http://localhost:8099/' + other, { waitUntil: 'domcontentloaded' }).catch(() => null);
    ok(r && (await p.locator('#road').count()) === 1, `${page}: офлайн відкривається і ${other}`);
  }
  await ctx.close();
}
await browser.close(); srv.kill();
console.log(`\n${pass} пройдено, ${fail} не пройдено`);
process.exit(fail ? 1 : 0);
