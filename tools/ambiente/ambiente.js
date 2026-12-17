/* Meu Púlpito — guarda do AMBIENTE DE TESTES.
   Só existe na prévia (é injetado por tools/ambiente/preparar-previa.sh).
   1) Mostra a faixa "AMBIENTE DE TESTES".
   2) Bloqueia qualquer pedido de rede para o projeto de PRODUÇÃO,
      mesmo que algum valor tenha escapado da troca de configuração. */
(function(){
  var DEV='meu-pulpito-dev';
  var PROIBIDO=['meu-pulpito-app','470479497085','AIzaSyAuOBVdU5-bcFuaVEsGv4iK8H2krFU9Un8'];
  function ruim(u){u=String(u||'');for(var i=0;i<PROIBIDO.length;i++){if(u.indexOf(PROIBIDO[i])>=0)return true}return false}
  function bloqueia(u){
    window.__mpBloqueios=(window.__mpBloqueios||0)+1;
    try{console.error('[AMBIENTE DE TESTES] pedido para PRODUÇÃO bloqueado:',u)}catch(e){}
    return new Error('Bloqueado: a prévia não pode acessar o projeto de produção');
  }
  var f=window.fetch;
  if(f){window.fetch=function(i,o){var u=(i&&i.url)||i;if(ruim(u))return Promise.reject(bloqueia(u));return f.apply(this,arguments)}}
  var X=window.XMLHttpRequest&&XMLHttpRequest.prototype;
  if(X){var op=X.open;X.open=function(m,u){if(ruim(u)){throw bloqueia(u)}return op.apply(this,arguments)}}
  if(navigator.sendBeacon){var sb=navigator.sendBeacon.bind(navigator);navigator.sendBeacon=function(u,d){if(ruim(u)){bloqueia(u);return false}return sb(u,d)}}
  var WS=window.WebSocket;
  if(WS){window.WebSocket=function(u,p){if(ruim(u))throw bloqueia(u);return p?new WS(u,p):new WS(u)};window.WebSocket.prototype=WS.prototype}
  function confere(){
    var c=window.FIREBASE_CONFIG||window.FBC;
    if(c&&c.projectId&&c.projectId!==DEV){
      document.documentElement.innerHTML='<body style="font-family:sans-serif;padding:24px;background:#7f1d1d;color:#fff"><h1>Prévia bloqueada</h1><p>A configuração aponta para outro projeto ('+String(c.projectId).replace(/[<>&]/g,'')+'). Nada foi enviado.</p></body>';
      return false;
    }
    return true;
  }
  window.mpAmbiente={dev:DEV,confere:confere,proibido:ruim};
  function faixa(){
    if(!confere()||document.getElementById('mp-ambiente'))return;
    var d=document.createElement('div');d.id='mp-ambiente';
    d.setAttribute('role','status');
    d.textContent='AMBIENTE DE TESTES · dados fictícios · '+DEV;
    d.style.cssText='position:fixed;left:0;right:0;bottom:0;z-index:2147483647;background:#b91c1c;color:#fff;font:600 12px/1.2 -apple-system,system-ui,sans-serif;text-align:center;padding:4px 8px calc(4px + env(safe-area-inset-bottom));pointer-events:none;letter-spacing:.04em';
    (document.body||document.documentElement).appendChild(d);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',faixa);else faixa();
  window.addEventListener('load',faixa);
})();
