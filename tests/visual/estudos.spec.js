// Central de Estudos Bíblicos: barra com Estudos, página inicial, busca integrada, Estudo da passagem,
// fichas ligadas, Biblioteca (personagens, livros, temas, linha do tempo), Mapas e Dicionários sem perder nada.
// Roda o app de verdade em modo local: nada toca o Firebase nem dados reais.
const { test, expect } = require('@playwright/test');

async function abrir(page, { lang = 'pt', theme = 'auto' } = {}) {
  await page.route('**/*', (r) => (r.request().url().startsWith('http://127.0.0.1') ? r.continue() : r.abort()));
  await page.addInitScript(({ lang, theme }) => {
    if (sessionStorage.getItem('mp.t.seed')) return; sessionStorage.setItem('mp.t.seed', '1');
    localStorage.setItem('pulpito.local', 'true');
    localStorage.setItem('pulpito.v1', JSON.stringify([{ id: 'a', lang, category: '', fav: false, created: 1, updated: 1, log: [], v: 2, html: '<h1>Sermão de teste</h1><p>Texto.</p>' }]));
    localStorage.setItem('pulpito.agenda', '[]');
    localStorage.setItem('pulpito.meta', JSON.stringify({ name: 'Pr. Teste', welcomed: 1, onb: 1 }));
    localStorage.setItem('mp.prefs', JSON.stringify({ ui: lang, theme }));
    localStorage.setItem('mp.tip', 'true'); localStorage.setItem('mp.tipc2', '9'); localStorage.setItem('mp.instx', '1');
  }, { lang, theme });
  await page.goto('/app/index.html');
  await page.waitForFunction(() => !!window.mpDS && !!window.mpEst);
  await page.evaluate(() => mpDS.local());
  await page.waitForTimeout(300);
}
const barra = (page) => page.locator('#navIn');
async function irEstudos(page) { await barra(page).locator('[data-k="est"]').click(); await expect(page.locator('.view[data-tab="est"]')).toBeVisible(); }

test('Barra: Início, Sermões, Bíblia, Estudos e Agenda (Dicionários saiu da barra)', async ({ page }) => {
  await abrir(page);
  const ks = await barra(page).locator('button[data-act="tab"]:not(.nav-set)').evaluateAll((b) => b.map((x) => x.dataset.k));
  expect(ks).toEqual(['home', 'list', 'bible', 'est', 'agenda']);
  await expect(barra(page).locator('[data-k="est"]')).toContainText('Estudos');
  await irEstudos(page);
  await expect(barra(page).locator('[data-k="est"]')).toHaveAttribute('aria-current', 'page');
});

test('Central: quatro áreas com página própria e o botão Estudos continua marcado', async ({ page }) => {
  await abrir(page);
  await irEstudos(page);
  await expect(page.locator('h1')).toHaveText('Central de Estudos Bíblicos');
  const areas = page.locator('.es-card[data-es="area"]');
  await expect(areas).toHaveCount(4);
  await expect(areas).toContainText(['Mapas Bíblicos', 'Dicionários Bíblicos', 'Curiosidades Bíblicas', 'Biblioteca de Estudos']);
  // Dicionários: tudo igual, com caminho de volta
  await areas.nth(1).click();
  await expect(page.locator('.dx-tile')).toHaveCount(4);
  await expect(barra(page).locator('[data-k="est"]')).toHaveAttribute('aria-current', 'page');
  await page.locator('.es-crumb').click();
  // Biblioteca
  await page.locator('.es-card[data-es="area"]').nth(3).click();
  await expect(page.locator('.view[data-tab="bibl"] .es-card')).toHaveCount(6); // + Como a Bíblia foi escrita
  await page.locator('.es-crumb').click();
  // Mapas: a biblioteca do Atlas dentro da Central
  await page.locator('.es-card[data-es="area"]').nth(0).click();
  await expect(page.locator('.es-atlas')).toBeVisible();
  await expect.poll(() => page.locator('.es-atlas .mpl-card').count(), { timeout: 10000 }).toBeGreaterThanOrEqual(6);
  await page.locator('.es-crumb').click();
  // Curiosidades: a tela atual, e o voltar leva à Central
  await page.locator('.es-card[data-es="area"]').nth(2).click();
  await expect(page.locator('#cuQ')).toBeVisible();
  await page.locator('[data-act="back"]').first().click();
  await expect(page.locator('.view[data-tab="est"]')).toBeVisible();
});

