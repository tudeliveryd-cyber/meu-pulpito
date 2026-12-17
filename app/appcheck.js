// App Check do Firebase (opcional). Enquanto window.MP_APPCHECK_KEY estiver vazia, este arquivo não faz nada.
// Com a chave do site reCAPTCHA v3 (criada no console do Firebase > App Check), cada pedido ao Firestore
// leva um comprovante de que veio do app de verdade. O console decide quando passa a exigir isso
// ("Aplicar"); até lá só mede (modo monitor), sem bloquear ninguém.
// Ordem nas páginas: depois dos scripts firebase-*-compat.js e de firebase-config.js, antes de inicializar.
(function(){
  'use strict';
  var V='10.12.2';
  var key=String(window.MP_APPCHECK_KEY||'').trim();
  var fb=window.firebase;
  var ativos={};
  // cabeçalho para chamadas diretas à API REST do Firestore (o SDK já envia sozinho); {} quando desligado
  window.mpAppCheck={
    ativo:function(){return Object.keys(ativos).length>0},
    cabecalho:function(){
      if(!this.ativo()||!fb.appCheck)return Promise.resolve({});
      return Promise.race([fb.appCheck().getToken(false).then(function(t){return t&&t.token?{'X-Firebase-AppCheck':t.token}:{}}),new Promise(function(ok){setTimeout(function(){ok({})},5000)})]).catch(function(){return{}});
    }
  };
  if(!key||!fb||typeof fb.initializeApp!=='function'||fb.__mpAppCheck)return;
  fb.__mpAppCheck=1;
  // carrega o módulo do App Check antes dos próximos scripts da página (app.js ou o início da sala)
  if(!fb.appCheck&&document.readyState==='loading'){
    document.write('<script src="https://www.gstatic.com/firebasejs/'+V+'/firebase-app-check-compat.js"><\/script>');
  }
  function ativar(app){
    try{
      if(!app||ativos[app.name]||!fb.appCheck)return;
      ativos[app.name]=1;
      fb.appCheck(app).activate(new fb.appCheck.ReCaptchaV3Provider(key),true);
    }catch(e){try{console.warn('App Check',e)}catch(_){}}
  }
  var orig=fb.initializeApp;
  fb.initializeApp=function(){
    var app=orig.apply(fb,arguments);
    ativar(app);
    return app;
  };
  // páginas que já inicializaram antes deste arquivo
  try{(fb.apps||[]).forEach(ativar)}catch(e){}
})();
