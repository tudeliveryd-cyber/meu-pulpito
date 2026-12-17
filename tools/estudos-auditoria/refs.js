// Auditoria: toda referência bíblica citada nos textos de estudo existe na Bíblia do app (PT e ES)?
// Uso: servidor na raiz do repositório (python3 -m http.server 4336) e
//   NODE_PATH=... node tools/estudos-auditoria/refs.js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const out = {};
  for (const lang of ['pt', 'es']) {
    const p = await b.newPage();
    await p.route('**/*', (r) => (r.request().url().startsWith('http://127.0.0.1') ? r.continue() : r.abort()));
    await p.addInitScript((lang) => { localStorage.setItem('pulpito.local', 'true'); localStorage.setItem('pulpito.meta', JSON.stringify({ name: 'T', welcomed: 1, onb: 1 })); localStorage.setItem('mp.prefs', JSON.stringify({ ui: lang })); }, lang);
    await p.goto('http://127.0.0.1:4336/app/index.html'); await p.waitForFunction(() => !!window.mpApp && !!window.mpEst);
    out[lang] = await p.evaluate(async (lang) => {
      const A = mpApp; await A.loadBible(lang);
      const J = (n) => fetch('estudos/conteudo/' + n + '.json').then((r) => r.json());
      const [L, P, E] = await Promise.all([J('livros'), J('pessoas'), J('eventos')]);
      const textos = [];
      L.forEach((x, b) => { const o = x[lang]; Object.entries(o).forEach(([k, v]) => [].concat(v).forEach((s) => textos.push(['livro ' + b + ' ' + k, s]))); x.sec.forEach((s) => textos.push(['livro ' + b + ' seção', lang === 'pt' ? s[4] : s[5]])); });
      Object.entries(P).forEach(([id, x]) => Object.entries(x[lang]).forEach(([k, v]) => [].concat(v).forEach((s) => textos.push(['pessoa ' + id + ' ' + k, s]))));
      E.per.forEach((x, i) => Object.entries(x[lang]).forEach(([k, v]) => textos.push(['período ' + i + ' ' + k, v])));
      Object.entries(E.ev).forEach(([id, x]) => { textos.push(['evento ' + id, x[lang].ctx]); if (x.dv) textos.push(['evento ' + id + ' dv', x.dv[lang]]); });
      const rx = /([1-3]\s?)?[A-ZÁÉÍÓÚÂÊÔ][a-záéíóúâêôãõç]{0,4}\s\d+(?::\d+(?:-\d+)?)?(?:;\s?\d+(?::\d+(?:-\d+)?)?)*/g;
      const bad = [], ok = []; let n = 0;
      for (const [onde, s] of textos) {
        for (const m of String(s).matchAll(/\(([^()]*\d[^()]*)\)/g)) {
          // dentro de parênteses: «Gn 12:3», «Rm 1:16», «Is 6», «Gn 50:20; Rm 8», «cf. Jo 5:46; Lc 24:27»
          let livro = null;
          for (let part of m[1].replace(/^cf\.\s*/, '').split(/;\s*/)) {
            part = part.trim(); if (!part || /a\.\s?C|d\.\s?C|anos|años|c\.\s\d/.test(part)) continue;
            const mm = part.match(/^((?:[1-3]\s?)?[A-Za-zÀ-ÿ]+)\s+(.+)$/);
            let ref = part; if (mm) livro = mm[1]; else if (livro && /^\d/.test(part)) ref = livro + ' ' + part; else continue;
            ref = ref.replace(/\s+e\s+\d.*$/, '').replace(/\s+y\s+\d.*$/, '').replace(/\s+a\s+(\d+:\d+)$/, '-$1');
            if (/^[A-Za-zÀ-ÿ]+\s+\d+:\d+-\d+:\d+$/.test(ref)) ref = ref.replace(/-\d+:\d+$/, '');
            n++; const pr = mpEst._parse(ref);
            if (!pr) { bad.push([onde, ref, 'não reconhecida']); continue; }
            const vs = pr.vs && pr.vs.length ? pr.vs : [1];
            await mpEst._vNeed(pr.b, pr.ch, lang); const tx = mpEst._vText(pr.b, pr.ch, [vs[vs.length - 1]], lang) && mpEst._vText(pr.b, pr.ch, [vs[0]], lang);
            if (!tx) bad.push([onde, ref, 'versículo não existe']); else ok.push(ref);
          }
        }
      }
      return { n, ok: ok.length, bad };
    }, lang);
    await p.close();
  }
  await b.close(); console.log(JSON.stringify(out, null, 1));
})();