test('Busca integrada: passagem, pessoa e palavra', async ({ page }) => {
  await abrir(page);
  await irEstudos(page);
  const q = page.locator('#esQ');
  await q.fill('Atos 16');
  await expect(page.locator('#esRes')).toContainText('Estudar Atos 16');
  await q.fill('Paulo');
  await expect(page.locator('#esRes .es-row[data-es="p"]').first()).toContainText('Paulo');
  await expect(page.locator('#esRes')).toContainText('Buscar «Paulo» nos dicionários');
  await q.fill('graça');
  await page.locator('[data-es="dicq"]').click();
  await expect(page.locator('.view[data-tab="dic"]')).toBeVisible();
  await expect(page.locator('.dx-qa')).toHaveValue('graça');
  await expect(page.locator('.dx-allres .res button').first()).toBeVisible();
});

test('Estudo da passagem: Atos 16 liga pessoas, lugares, acontecimentos e palavras originais', async ({ page }) => {
  await abrir(page);
  await irEstudos(page);
  await page.locator('#esQ').fill('Atos 16:11-15');
  await page.locator('#esRes [data-es="psg"]').click();
  await expect(page.locator('.es-ref')).toHaveText('Atos 16:11-15');
  const psg = page.locator('#esPsg');
  await expect(psg.locator('[data-es="p"]', { hasText: 'Lídia' })).toBeVisible();
  await expect(psg.locator('[data-es="l"]', { hasText: 'Filipos' })).toBeVisible();
  await expect(psg.locator('[data-es="e"]', { hasText: 'Conversão de Lídia' })).toBeVisible();
  await expect(psg.locator('.es-w').first()).toBeVisible();
  // ficha da pessoa e ligação para outro acontecimento
  await psg.locator('[data-es="p"]', { hasText: 'Lídia' }).click();
  const sh = page.locator('.sheet .es-sheet');
  await expect(sh.locator('.sd-name')).toHaveText('Lídia');
  await sh.locator('.es-row[data-es="e"]', { hasText: 'Conversão de Lídia' }).click();
  await expect(page.locator('.sheet .es-sheet').last().locator('.sd-name')).toHaveText('Conversão de Lídia');
  // e de volta a uma passagem
  await page.locator('.sheet .es-sheet').last().locator('[data-es="psg"]').click();
  await expect(page.locator('.es-ref')).toHaveText('Atos 16:13-15');
  // próximo capítulo
  await page.locator('[data-es="pc"][data-d="1"]').click();
  await expect(page.locator('.es-ref')).toHaveText('Atos 17');
});

test('Bíblia: «Estudar o capítulo» e «Estudar» na seleção abrem o Estudo da passagem', async ({ page }) => {
  await abrir(page);
  await barra(page).locator('[data-k="bible"]').click();
  await expect(page.locator('.vs').first()).toBeVisible({ timeout: 15000 });
  await page.locator('[data-es="studyCh"]').click();
  await expect(page.locator('.view[data-tab="psg"]')).toBeVisible();
  const ref = await page.locator('.es-ref').textContent();
  await barra(page).locator('[data-k="bible"]').click();
  await page.locator('.vs[data-v="3"]').click();
  await page.locator('.vbar [data-es="studySel"]').click();
  await expect(page.locator('.es-ref')).toHaveText(ref.trim() + ':3');
});

test('Levar para o sermão: o resumo do estudo entra num sermão existente', async ({ page }) => {
  await abrir(page);
  await page.evaluate(() => mpEst.openPsg(43, 16, 14, 14));
  await expect(page.locator('#esPsg [data-es="p"]').first()).toBeVisible();
  await page.locator('[data-es="serm"]').click();
  await page.locator('[data-cs="a"]').click();
  await expect(page.locator('#ed')).toContainText('Estudo de Atos 16:14');
  await expect(page.locator('#ed')).toContainText('Lídia');
});

