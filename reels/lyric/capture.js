// node capture.js <data.json> <cfg.json> <kare_klasoru> [saniyeler,virgüllü | all]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [dataP, cfgP, out, which = 'all'] = process.argv.slice(2);
const data = fs.readFileSync(dataP, 'utf8'), cfg = fs.readFileSync(cfgP, 'utf8');
const dur = JSON.parse(data).dur, FPS = 30;
fs.mkdirSync(out, { recursive: true });
const times = which === 'all' ? [...Array(Math.round(dur * FPS)).keys()].map(i => i / FPS) : which.split(',').map(Number);
(async () => {
  const browser = await chromium.launch(); let next = 0, done = 0, chorus = null;
  await Promise.all([0, 1, 2, 3].map(async () => {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    page.on('pageerror', e => console.error('PAGEERR', e.message));
    await page.addInitScript(`window.DATA=${data};window.CFG=${cfg};`);
    await page.goto('file://' + path.join(__dirname, 'lyric.html'));
    await page.waitForFunction('window.ready===true', null, { timeout: 60000 });
    chorus = await page.evaluate(() => window.CHORUS);
    while (next < times.length) {
      const k = next++, t = times[k];
      const d = await page.evaluate(t => { render(t); return document.getElementById('c').toDataURL('image/jpeg', 0.94); }, t);
      fs.writeFileSync(path.join(out, which === 'all' ? `f${String(k).padStart(5, '0')}.jpg` : `t_${t}.jpg`), Buffer.from(d.split(',')[1], 'base64'));
      if (++done % 300 === 0) console.log(done + '/' + times.length);
    }
  }));
  fs.writeFileSync(path.join(out, 'chorus.json'), JSON.stringify(chorus));
  await browser.close(); console.log('ok', done);
})();
