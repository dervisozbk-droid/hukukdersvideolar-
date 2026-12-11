// Kullanım: node capture.js <cikti_klasoru> [kare_listesi(virgüllü saniye) | all] [isçi_sayısı]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const out = process.argv[2], which = process.argv[3] || 'all', workers = +(process.argv[4] || 4);
const FPS = 30, DUR = 52.4;
const beats = fs.readFileSync(path.join(__dirname, '..', 'beats2.json'), 'utf8');
const lyr = [];
const sp = path.join(__dirname, 'sozler.txt');
if (fs.existsSync(sp)) for (const line of fs.readFileSync(sp, 'utf8').split('\n')) {
  if (!line.trim() || line.startsWith('#') || !line.includes('|')) continue;
  const [tm, ...rest] = line.split('|'); const txt = rest.join('|').trim(); if (!txt) continue;
  const [a, b] = tm.split('-').map(Number); lyr.push([a, b, txt]);
}
fs.mkdirSync(out, { recursive: true });
const times = which === 'all' ? [...Array(Math.round(DUR * FPS)).keys()].map(i => i / FPS) : which.split(',').map(Number);
(async () => {
  const browser = await chromium.launch();
  const url = 'file://' + path.join(__dirname, 'scene.html');
  let next = 0, done = 0; const t0 = Date.now();
  await Promise.all([...Array(workers)].map(async () => {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    page.on('console', m => { if (m.type() === 'error') console.error('PAGE:', m.text()); });
    page.on('pageerror', e => console.error('PAGEERR:', e.message));
    await page.addInitScript(`window.BEATS=${beats};window.LYRICS=${JSON.stringify(lyr)};`);
    await page.goto(url); await page.waitForFunction('window.ready === true', null, { timeout: 120000 });
    while (next < times.length) {
      const k = next++, t = times[k];
      const data = await page.evaluate(t => { render(t); return document.getElementById('c').toDataURL('image/jpeg', 0.93); }, t);
      const name = which === 'all' ? `f${String(k).padStart(5, '0')}.jpg` : `t_${t}.jpg`;
      fs.writeFileSync(path.join(out, name), Buffer.from(data.split(',')[1], 'base64'));
      if (++done % 100 === 0) console.log(`${done}/${times.length} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
    await page.close();
  }));
  await browser.close();
  console.log('ok', done);
})();