test('Biblioteca: personagens, livros e linha do tempo com datas aproximadas', async ({ page }) => {
  await abrir(page);
  await irEstudos(page);
  await page.locator('.es-card[data-es="area"]').nth(3).click();
  await page.locator('.es-card[data-v="people"]').click();
  await page.locator('#esPq').fill('Moisés');
  await expect(page.locator('#esLib .es-row').first()).toContainText('Moisés');
  await page.locator('.es-crumb').click();
  await page.locator('.es-card[data-v="books"]').click();
  await page.locator('.es-bk', { hasText: 'Rute' }).click();
  await expect(page.locator('.es-c')).toHaveCount(4);
  await page.locator('.es-crumb').click();
  await page.locator('.es-crumb').click();
  await page.locator('.es-card[data-v="time"]').click();
  await expect(page.locator('.es-tlh').first()).toHaveText('Origens');
  await expect(page.locator('.es-tli', { hasText: 'Êxodo do Egito' })).toBeVisible();
  await page.locator('[data-es="per"][data-p="9"]').click();
  await expect(page.locator('.es-tlh')).toHaveText(['Vida de Jesus']);
});

test('Espanhol com «usted» e tema escuro', async ({ page }) => {
  await abrir(page, { lang: 'es', theme: 'dark' });
  await irEstudos(page);
  await expect(page.locator('h1')).toHaveText('Central de Estudios Bíblicos');
  await expect(page.locator('.es-reading')).toContainText('Estudie lo que está leyendo');
  await page.locator('#esQ').fill('Hechos 16');
  await page.locator('#esRes [data-es="psg"]').click();
  await expect(page.locator('#esPsg [data-es="p"]', { hasText: 'Pablo' })).toBeVisible();
  await expect(page.locator('.es-words + p, .es-words ~ .dx-sm').first()).toContainText('Toque una palabra');
  expect(await page.evaluate(() => document.documentElement.dataset.mode)).toBe('dark');
});

/* ---------- conteúdo de estudo e mapas renderizados ---------- */
const mapaPronto = async (page) => {
  await expect(page.locator('#mpm .leaflet-container')).toBeVisible({ timeout: 15000 });
  await expect.poll(() => page.locator('#mpm .mpm-relevo img').count(), { timeout: 15000 }).toBeGreaterThan(0);
};
const idxDe = (page, tipo, id) => page.evaluate(([tipo, id]) => mpEst._idx().then((d) => d[tipo].findIndex((x) => x[0] === id)), [tipo, id]);

test('Personagem: biografia, família, contexto, lições e a trajetória num mapa real', async ({ page }) => {
  const erros = []; page.on('pageerror', (e) => erros.push(e.message));
  await abrir(page);
  const i = await idxDe(page, 'P', 'abraham_58');
  await page.evaluate((i) => mpEst.openPerson(i), i);
  const sh = page.locator('.sheet .es-sheet').last();
  await expect(sh.locator('.sd-name')).toHaveText('Abraão');
  await expect(sh).toContainText('Biografia');
  await expect(sh).toContainText('Ur dos caldeus');
  await expect(sh).toContainText('Contexto histórico');
  await expect(sh).toContainText('Lições e aplicações ministeriais');
  await expect(sh.locator('.es-fam').first()).toBeVisible();
  await expect(sh.locator('[data-es="e"]').first()).toBeVisible();
  await expect(sh.locator('[data-es="l"]').first()).toBeVisible();
  // etapas em ordem do texto: começa em Ur, marca início e destino, versículo em cada etapa
  const st = sh.locator('.es-stop');
  await expect(st.first()).toContainText('Ur dos caldeus');
  await expect(st.first()).toContainText('Início');
  await expect(st.last()).toContainText('Destino');
  await expect(st.first().locator('.es-rl')).toHaveText(/Gênesis 11/);
  await expect(sh.locator('[data-es="mapr2"][data-m="abraao"]')).toBeVisible();
  // primeiro acontecimento com descrição cuidadosa; Sodoma (destino de Ló) não é etapa de Abraão
  await expect(sh.locator('.es-stg').first()).toContainText('Origem de Abraão em Ur dos Caldeus');
  await expect(sh.locator('.es-stg').first()).toContainText('Gênesis 11:26-31');
  await expect(sh.locator('.es-stop', { hasText: 'Sodoma' })).toHaveCount(0);
  await expect(sh.locator('.es-stop', { hasText: 'Hebrom' })).toContainText('Gênesis 13:18');
  // referências com versículos exatos
  await expect(sh.locator('.eref[data-v1]').first()).toBeVisible();
  await sh.locator('[data-es="mapp"]').click();
  await mapaPronto(page);
  await expect(page.locator('#mpm')).toContainText('Trajetória de Abraão');
  await expect(page.locator('#mpm')).toContainText('não é o caminho percorrido');
  await expect.poll(() => page.locator('#mpm .mk').count()).toBeGreaterThan(2);
  expect(erros).toEqual([]);
});

