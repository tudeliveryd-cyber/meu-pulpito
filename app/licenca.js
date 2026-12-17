/* Meu Púlpito · licença do Painel Comercial Araújo Tech (sem código externo)
   Cada conta tem uma licença na Central da Araújo Tech: licencias/mp-<hash do e-mail>.
   O hash é SHA-256 do e-mail em minúsculas (os 24 primeiros caracteres), o mesmo que o Painel Comercial grava.
   O app lê SÓ esse documento, como dado (JSON), pela API pública do Firestore da Araújo Tech:
   nenhum script de fora é baixado ou executado dentro do Meu Púlpito.
   Regras (iguais às de antes):
   - documento inexistente (conta sem licença, ex.: plano grátis) = ativo;
   - status "suspenso" = mostra a tela de bloqueio; qualquer outro status = ativo;
   - erro de rede ou resposta inesperada = mantém o último estado conhecido (nunca bloqueia por erro);
   - consulta ao abrir, ao voltar para a tela e a cada 5 minutos.
   O último estado fica guardado no aparelho e vale também sem internet.
   O app.js não chama para o administrador. */
(function () {
  var PROJECT = 'araujotech-catalogos';
  var API_KEY = 'AIzaSyBCz2X9BOgO4UZKaXppxlGbiN59qBvUR_U'; // chave pública do Firebase da Araújo Tech (a mesma do licencia.js deles)
  var WA = '595982086171'; // WhatsApp da Araújo Tech para reativar
  var EVERY = 5 * 60 * 1000;
  var CK = 'mp.lic.'; // + chave do cliente

  var cur = null;   // chave do cliente em uso
  var timer = null;
  var box = null;

  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  window.mpLicKey = function (email) {
    var e = String(email || '').trim().toLowerCase();
    if (!e || !window.crypto || !crypto.subtle) return Promise.resolve(null);
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(e)).then(function (h) { return 'mp-' + hex(h).slice(0, 24); });
  };

  // Um único documento, pelo id, e só os campos usados (status, name, sys). Nunca lista a coleção.
  function docUrl(key) {
    return (window.MP_LIC_API || 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents/licencias/') +
      encodeURIComponent(key) + '?key=' + API_KEY + '&mask.fieldPaths=status&mask.fieldPaths=name&mask.fieldPaths=sys';
  }

  function readState(key) {
    try {
      var c = JSON.parse(localStorage.getItem(CK + key) || 'null');
      if (c && typeof c.s === 'string') return c;
      // estado guardado pelo script antigo da Araújo Tech (continua valendo na primeira abertura)
      var o = JSON.parse(localStorage.getItem('atlic_' + key) || 'null');
      if (o && typeof o.s === 'string') return { s: o.s, n: o.n || '', y: o.y || '' };
    } catch (e) {}
    return null;
  }
  function saveState(key, st) { try { localStorage.setItem(CK + key, JSON.stringify({ s: st.s, n: st.n, y: st.y, t: Date.now() })); } catch (e) {} }

  // Interpreta a resposta. Devolve null quando não dá para confiar nela (aí mantém o último estado).
  function parse(status, body) {
    if (status === 404) return { s: 'activo', n: '', y: '' };
    if (status !== 200 || !body || typeof body !== 'object' || typeof body.name !== 'string') return null;
    var f = body.fields && typeof body.fields === 'object' ? body.fields : {};
    var sv = function (k) { return f[k] && typeof f[k].stringValue === 'string' ? f[k].stringValue : ''; };
    var s = sv('status');
    return { s: s === 'suspenso' ? 'suspenso' : 'activo', n: sv('name').slice(0, 120), y: sv('sys').slice(0, 30) };
  }
  window.mpLicParse = parse; // usado pelos testes

  var T = {
    pt: { h: 'Sistema suspenso', p: 'O acesso está pausado por falta de pagamento. Para reativar, fale com a Araújo Tech. Seus dados estão guardados.', b: 'Falar com a Araújo Tech no WhatsApp', w: 'Olá, quero reativar meu sistema' },
    es: { h: 'Sistema suspendido', p: 'El acceso está pausado por falta de pago. Para reactivarlo, comuníquese con Araújo Tech. Sus datos están guardados.', b: 'Hablar con Araújo Tech por WhatsApp', w: 'Hola, quiero reactivar mi sistema' }
  };
  function lang() { return /^pt/i.test(document.documentElement.lang || '') ? 'pt' : 'es'; }
  function esc(s) { return String(s || '').replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function show(st) {
    var L = T[lang()];
    var sysName = st.y === 'iglesia' ? 'Meu Púlpito Igrejas' : 'Meu Púlpito';
    var msg = encodeURIComponent(L.w + ' (' + (st.n || sysName) + ')');
    var html = '<div class="mplic-c" role="alertdialog" aria-modal="true" aria-labelledby="mplicH">' +
      '<img class="mplic-i" src="apple-touch-icon.png" alt="" onerror="this.remove()">' +
      '<h2 id="mplicH">' + esc(L.h) + '</h2><p>' + esc(L.p) + '</p>' +
      '<a class="mplic-b" href="https://wa.me/' + WA + '?text=' + msg + '" target="_blank" rel="noopener">' + esc(L.b) + '</a>' +
      '<small>' + esc(sysName) + ' · Araújo Tech Sistemas</small></div>';
    if (!box) {
      if (!document.getElementById('mplicCss')) {
        var css = document.createElement('style');
        css.id = 'mplicCss';
        css.textContent = '#mplic{position:fixed;inset:0;z-index:2147483647;background:rgba(18,8,34,.96);display:flex;align-items:center;justify-content:center;padding:20px;padding-top:max(20px,env(safe-area-inset-top));font-family:Manrope,Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
          '#mplic .mplic-c{background:#fff;color:#1A1222;border-radius:20px;max-width:420px;width:100%;padding:28px 24px;text-align:center;box-shadow:0 30px 80px rgba(0,0,0,.4)}' +
          '#mplic .mplic-i{width:84px;height:84px;border-radius:20px;display:block;margin:0 auto 14px;box-shadow:0 2px 10px rgba(0,0,0,.08)}' +
          '#mplic h2{margin:0 0 8px;font-size:21px;line-height:1.25}#mplic p{margin:0 0 18px;font-size:16px;line-height:1.5;color:#4F4659}' +
          '#mplic .mplic-b{display:inline-flex;align-items:center;justify-content:center;min-height:48px;background:#6B12B0;color:#fff;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:12px;font-size:15px}' +
          '#mplic small{display:block;margin-top:16px;font-size:12px;color:#6F6680}';
        document.head.appendChild(css);
      }
      box = document.createElement('div');
      box.id = 'mplic';
      (document.body || document.documentElement).appendChild(box);
      try { document.documentElement.style.overflow = 'hidden'; } catch (e) {}
    }
    box.innerHTML = html;
  }
  function hide() {
    if (!box) return;
    box.remove(); box = null;
    try { document.documentElement.style.overflow = ''; } catch (e) {}
  }
  function apply(st) { if (st && st.s === 'suspenso') show(st); else hide(); }

  function check() {
    var key = cur;
    if (!key || !window.fetch) return Promise.resolve(null);
    return fetch(docUrl(key), { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' }).then(function (r) {
      if (r.status === 404) return parse(404, null);
      if (r.status !== 200) return null;
      return r.json().then(function (j) { return parse(200, j); }, function () { return null; });
    }).then(function (st) {
      if (!st || key !== cur) return null; // erro ou resposta inesperada: fica o último estado
      saveState(key, st);
      apply(st);
      return st;
    }).catch(function () { return null; });
  }
  window.mpLicCheck = check;

  function onVisible() { if (!document.hidden) check(); }

  window.mpLicStart = function (u) {
    var email = u && u.email;
    if (!email) return Promise.resolve(null);
    return window.mpLicKey(email).then(function (key) {
      if (!key) return null;
      if (key === cur) return key;
      cur = key;
      window.__mpLic = key;
      hide();
      apply(readState(key)); // último estado conhecido: vale na hora, mesmo sem internet
      check();
      if (!timer) {
        timer = setInterval(check, EVERY);
        document.addEventListener('visibilitychange', onVisible);
      }
      return key;
    }).catch(function () { return null; });
  };
  // Ao sair da conta: para de consultar e tira a tela (o próximo login consulta de novo).
  window.mpLicStop = function () {
    cur = null; window.__mpLic = null; hide();
    if (timer) { clearInterval(timer); timer = null; document.removeEventListener('visibilitychange', onVisible); }
  };
})();
