// Padronização 1 (auditoria UX/UI v192): contraste mínimo 4,5:1 e alvos de toque de 44 px nas telas principais,
// em tema claro e escuro, português e espanhol; e cores do app.css vindas dos tokens do Design System.
// O logotipo (.wordmark) fica fora do contraste, como prevê a WCAG para logotipos.
// Modo local: nada toca o Firebase nem dados reais.
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

let AXE = null;
try { AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8'); } catch (e) { /* axe-core ausente: o teste de contraste é pulado */ }

const TELAS = ['home', 'list', 'editor', 'preach', 'bible', 'est', 'agenda', 'il', 'profile', 'dic', 'sug', 'man', 'lic', 'cur'];

async function semear(page, lang) {
  await page.route('**/*', (r) => (r.request().url().startsWith('http://127.0.0.1') ? r.continue() : r.abort()));
  await page.addInitScript((lang) => {
    if (sessionStorage.getItem('mp.t.seed')) return; sessionStorage.setItem('mp.t.seed', '1');
    const hoje = new Date(); const d = (n) => { const x = new Date(hoje); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
    const s = (id, t, ref, n) => ({ id, title: t, html: `<h1>${t}</h1><p>Texto base: ${ref}</p><blockquote data-ref="${ref}">…</blockquote><h2>Introdução</h2><p>Texto.</p><h2>1. Ponto</h2><p>Texto.</p>`, cat: 'Doutrina', fav: n === 1, created: Date.now() - n * 864e5, updated: Date.now() - n * 864e5 });
    localStorage.setItem('pulpito.local', 'true');
    localStorage.setItem('pulpito.v1', JSON.stringify([s('s1', 'O Bom Pastor', 'Salmos 23:1-6', 1), s('s2', 'A graça', 'Efésios 2:8-9', 3)]));
    localStorage.setItem('pulpito.agenda', JSON.stringify([{ id: 'a1', date: d(0), time: '19:30', place: 'Igreja Central', sermon: 's1' }, { id: 'a2', date: d(3), time: '10:00', place: 'Congregação', sermon: 's2' }]));
    localStorage.setItem('pulpito.meta', JSON.stringify({ name: 'Pr. Teste', welcomed: 1, onb: 1 }));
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
  await page.waitForTimeout(900);
}

// Elementos tocáveis visíveis na tela com área de toque menor que 44 px (conta a área ampliada por ::after).
const pequenos = (page) => page.evaluate(() => [...document.querySelectorAll('button,a[href],[role=button],select,[data-act]')].filter((e) => {
  const st = getComputedStyle(e); const r = e.getBoundingClientRect();
  if (!(r.width > 0 && r.height > 0) || st.visibility === 'hidden' || st.pointerEvents === 'none' || r.bottom < 0 || r.top > innerHeight) return false;
  if (e.tagName === 'A' && st.display === 'inline') return false; // link dentro de texto corrido
  if (e.closest('.doc,.pg-text,.verses')) return false; // texto do sermão ou da Bíblia (linhas contínuas), não controle
  let h = r.height; const a = getComputedStyle(e, '::after');
  if (a.content && a.content !== 'none' && a.position === 'absolute') h = Math.max(h, parseFloat(a.height) || 0);
  return h < 43.5;
}).map((e) => `${e.tagName}.${e.className}[${e.getAttribute('data-act') || ''}]:${Math.round(e.getBoundingClientRect().height)}`));

for (const [tema, lang] of [['light', 'pt'], ['light', 'es'], ['dark', 'pt']]) {
  test.describe(`Padronização 1, ${tema}, ${lang}`, () => {
    test.use({ colorScheme: tema });
    test('contraste mínimo e alvos de toque de 44 px', async ({ page }, info) => {
      test.setTimeout(150000);
      await semear(page, lang);
      const contraste = []; const alvos = [];
      for (const s of TELAS) {
        await abrirTela(page, s);
        if (AXE) {
          await page.addScriptTag({ content: AXE });
          const v = await page.evaluate(async () => { const x = await axe.run({ exclude: [['.wordmark']] }, { runOnly: ['color-contrast'] }); return x.violations.flatMap((v) => v.nodes.map((n) => n.target.join(' '))); });
          contraste.push(...v.map((x) => `${s}: ${x}`));
        }
        if (info.project.name !== 'desktop-chromium') alvos.push(...(await pequenos(page)).map((x) => `${s}: ${x}`));
      }
      expect(contraste, 'contraste abaixo de 4,5:1').toEqual([]);
      expect(alvos, 'alvos de toque menores que 44 px').toEqual([]);
    });
  });
}

test('cores do app.css vêm dos tokens (exceto Modo Pregar, vídeo e documentos impressos)', async () => {
  const css = fs.readFileSync(path.resolve(__dirname, '../../app/app.css'), 'utf8').split('\n');
  const fim = css.findIndex((l, i) => i > 20 && l.startsWith('html[data-mode="dark"]{'));
  const isento = /#printArea|\.lt[-{ .]|\.pg[.-]|\.ps-long|\.vr[-{ ]|\.crop\{|data:image/;
  const soltas = new Set();
  css.forEach((l, i) => { if (i <= fim + 8 || isento.test(l)) return; (l.match(/#[0-9a-fA-F]{3,8}\b/g) || []).forEach((h) => soltas.add(h.toUpperCase())); });
  expect([...soltas].sort()).toEqual([]);
});
