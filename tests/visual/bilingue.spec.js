// B8, revisão bilíngue: as mesmas chaves em PT e ES (também nos módulos que carregam depois: Central, Minha Igreja,
// Dicionários e Mapas), espanhol sempre com «usted», e nenhum texto que saia da tela ou fique cortado em 320 px.
// Modo local: nada toca o Firebase nem dados reais.
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const TELAS = ['home', 'list', 'editor', 'preach', 'bible', 'est', 'dic', 'agenda', 'profile', 'cur', 'devo', 'sug', 'man', 'lic', 'il', 'igr'];

async function semear(page, lang) {
  await page.route('**/*', (r) => (r.request().url().startsWith('http://127.0.0.1') ? r.continue() : r.abort()));
  await page.addInitScript((lang) => {
    if (sessionStorage.getItem('mp.t.seed')) return; sessionStorage.setItem('mp.t.seed', '1');
    const hoje = new Date(); const d = (n) => { const x = new Date(hoje); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
    const s = (id, t, ref, n) => ({ id, title: t, html: `<h1>${t}</h1><p>Texto base: ${ref}</p><h2>Introdução</h2><p>Texto.</p><h2>1. Ponto</h2><p>Texto.</p>`, category: 'Santa Ceia', fav: n === 1, created: Date.now() - n * 864e5, updated: Date.now() - n * 864e5 });
    localStorage.setItem('pulpito.local', 'true');
    localStorage.setItem('pulpito.v1', JSON.stringify([s('s1', 'El Señor es mi pastor', 'Salmos 23:1-6', 1), s('s2', 'La fe que vence al mundo', '1 Juan 5:4', 3)]));
    localStorage.setItem('pulpito.agenda', JSON.stringify([{ id: 'a1', date: d(3), time: '19:00', place: 'sede', title: 'Culto dominical', sermon: 's1' }]));
    localStorage.setItem('pulpito.meta', JSON.stringify({ name: 'Pr. Daniel Gonçalves', welcomed: 1, onb: 1 }));
    localStorage.setItem('mp.prefs', JSON.stringify({ ui: lang, theme: 'auto' }));
    localStorage.setItem('mp.tip', 'true'); localStorage.setItem('mp.tipc2', '9'); localStorage.setItem('mp.instx', '1');
  }, lang);
}
async function abrirTela(page, s) {
  if (page.url().startsWith('http')) await page.evaluate(() => sessionStorage.removeItem('mp.t.seed'));
  await page.goto('/app/index.html');
  await page.waitForFunction(() => !!window.mpDS);
  await page.evaluate(() => { mpDS.local(); }); await page.waitForTimeout(250);
  if (s === 'editor') await page.evaluate(() => mpDS.edit('s1'));
  else if (s === 'preach') await page.evaluate(() => mpDS.preach('s1'));
  else if (s !== 'home') await page.evaluate((t) => mpDS.go(t), s);
  await page.waitForTimeout(1000);
}

test('PT e ES têm as mesmas chaves, também nos módulos carregados depois', async ({ page }, info) => {
  test.skip(info.project.name !== 'android-chromium', 'basta um aparelho');
  await semear(page, 'pt');
  await abrirTela(page, 'est'); await page.evaluate(() => mpDS.go('igr')); await page.waitForTimeout(1200);
  await page.evaluate(() => mpDS.go('dic')); await page.waitForTimeout(800);
  const d = await page.evaluate(() => mpDS.i18nV());
  const pt = Object.keys(d.pt), es = Object.keys(d.es);
  expect({ soPt: pt.filter((k) => !(k in d.es)), soEs: es.filter((k) => !(k in d.pt)) }).toEqual({ soPt: [], soEs: [] });
  // textos vazios em um idioma e preenchidos no outro
  const vazios = pt.filter((k) => typeof d.pt[k] === 'string' && typeof d.es[k] === 'string' && !!d.pt[k].trim() !== !!d.es[k].trim());
  expect(vazios).toEqual([]);
});

test('espanhol da interface sempre com «usted»', async ({ page }, info) => {
  test.skip(info.project.name !== 'android-chromium', 'basta um aparelho');
  await semear(page, 'es');
  await abrirTela(page, 'est'); await page.evaluate(() => mpDS.go('igr')); await page.waitForTimeout(1200);
  const es = (await page.evaluate(() => mpDS.i18nV())).es;
  const tu = /(?<![\wáéíóúñ])(tú|tu|tus|tienes|puedes|quieres|necesitas|eres|estás|contigo|tuyo|tuya)(?![\wáéíóúñ])/i;
  const achados = [];
  const ver = (k, v) => {
    if (typeof v === 'string') { const sem = v.replace(/«[^»]*»/g, '').replace(/Palabra de Dios para ti/g, ''); if (tu.test(sem)) achados.push(`${k}: ${v.slice(0, 80)}`); }
    else if (Array.isArray(v)) v.forEach((x, i) => ver(`${k}[${i}]`, x));
    else if (v && typeof v === 'object') Object.entries(v).forEach(([kk, x]) => ver(`${k}.${kk}`, x));
  };
  Object.entries(es).forEach(([k, v]) => ver(k, v));
  expect(achados).toEqual([]);
});

test('Mapas: PT e ES com as mesmas chaves', async () => {
  const src = fs.readFileSync(path.resolve(__dirname, '../../app/mapas.js'), 'utf8');
  const bloco = (l) => { const i = src.indexOf(`\n ${l}:{`); const j = src.indexOf('\n }', i + 4); return src.slice(i, j); };
  const chaves = (b) => [...b.matchAll(/\n\s{2}([a-zA-Z_]\w*):/g)].map((m) => m[1]).concat([...b.matchAll(/,([a-zA-Z_]\w*):/g)].map((m) => m[1]));
  const pt = new Set(chaves(bloco('pt'))), es = new Set(chaves(bloco('es')));
  expect(pt.size).toBeGreaterThan(10);
  expect({ soPt: [...pt].filter((k) => !es.has(k)), soEs: [...es].filter((k) => !pt.has(k)) }).toEqual({ soPt: [], soEs: [] });
});

for (const lang of ['es', 'pt']) {
  test.describe(`Tela de 320 px, ${lang}`, () => {
    test.use({ viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true });
    test('nada sai da tela nem fica cortado', async ({ page }, info) => {
      test.skip(info.project.name !== 'android-chromium', 'a largura é fixada pelo teste; basta um aparelho');
      test.setTimeout(150000);
      await semear(page, lang);
      const problemas = [];
      for (const s of TELAS) {
        await abrirTela(page, s);
        const r = await page.evaluate(() => {
          const W = innerWidth; const o = [];
          if (document.documentElement.scrollWidth > W + 1) o.push(`página mais larga que a tela (${document.documentElement.scrollWidth}px)`);
          for (const e of document.querySelectorAll('body *')) {
            const st = getComputedStyle(e); if (st.display === 'none' || st.visibility === 'hidden') continue;
            const rc = e.getBoundingClientRect(); if (!rc.width || !rc.height || rc.top > innerHeight * 4) continue;
            const proprio = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()); if (!proprio) continue;
            if (rc.right > W + 1) { let p = e.parentElement, rola = false; while (p) { if (/(auto|scroll)/.test(getComputedStyle(p).overflowX)) { rola = true; break; } p = p.parentElement; } if (!rola) o.push(`fora da tela: "${e.textContent.trim().slice(0, 30)}"`); }
            if (e.scrollWidth > e.clientWidth + 1 && /(hidden|clip)/.test(st.overflow + st.overflowX) && e.closest('button,.btn,label,[data-act]') && !e.classList.contains('vh')) o.push(`cortado: "${e.textContent.trim().slice(0, 30)}"`);
          }
          const cv = document.createElement('canvas').getContext('2d');
          for (const i of document.querySelectorAll('input[placeholder]')) {
            const st = getComputedStyle(i); if (!i.getBoundingClientRect().width || st.display === 'none') continue;
            cv.font = `${st.fontWeight} ${st.fontSize} ${st.fontFamily}`;
            const livre = i.clientWidth - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight);
            if (cv.measureText(i.placeholder).width > livre + 1) o.push(`dica cortada: "${i.placeholder}"`);
          }
          return [...new Set(o)];
        });
        problemas.push(...r.map((x) => `${s}: ${x}`));
      }
      expect(problemas).toEqual([]);
    });
  });
}