test('Personagem sem biografia escrita: resumo a partir dos dados, avisado como tal', async ({ page }) => {
  await abrir(page);
  const i = await idxDe(page, 'P', 'boaz_519');
  await page.evaluate((i) => mpEst.openPerson(i), i);
  const sh = page.locator('.sheet .es-sheet').last();
  await expect(sh).toContainText('Boaz aparece em');
  await expect(sh).toContainText('Resumo preparado a partir dos dados bíblicos');
});

test('Linha do tempo: ficha do acontecimento com contexto, data discutida, texto e mapa do período', async ({ page }) => {
  const erros = []; page.on('pageerror', (e) => erros.push(e.message));
  await abrir(page);
  await irEstudos(page);
  await page.locator('.es-card[data-es="tool"]').nth(1).click();
  await expect(page.locator('.es-pctx').first()).toContainText('Gênesis 1 a 11');
  await page.locator('.es-tli', { hasText: 'Êxodo do Egito' }).click();
  const sh = page.locator('.sheet .es-sheet').last();
  await expect(sh.locator('.sd-name')).toHaveText('Êxodo do Egito');
  await expect(sh).toContainText('Contexto histórico e bíblico');
  await expect(sh.locator('.es-dv')).toContainText('1446');
  await expect(sh.locator('.es-q')).toBeVisible();
  await expect(sh.locator('[data-es="p"]', { hasText: 'Moisés' })).toBeVisible();
  await expect(sh.locator('[data-es="e"]')).toHaveCount(2);
  await sh.locator('[data-es="mapper"]').click();
  await mapaPronto(page);
  await expect(page.locator('#mpm')).toContainText('Êxodo');
  expect(erros).toEqual([]);
});

test('Estudo da passagem: contexto, antes e depois, interpretação, aplicações e mapa da passagem', async ({ page }) => {
  const erros = []; page.on('pageerror', (e) => erros.push(e.message));
  await abrir(page);
  await page.evaluate(() => mpEst.openPsg(43, 16, 11, 15));
  const psg = page.locator('#esPsg');
  await expect(psg).toContainText('Contexto histórico e cultural');
  await expect(psg.locator('.es-dl')).toContainText('Lucas');
  await expect(psg.locator('.es-lit')).toHaveCount(3);
  await expect(psg.locator('.es-lit.on')).toContainText('Viagens missionárias');
  await expect(psg).toContainText('Significado e interpretação');
  await expect(psg).toContainText('Conversão de Lídia');
  await expect(psg).toContainText('Aplicações práticas e ministeriais');
  await expect(psg.locator('.es-w').first()).toBeVisible();
  await psg.locator('[data-es="mapr"]').click();
  await mapaPronto(page);
  await expect(page.locator('#mpm')).toContainText('Atos 16:11-15');
  await expect.poll(() => page.locator('#mpm .mk').count()).toBeGreaterThan(2);
  // levar para o sermão inclui o contexto e as aplicações
  await page.keyboard.press('Escape');
  await page.evaluate(() => document.querySelectorAll('#mpm').forEach((m) => m.remove()));
  await page.locator('[data-es="serm"]').click();
  await page.locator('[data-cs="a"]').click();
  await expect(page.locator('#ed')).toContainText('Contexto histórico e cultural');
  await expect(page.locator('#ed')).toContainText('Aplicações práticas e ministeriais');
  expect(erros).toEqual([]);
});

test('Livro: introdução com autoria, destinatários, estrutura e aplicações', async ({ page }) => {
  await abrir(page);
  await irEstudos(page);
  await page.locator('.es-card[data-es="tool"]').nth(3).click();
  await page.locator('.es-bk', { hasText: 'Romanos' }).click();
  const it = page.locator('#esBkIntro');
  await expect(it).toContainText('Introdução ao livro');
  await expect(it).toContainText('Paulo');
  await expect(it).toContainText('Roma');
  await expect(it.locator('.es-lit')).toHaveCount(5);
  await it.locator('.es-lit').nth(1).click();
  await expect(page.locator('.es-ref')).toHaveText('Romanos 3');
});

