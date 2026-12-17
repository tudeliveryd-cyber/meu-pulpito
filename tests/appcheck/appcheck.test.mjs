// Testes do app/appcheck.js sem navegador: node tests/appcheck/appcheck.test.mjs
import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const SRC=fs.readFileSync(new URL('../../app/appcheck.js',import.meta.url),'utf8');
function cenario(key,{comModulo=true,estado='loading'}={}){
  const escrito=[],ativados=[];
  const apps=[];
  const firebase={apps,initializeApp(cfg,nome){const a={name:nome||'[DEFAULT]',cfg};apps.push(a);return a}};
  const appCheck=(app)=>({activate(p,auto){ativados.push({app:app.name,p,auto})},getToken(){return Promise.resolve({token:'tok-'+app})}});
  appCheck.ReCaptchaV3Provider=function(k){this.k=k};
  if(comModulo)firebase.appCheck=Object.assign((a)=>appCheck(a||apps[0]),appCheck);
  const win={MP_APPCHECK_KEY:key,firebase,console};
  const ctx={window:win,document:{readyState:estado,write:s=>escrito.push(s)},console,Promise,setTimeout};
  win.window=win;vm.createContext(ctx);vm.runInContext(SRC,ctx);
  return{win,firebase,escrito,ativados};
}
let ok=0,falhas=0;const t=async(n,f)=>{try{await f();ok++;console.log('✓',n)}catch(e){falhas++;console.log('✗',n,e.message)}};
await t('sem chave: não carrega nada, não troca initializeApp, cabeçalho vazio',async()=>{
  const c=cenario('');const orig=c.firebase.initializeApp;c.firebase.initializeApp({});
  assert.equal(c.escrito.length,0);assert.equal(c.ativados.length,0);
  assert.equal(Object.keys(await c.win.mpAppCheck.cabecalho()).length,0);assert.equal(c.firebase.initializeApp,orig);assert.equal(c.win.mpAppCheck.ativo(),false);
});
await t('com chave e sem o módulo: escreve o script do App Check durante o carregamento',async()=>{
  const c=cenario('chave-x',{comModulo:false});
  assert.equal(c.escrito.length,1);assert.match(c.escrito[0],/firebase-app-check-compat\.js/);
});
await t('com chave: ativa no initializeApp com reCAPTCHA v3 e renovação automática',async()=>{
  const c=cenario('chave-x');c.firebase.initializeApp({});
  assert.equal(c.ativados.length,1);assert.equal(c.ativados[0].p.k,'chave-x');assert.equal(c.ativados[0].auto,true);
  assert.equal(c.win.mpAppCheck.ativo(),true);
});
await t('com chave: o mesmo app não é ativado duas vezes; outro app nomeado também é ativado',async()=>{
  const c=cenario('chave-x');c.firebase.initializeApp({});c.firebase.initializeApp({},'outro');
  assert.equal(c.ativados.map(a=>a.app).join(),'[DEFAULT],outro');
});
await t('com chave: o cabeçalho para a API REST leva o token',async()=>{
  const c=cenario('chave-x');c.firebase.initializeApp({});
  const h=await c.win.mpAppCheck.cabecalho();assert.ok(h['X-Firebase-AppCheck']);
});
await t('erro no App Check não derruba o initializeApp',async()=>{
  const c=cenario('chave-x');c.firebase.appCheck=()=>{throw new Error('boom')};c.firebase.appCheck.ReCaptchaV3Provider=function(){};
  const a=c.firebase.initializeApp({});assert.equal(a.name,'[DEFAULT]');
});
console.log(`\n${ok} passaram, ${falhas} falharam`);process.exit(falhas?1:0);
