// Testes das regras do Firestore (C4) no emulador local. Nenhum projeto real é tocado.
// Rodar: firebase emulators:exec --only firestore --project demo-meu-pulpito "node tests/regras/regras.test.mjs"
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const rules = readFileSync(path.join(RAIZ, 'firestore.rules'), 'utf8');
const ADMIN = (rules.match(/token\.email == '([^']+)'/) || [])[1];
assert.ok(ADMIN, 'e-mail do administrador não encontrado nas regras');

const env = await initializeTestEnvironment({ projectId: 'demo-meu-pulpito', firestore: { rules, host: '127.0.0.1', port: 8080 } });
const pastor = env.authenticatedContext('pastorA', { email: 'pastor.a@teste.meupulpito.com' }).firestore();
const outro = env.authenticatedContext('pastorB', { email: 'pastor.b@teste.meupulpito.com' }).firestore();
const admin = env.authenticatedContext('adm', { email: ADMIN }).firestore();
const anon = env.unauthenticatedContext().firestore();

await env.withSecurityRulesDisabled(async (ctx) => {
  const db = ctx.firestore();
  await db.doc('stats/legado').set({ email: 'x@y', antigo: 1, outroCampoVelho: 'ok' });
  await db.doc('proj/ABCDEFGHIJKLMNOP').set({ uid: 'pastorA', ig: 'x', at: 1 });
  await db.doc('projacc/aaaaaaaaaaaaaaaaaaaaaaaa').set({ uid: 'pastorA', pid: 'ABCDEFGHIJKLMNOP', h: 'a'.repeat(64), at: 1 });
  await db.doc('sala/SALA12345678').set({ uid: 'pastorA', code: '1234', on: true, at: 1 });
  await db.doc('sala/SALA12345678/p/u1').set({ code: '1234', n: 'Ana', at: 1 });
  await db.doc('pulpito/pastorA/s/1').set({ t: 'sermão' });
});

const casos = [];
const caso = (nome, fn) => casos.push([nome, fn]);

// stats: campos do app passam; campo estranho e texto gigante não
const statsApp = { email: 'pastor.a@teste.meupulpito.com', name: 'Pastor A', lang: 'pt', sermons: 3, preached: 1, notes: 2, events: 0,
  uses: { editor: 4 }, seen: 1, created: 1, ver: 'v176', wa: '' };
caso('stats: pastor grava os campos do app', () => assertSucceeds(pastor.doc('stats/pastorA').set(statsApp, { merge: true })));
caso('stats: presença (on/seen/sec/ver) com merge', () => assertSucceeds(pastor.doc('stats/pastorA').set({ on: 2, seen: 2, sec: 'editor', ver: 'v176' }, { merge: true })));
caso('stats: pedido de pagamento', () => assertSucceeds(pastor.doc('stats/pastorA').set({ payReq: { plan: 'p', m: 1, v: 1, at: 1, ver: 'v176' } }, { merge: true })));
caso('stats: campo desconhecido é recusado', () => assertFails(pastor.doc('stats/pastorA').set({ hack: true }, { merge: true })));
caso('stats: nome gigante é recusado', () => assertFails(pastor.doc('stats/pastorA').set({ name: 'x'.repeat(500) }, { merge: true })));
caso('stats: pastor não grava a de outro', () => assertFails(outro.doc('stats/pastorA').set({ on: 3 }, { merge: true })));
caso('stats: documento antigo com campos velhos continua atualizável', async () => {
  const legado = env.authenticatedContext('legado', { email: 'x@y' }).firestore();
  await assertSucceeds(legado.doc('stats/legado').set({ on: 5, seen: 5 }, { merge: true }));
});
caso('stats: só o administrador lê', async () => { await assertFails(pastor.doc('stats/pastorA').get()); await assertSucceeds(admin.collection('stats').get()); });

// listagem fechada nas coleções abertas por código
caso('proj: abrir pelo código funciona', () => assertSucceeds(anon.doc('proj/ABCDEFGHIJKLMNOP').get()));
caso('proj: listar todas as salas é recusado', () => assertFails(anon.collection('proj').get()));
caso('projacc: abrir pela chave funciona', () => assertSucceeds(anon.doc('projacc/aaaaaaaaaaaaaaaaaaaaaaaa').get()));
caso('projacc: listar é recusado', () => assertFails(anon.collection('projacc').get()));
caso('sala: abrir pelo código funciona', () => assertSucceeds(anon.doc('sala/SALA12345678').get()));
caso('sala: listar todas é recusado', () => assertFails(anon.collection('sala').get()));
caso('sala: participantes da sala continuam listáveis (a reunião usa)', () => assertSucceeds(anon.collection('sala/SALA12345678/p').get()));

// regras v2: página pública abre pelo endereço, mas a lista de pastores fica fechada
caso('pub: pastor publica a própria página', () => assertSucceeds(pastor.doc('pub/pastorA').set({ on: true, n: 'Pr. A', ch: 'Igreja', city: 'Cidade', msg: 'Olá', wa: '', ig: '', photo: '', ev: [], lang: 'pt', upd: 1 })));
caso('pub: qualquer um abre uma página pelo endereço', () => assertSucceeds(anon.doc('pub/pastorA').get()));
caso('pub: listar todas as páginas sem conta é recusado', () => assertFails(anon.collection('pub').get()));
caso('pub: outro pastor também não lista', () => assertFails(outro.collection('pub').get()));
caso('pub: o administrador lista', () => assertSucceeds(admin.collection('pub').get()));
caso('stats: pedido de pagamento gigante é recusado', () => {
  const big = {}; for (let i = 0; i < 30; i++) big['k' + i] = i;
  return assertFails(pastor.doc('stats/pastorA').set({ payReq: big }, { merge: true })); });

// o que não mudou
caso('pulpito: dono lê os próprios sermões', () => assertSucceeds(pastor.doc('pulpito/pastorA/s/1').get()));
caso('pulpito: outro pastor e o administrador não leem', async () => { await assertFails(outro.doc('pulpito/pastorA/s/1').get()); await assertFails(admin.doc('pulpito/pastorA/s/1').get()); });
caso('planos: teste de 72 h continua sendo criado', () => { const t = Date.now();
  return assertSucceeds(pastor.doc('planos/pastorA').set({ trial: t + 259200000, trialFrom: t, trialAuto: true, trialState: 'active', updated: t })); });

let ok = 0, falhas = 0;
for (const [nome, fn] of casos) {
  try { await fn(); ok++; console.log('  ✓ ' + nome); } catch (e) { falhas++; console.log('  ✘ ' + nome + ' — ' + String(e && e.message || e).slice(0, 200)); }
}
await env.cleanup();
console.log(`\n${ok} passaram, ${falhas} falharam`);
process.exit(falhas ? 1 : 0);