test('Espanhol (usted): fichas e passagem com o conteúdo de estudo', async ({ page }) => {
  await abrir(page, { lang: 'es' });
  const i = await idxDe(page, 'P', 'paul_2479');
  await page.evaluate((i) => mpEst.openPerson(i), i);
  const sh = page.locator('.sheet .es-sheet').last();
  await expect(sh).toContainText('Biografía');
  await expect(sh).toContainText('camino a Damasco');
  await expect(sh.locator('[data-es="mapp"]')).toContainText('Ver la trayectoria en el mapa');
  await page.evaluate(() => mpEst.openPsg(42, 3, 16, 16));
  await expect(page.locator('#esPsg')).toContainText('Contexto anterior y posterior');
  await expect(page.locator('#esPsg')).toContainText('Aplicaciones prácticas y ministeriales');
});

test('Auditoria: Isaías abre com texto, nomes traduzidos, Jó sem data inventada, datas discutidas e Paulo com as duas Antioquias', async ({ page }) => {
  const erros = []; page.on('pageerror', (e) => erros.push(e.message));
  await abrir(page);
  // referência de Isaías (o núcleo do app não reconhece «Isaías»; a Central lê a Bíblia direto)
  expect(await page.evaluate(() => { const p = mpEst._parse('Is 40:31'); return p && [p.b, p.ch, p.vs[0]]; })).toEqual([22, 40, 31]);
  await page.evaluate(() => mpEst.openPsg(22, 40, 31, 31));
  await expect(page.locator('.es-q')).toContainText('águia');
  // nomes geográficos compostos traduzidos
  const nomes = await page.evaluate(() => mpEst._idx().then((d) => ['mount_sinai_855', 'sin_1097', 'valley_of_achor_1196'].map((id) => d.L.find((x) => x[0] === id)[3])));
  expect(nomes).toEqual(['Monte Sinai', 'Sim', 'Vale de Acor']);
  // Jó: a data tradicional vem de uma identificação incerta, e a ficha diz isso
  const j = await page.evaluate(() => mpEst._idx().then((d) => d.E.findIndex((e) => e[0] === 'Birth of Job')));
  await page.evaluate((j) => mpEst.openEvent(j), j);
  await expect(page.locator('.sheet .es-sheet').last()).toContainText('Data desconhecida');
  // Criação: Jesus entre os participantes, com a base bíblica e a distinção entre o Filho eterno e a encarnação
  const cr = await page.evaluate(() => mpEst._idx().then((d) => d.E.findIndex((e) => e[0] === 'Creation of all things')));
  await page.evaluate(() => document.querySelectorAll('.ov').forEach((o) => o.remove()));
  await page.evaluate((j) => mpEst.openEvent(j), cr);
  const cs = page.locator('.sheet .es-sheet').last();
  await expect(cs).toContainText('Hb 1:2');
  await expect(cs).toContainText('Filho eterno');
  await page.evaluate(() => document.querySelectorAll('.ov').forEach((o) => o.remove()));
  // Paulo: etapas pela ordem do texto, as duas Antioquias, regiões fora da numeração
  const tr = await page.evaluate(() => mpEst._idx().then((d) => mpEst._traj(d.P.findIndex((x) => x[0] === 'paul_2479'))));
  const nomesTr = tr.payload.map((x) => x.lugar.nome);
  expect(nomesTr.filter((n) => /^Antioquia/.test(n)).length).toBe(2);
  expect(nomesTr.indexOf('Salamina')).toBeLessThan(nomesTr.indexOf('Perge'));
  expect(nomesTr).not.toContain('Galácia');
  expect(tr.payload.every((x) => x.ref && x.etapa)).toBe(true);
  // Paulo: roteiro conferido versículo a versículo, em fases; só lugares aonde ele foi
  const cur = await page.evaluate(() => mpEst._idx().then((d) => mpEst._cur(d.P.findIndex((x) => x[0] === 'paul_2479'))).then((c) => ({ n: c.n, ph: c.ph, p: c.payload, f2: c.fase(3) })));
  expect(cur.ph).toBe(7);
  const nm = cur.p.map((x) => x.lugar.nome);
  for (const nao of ['Alexandria', 'Adramítio', 'Fenice', 'Itália', 'Síria']) expect(nm).not.toContain(nao);
  for (const sim of ['Malta', 'Anfípolis', 'Apolônia', 'Quios', 'Cós']) expect(nm).toContain(sim);
  expect(nm[nm.length - 1]).toBe('Roma');
  expect(cur.p[cur.p.length - 1].ref).toBe('Atos 28:16');
  expect(cur.p.find((x) => x.lugar.nome === 'Cnido').titulo).toContain('ao largo');
  expect(cur.f2[0].etapa).toBe(1);
  expect(cur.f2[0].lugar.nome).toBe('Derbe');
  expect(cur.f2.map((x) => x.lugar.nome)).toContain('Tessalônica');
  // a ficha mostra as fases, cada uma com o próprio mapa, e as etapas recomeçam em 1
  await page.evaluate((i) => mpEst.openPerson(i), await page.evaluate(() => mpEst._idx().then((d) => d.P.findIndex((x) => x[0] === 'paul_2479'))));
  const ps = page.locator('.sheet .es-sheet').last();
  await expect(ps.locator('.es-stg')).toHaveCount(7);
  await expect(ps.locator('[data-es="mapf"]')).toHaveCount(7);
  await expect(ps.locator('.es-stg').nth(3)).toContainText('Segunda viagem missionária');
  await expect(ps.locator('.es-stg').nth(6)).toContainText('Fenice');
  await ps.locator('[data-es="mapf"][data-g="3"]').click();
  await expect(page.locator('#mpm .leaflet-container')).toBeVisible();
  await expect(page.locator('#mpm')).toContainText('Segunda viagem missionária');
  await page.evaluate(() => document.querySelectorAll('.ov').forEach((o) => o.remove()));
  await page.evaluate(() => { const m = document.getElementById('mpm'); if (m) m.remove(); });
  // linha do tempo: todas as datas aproximadas e as discutidas marcadas
  await irEstudos(page);
  await page.locator('.es-card[data-es="area"]').nth(3).click();
  await page.locator('.es-card[data-v="time"]').click();
  await expect(page.getByText(/«Data discutida» indica/)).toBeVisible();
  await expect(page.locator('.es-tdv').first()).toHaveText('Data discutida');
  await expect(page.locator('.es-tly', { hasText: /^\d/ })).toHaveCount(0);
  expect(erros).toEqual([]);
});

