// B6: Um sermão, a semana inteira. Cinco materiais por modelos (sem IA), editáveis; só salvos ou enviados
// quando o pastor toca em Salvar/Enviar; o sermão original não muda. Modo local, dados de teste.
const { test, expect } = require('@playwright/test');

const HTML = '<h1>A fé que vence</h1><blockquote data-ref="Hebreus 11:1-6"></blockquote>' +
  '<h2>Introdução</h2><p>Todos enfrentamos dias difíceis. A fé nos sustenta quando nada mais faz sentido.</p>' +
  '<h2>1. A fé confia</h2><p>Confiar é descansar no caráter de Deus, mesmo sem ver.</p>' +
  '<h2>2. A fé obedece</h2><p>Noé construiu a arca antes da chuva.</p><p class="nt">@ lembrete pessoal</p>' +
  '<h2>3. A fé persevera</h2><p>Abraão esperou a promessa por muitos anos.</p>' +
  '<h2>Conclusão</h2><p>Escolha confiar em Deus nesta semana, em uma decisão concreta.</p>';
const SER = { id: 'a', lang: 'pt', category: '', fav: false, created: 1, updated: 5, log: [], v: 2, html: HTML };

async function abrir(page, lang = 'pt') {
  await page.route('**/*', (r) => (r.request().url().startsWith('http://127.0.0.1') ? r.continue() : r.abort()));
  await page.addInitScript(({ lang, SER }) => {
    if (sessionStorage.getItem('mp.t.seed')) return; sessionStorage.setItem('mp.t.seed', '1');
    localStorage.setItem('pulpito.local', 'true');
    localStorage.setItem('pulpito.v1', JSON.stringify([Object.assign({}, SER, { lang })]));
    localStorage.setItem('pulpito.agenda', '[]');
    localStorage.setItem('pulpito.meta', JSON.stringify({ name: 'Pr. Teste', welcomed: 1, onb: 1 }));
    localStorage.setItem('mp.prefs', JSON.stringify({ ui: lang, theme: 'auto' }));
    localStorage.setItem('mp.tip', 'true'); localStorage.setItem('mp.tipc2', '9'); localStorage.setItem('mp.instx', '1');
  }, { lang, SER });
  await page.goto('/app/index.html');
  await page.waitForFunction(() => !!window.mpDS);
  await page.evaluate(() => mpDS.local());
  await page.waitForTimeout(300);
}
const notas = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('pulpito.notas') || '[]').filter((n) => !n.deleted));

test('Semana inteira: gera os 5 materiais de um sermão e o sermão fica igual', async ({ page }) => {
  const erros = []; page.on('pageerror', (e) => erros.push(e.message));
  await abrir(page);
  await page.evaluate(() => mpDS.edit('a'));
  await page.locator('[data-act=edMenu]').click();
  await page.locator('[data-act=wkOpen]').click();
  await expect(page.locator('[data-wk]')).toHaveCount(5);
  const textos = {};
  for (const k of ['cel', 'ebd', 'dev', 'wa', 'qs']) {
    await page.locator(`[data-wk=${k}]`).click();
    const v = await page.locator('#wkTx').inputValue();
    textos[k] = v;
    await page.keyboard.press('Escape');
    await page.evaluate(() => document.querySelectorAll('.ov').forEach((o) => o.click()));
    await page.locator('[data-act=edMenu]').click();
    await page.locator('[data-act=wkOpen]').click();
  }
  // cada material nasce do conteúdo do sermão
  for (const k of ['cel', 'ebd', 'dev', 'qs']) { expect(textos[k]).toContain('Hebreus 11:1-6'); expect(textos[k]).toContain('A fé confia'); }
  expect(textos.cel).toContain('Quebra-gelo');
  expect(textos.ebd).toContain('Objetivo');
  expect(textos.dev.match(/Dia \d/g)).toEqual(['Dia 1', 'Dia 2', 'Dia 3', 'Dia 4', 'Dia 5']);
  expect(textos.wa).toContain('*A fé que vence*');
  expect(textos.wa).toContain('• A fé obedece');
  expect(textos.wa).toContain('Pr. Teste');
  expect(textos.qs).toContain('Observar');
  // lembrete pessoal nunca vai para os materiais
  for (const k in textos) expect(textos[k]).not.toContain('lembrete pessoal');
  // nada salvo só por abrir; o sermão não mudou
  expect(await notas(page)).toEqual([]);
  const s = await page.evaluate(() => JSON.parse(localStorage.getItem('pulpito.v1'))[0]);
  expect(s.html).toBe(HTML);
  expect(erros).toEqual([]);
});

test('Semana inteira: editar e salvar vira anotação ligada ao sermão; abrir de novo mostra o texto salvo', async ({ page }) => {
  await abrir(page);
  await page.evaluate(() => { mpDS.go('list'); });
  await page.evaluate(() => { const b = document.createElement('button'); b.dataset.act = 'wkOpen'; b.dataset.id = 'a'; document.body.appendChild(b); b.click(); });
  await page.locator('[data-wk=cel]').click();
  await page.locator('#wkTx').fill('Minha lição revisada.');
  await page.locator('[data-wkb=save]').click();
  const N = await notas(page);
  expect(N.length).toBe(1);
  expect(N[0]).toMatchObject({ sid: 'a', wk: 'cel', text: 'Minha lição revisada.', ref: 'Hebreus 11:1-6' });
  await expect(page.locator('[data-wk=cel]')).toContainText('Salvo nas anotações');
  await page.locator('[data-wk=cel]').click();
  await expect(page.locator('#wkTx')).toHaveValue('Minha lição revisada.');
  const s = await page.evaluate(() => JSON.parse(localStorage.getItem('pulpito.v1'))[0]);
  expect(s.html).toBe(HTML);
  expect(s.updated).toBe(5);
});

test('Semana inteira: WhatsApp só abre quando o pastor toca em Enviar; menu do sermão na lista', async ({ page }) => {
  await abrir(page);
  await page.evaluate(() => mpDS.go('list'));
  await page.locator('[data-act=menu][data-id=a], .sm-card [data-act=menu]').first().click();
  await page.locator('[data-act=wkOpen]').click();
  await page.locator('[data-wk=wa]').click();
  await page.evaluate(() => { window.__abriu = []; window.open = (u) => { window.__abriu.push(u); return null; }; });
  expect(await page.evaluate(() => window.__abriu.length)).toBe(0);
  await page.locator('[data-wkb=share]').click();
  const urls = await page.evaluate(() => window.__abriu);
  expect(urls.length).toBe(1);
  expect(urls[0]).toContain('https://wa.me/?text=');
  expect(decodeURIComponent(urls[0])).toContain('A fé que vence');
  expect(await notas(page)).toEqual([]);
});

test('Semana inteira em espanhol', async ({ page }) => {
  await abrir(page, 'es');
  await page.evaluate(() => { const b = document.createElement('button'); b.dataset.act = 'wkOpen'; b.dataset.id = 'a'; document.body.appendChild(b); b.click(); });
  await expect(page.locator('.sheet h3')).toHaveText('Un sermón, toda la semana');
  await page.locator('[data-wk=dev]').click();
  await expect(page.locator('#wkTx')).toHaveValue(/Dia 1/); // o material segue o idioma do sermão (aqui, português)
  await expect(page.locator('[data-wkb=save]')).toHaveText('Guardar en anotaciones');
});
