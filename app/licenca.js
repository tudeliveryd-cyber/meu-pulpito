/* Meu Púlpito · licença do Painel Comercial Araújo Tech
   Cada conta paga (Premium ou Premium Igreja) tem uma licença na Central: licencias/mp-<hash do e-mail>.
   O hash é SHA-256 do e-mail em minúsculas (os 24 primeiros caracteres), o mesmo que o Painel Comercial grava.
   Se o Comercial bloquear o cliente, a licença fica "suspenso" e o licencia.js da Araújo Tech mostra a tela de
   suspenso com o logo do Meu Púlpito (e "Igrejas" quando o cliente é do plano para igrejas). Ao liberar, a tela some sozinha.
   Conta sem licença (plano grátis, por exemplo) continua normal. O app.js não chama para o administrador. */
(function () {
  var SRC = 'https://araujotechsistemas.com/licencia.js';
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  window.mpLicKey = function (email) {
    var e = String(email || '').trim().toLowerCase();
    if (!e || !window.crypto || !crypto.subtle) return Promise.resolve(null);
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(e)).then(function (h) { return 'mp-' + hex(h).slice(0, 24); });
  };
  window.mpLicStart = function (u) {
    var email = u && u.email;
    if (!email || window.__mpLic) return Promise.resolve(window.__mpLic || null);
    return window.mpLicKey(email).then(function (key) {
      if (!key || window.__mpLic) return window.__mpLic || null;
      window.__mpLic = key;
      var s = document.createElement('script');
      s.src = window.MP_LIC_SRC || SRC;
      s.async = true;
      s.setAttribute('data-cliente', key);
      document.head.appendChild(s);
      return key;
    }).catch(function () { return null; });
  };
})();