test('internet ruim: se estudos.js falhar, nada de texto técnico nem «carregando» sem fim, e «Tentar de novo» abre a Central', async ({ page }) => {
  let falhar = true;
  await page.route('**/*', (r) => {
    const u = r.request().url();
    if (!u.startsWith('http://127.0.0.1')) return r.abort();
    if (falhar && /\/app\/estudos\.js/.test(u)) return r.abort();
    return r.continue();
  });
  await page.addInitScript(() => {
    if (sessionStorage.getItem('mp.t.seed')) return; sessionStorage.setItem('mp.t.seed', '1');
    localStorage.setItem('pulpito.local', 'true');
    localStorage.setItem('pulpito.agenda', '[]');
    localStorage.setItem('pulpito.meta', JSON.stringify({ name: 'Pr. Teste', welcomed: 1, onb: 1 }));
    localStorage.setItem('mp.prefs', JSON.stringify({ ui: 'pt' }));
    localStorage.setItem('mp.tip', 'true'); localStorage.setItem('mp.tipc2', '9'); localStorage.setItem('mp.instx', '1');
  });
  await page.goto('/app/index.html');
  await page.waitForFunction(() => !!window.mpDS && window.mpEstErr === 1);
  await page.evaluate(() => mpDS.local());
  // Bíblia: o botão da Central some em vez de mostrar a chave «es_study_ch»
  await barra(page).locator('[data-k="bible"]').click();
  await page.waitForTimeout(800);
  await expect(page.locator('#app')).not.toContainText('es_study_ch');
  // Estudos: aviso claro com «Tentar de novo»
  await barra(page).locator('[data-k="est"]').click();
  await expect(page.locator('.view[data-tab="est"]')).toContainText('Não foi possível abrir os Estudos');
  await expect(page.locator('#app')).not.toContainText('Carregando o dicionário');
  falhar = false;
  await page.locator('[data-es-retry]').click();
  await expect(page.locator('.view[data-tab="est"]')).toContainText('Central de Estudos Bíblicos', { timeout: 10000 });
  // de volta à Bíblia, o botão «Estudar o capítulo» aparece
  await barra(page).locator('[data-k="bible"]').click();
  await expect(page.locator('.es-chip')).toContainText('Estudar o capítulo');
});
