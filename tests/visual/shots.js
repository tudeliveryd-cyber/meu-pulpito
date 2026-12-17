// Capturas de todas as telas do app (modo local, sem Firebase), para revisar o visual.
// Uso: node tests/visual/shots.js [pasta-de-saida]
// Variáveis: MP_DEV (iphone,android,tablet,desktop), MP_LANGS (pt,es), MP_THEMES (light,dark), MP_SCREENS (lista)
const { chromium, webkit, devices } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const OUT = path.resolve(process.argv[2] || '/tmp/shots');
const PORT = 4330;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.ico': 'image/x-icon', '.gz': 'application/gzip' };
function serve() {
  return http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0].split('#')[0]);
    let f = path.join(ROOT, p);
    if (!f.startsWith(ROOT)) { r.writeHead(403); return r.end(); }
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!fs.existsSync(f)) { r.writeHead(404); return r.end('nf'); }
    r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(r);
  }).listen(PORT, '127.0.0.1');
}
const DEV = {
  iphone: { engine: webkit, opts: { ...devices['iPhone 15'] } },
  android: { engine: chromium, opts: { ...devices['Pixel 7'] } },
  tablet: { engine: webkit, opts: { ...devices['iPad (gen 7)'] } },
  desktop: { engine: chromium, opts: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 } }
};
const now = Date.now();
function seed(lang) {
  const pt = lang === 'pt';
  const S = (id, title, ref, pts, extra) => Object.assign({ id, lang, category: '', fav: false, created: now - 864e5 * 9, updated: now - 864e5, log: [], v: 2,
    html: `<h1>${title}</h1><blockquote data-ref="${ref}"></blockquote><h2>${pt ? 'Introdução' : 'Introducción'}</h2><p>${pt ? 'Todos nós já passamos por noites longas. Deus não abandona o seu povo no vale.' : 'Todos hemos pasado noches largas. Dios no abandona a su pueblo en el valle.'}</p>` +
      pts.map((p, i) => `<h2>${p}</h2><p>${pt ? 'Explicação do texto e aplicação para a igreja hoje.' : 'Explicación del texto y aplicación para la iglesia hoy.'}</p><blockquote data-ref="${ref.split(':')[0]}:${i + 2}"></blockquote>`).join('') +
      `<h2>${pt ? 'Conclusão' : 'Conclusión'}</h2><p>${pt ? 'Resumo e apelo.' : 'Resumen y llamado.'}</p>` }, extra || {});
  const sermons = pt ? [
    S('s1', 'O Senhor é o meu pastor', 'Salmos 23:1-6', ['Ele me guia', 'Ele me consola', 'Ele me acompanha'], { fav: true }),
    S('s2', 'A fé que vence o mundo', '1 João 5:4', ['O que é a fé', 'O inimigo da fé', 'A vitória da fé'], { log: [{ d: now - 864e5 * 3 }] }),
    S('s3', 'O filho pródigo', 'Lucas 15:11-32', ['O pedido', 'A queda', 'O abraço do pai'])
  ] : [
    S('s1', 'El Señor es mi pastor', 'Salmos 23:1-6', ['Él me guía', 'Él me consuela', 'Él me acompaña'], { fav: true }),
    S('s2', 'La fe que vence al mundo', '1 Juan 5:4', ['Qué es la fe', 'El enemigo de la fe', 'La victoria de la fe'], { log: [{ d: now - 864e5 * 3 }] }),
    S('s3', 'El hijo pródigo', 'Lucas 15:11-32', ['El pedido', 'La caída', 'El abrazo del padre'])
  ];
  const d = new Date(now + 864e5 * 3).toISOString().slice(0, 10);
  const agenda = [{ id: 'e1', date: d, time: '19:00', place: 'sede', placeName: '', type: pt ? 'Culto de domingo' : 'Culto dominical', theme: '', sermonId: 's1', desc: '', rem: 60 },
    { id: 'e2', date: new Date(now + 864e5 * 12).toISOString().slice(0, 10), time: '10:00', place: 'sede', placeName: '', type: pt ? 'Escola bíblica' : 'Escuela bíblica', theme: '', sermonId: '', desc: '', rem: 0 }];
  return { sermons, agenda };
}
const ALL = ['login', 'home', 'list', 'editor', 'preach', 'bible', 'dic', 'agenda', 'profile', 'cur', 'devo', 'sug', 'man', 'lic', 'il', 'igr', 'new'];
(async () => {
  const srv = serve();
  const devs = (process.env.MP_DEV || 'iphone').split(',');
  const langs = (process.env.MP_LANGS || 'pt').split(',');
  const themes = (process.env.MP_THEMES || 'light').split(',');
  const screens = process.env.MP_SCREENS ? process.env.MP_SCREENS.split(',') : ALL;
  fs.mkdirSync(OUT, { recursive: true });
  const errs = [];
  for (const dv of devs) {
    const D = DEV[dv];
    const browser = await D.engine.launch(D.engine === chromium && process.env.MP_CHROME ? { executablePath: process.env.MP_CHROME } : {});
    for (const lang of langs) for (const theme of themes) {
      const ctx = await browser.newContext({ ...D.opts, serviceWorkers: 'block', colorScheme: theme, reducedMotion: 'reduce' });
      const page = await ctx.newPage();
      page.on('pageerror', e => errs.push(`${dv}/${lang}/${theme}: ${e.message}`));
      await page.route('**/*', r => { const u = r.request().url(); return (u.startsWith('http://127.0.0.1') || /fonts\.(googleapis|gstatic)\.com/.test(u)) ? r.continue() : r.abort(); });
      const sd = seed(lang);
      await page.addInitScript(({ lang, sd }) => {
        if (sessionStorage.getItem('seeded')) return; sessionStorage.setItem('seeded', '1');
        localStorage.setItem('pulpito.local', 'true');
        localStorage.setItem('pulpito.v1', JSON.stringify(sd.sermons));
        localStorage.setItem('pulpito.agenda', JSON.stringify(sd.agenda));
        localStorage.setItem('pulpito.meta', JSON.stringify({ name: lang === 'pt' ? 'Pr. Daniel' : 'Pr. Daniel', welcomed: 1, onb: 1 }));
        const p = JSON.parse(localStorage.getItem('mp.prefs') || '{}');
        localStorage.setItem('mp.prefs', JSON.stringify(Object.assign(p, { ui: lang, theme: 'auto' })));
      }, { lang, sd });
      await page.goto(`http://127.0.0.1:${PORT}/app/index.html`);
      await page.waitForFunction(() => !!window.mpDS, null, { timeout: 15000 });
      await page.waitForTimeout(800);
      if (screens.includes('login')) { await page.screenshot({ path: path.join(OUT, `${dv}-${lang}-${theme}-login.png`) }); }
      await page.evaluate(() => mpDS.local());
      await page.waitForTimeout(500);
      await page.evaluate(() => document.fonts && document.fonts.ready);
      for (const sc of screens) {
        if (sc === 'login') continue;
        try {
          await page.keyboard.press('Escape').catch(() => {});
          if (sc === 'editor') await page.evaluate(() => mpDS.edit('s1'));
          else if (sc === 'preach') await page.evaluate(() => mpDS.preach('s1'));
          else if (sc === 'new') await page.evaluate(() => mpDS.newSermon());
          else await page.evaluate(t => mpDS.go(t), sc);
          await page.waitForTimeout(700);
          await page.screenshot({ path: path.join(OUT, `${dv}-${lang}-${theme}-${sc}.png`), fullPage: !!process.env.MP_FULL && !['editor', 'preach', 'new'].includes(sc) });
          if (['editor', 'preach', 'new'].includes(sc)) { await page.reload(); await page.waitForFunction(() => !!window.mpDS); await page.waitForTimeout(600); await page.evaluate(() => mpDS.local()); await page.waitForTimeout(400); }
        } catch (e) { errs.push(`${dv}/${lang}/${theme}/${sc}: ${e.message.split('\n')[0]}`); }
      }
      await ctx.close();
    }
    await browser.close();
  }
  srv.close();
  fs.writeFileSync(path.join(OUT, 'erros.txt'), errs.join('\n'));
  console.log('ok', errs.length, 'erros'); if (errs.length) console.log(errs.slice(0, 20).join('\n'));
})();
