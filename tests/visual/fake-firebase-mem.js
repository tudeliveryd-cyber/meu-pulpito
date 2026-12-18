// Firebase de mentira COM memória, para testar Minha Igreja: um pastor de teste com o plano Igreja.
// Nada sai do computador. Os dados de partida vêm de window.__MEM ({ 'caminho/do/doc': {...} }) e as gravações
// ficam em window.__MEM (e em localStorage 'mp.fake.mem', para sobreviver a um reload).
(function () {
  if (window.firebase && window.firebase.__fake) return;
  let M = {};
  try { M = JSON.parse(localStorage.getItem('mp.fake.mem') || 'null') || window.__MEM || {}; } catch (e) { M = window.__MEM || {}; }
  window.__MEM = M;
  const keep = () => { try { localStorage.setItem('mp.fake.mem', JSON.stringify(M)); } catch (e) {} };
  const L = []; // ouvintes {path, kind, cb}
  const meta = { fromCache: false, hasPendingWrites: false };
  const clone = (o) => (o === undefined ? undefined : JSON.parse(JSON.stringify(o)));
  const snapD = (p) => ({ id: p.split('/').pop(), exists: p in M, data: () => clone(M[p]), get: (k) => (M[p] || {})[k], metadata: meta, ref: D(p) });
  const kids = (p) => Object.keys(M).filter((k) => k.startsWith(p + '/') && !k.slice(p.length + 1).includes('/'));
  const snapQ = (p) => { const docs = kids(p).map((k) => snapD(k)); return { docs, empty: !docs.length, size: docs.length, forEach: (f) => docs.forEach(f), docChanges: () => docs.map((d) => ({ type: 'added', doc: d })), metadata: meta }; };
  const fire = (p) => { const par = p.split('/').slice(0, -1).join('/'); L.forEach((l) => { if (l.path === p && l.kind === 'd') setTimeout(() => l.cb(snapD(p)), 0); if (l.path === par && l.kind === 'q') setTimeout(() => l.cb(snapQ(par)), 0); }); };
  function Q(p) {
    const q = {
      path: p, id: p.split('/').pop(), doc: (id) => D(p + '/' + (id || ('n' + Math.random().toString(36).slice(2, 9)))),
      where: () => q, orderBy: () => q, limit: () => q, startAfter: () => q, limitToLast: () => q,
      get: () => Promise.resolve(snapQ(p)), add: (o) => { const d = q.doc(); return d.set(o).then(() => d); },
      onSnapshot: (a, b) => { const cb = typeof a === 'function' ? a : b; const l = { path: p, kind: 'q', cb }; L.push(l); setTimeout(() => cb && cb(snapQ(p)), 0); return () => { const i = L.indexOf(l); if (i >= 0) L.splice(i, 1); }; }
    };
    return q;
  }
  function D(p) {
    return {
      id: p.split('/').pop(), path: p, collection: (c) => Q(p + '/' + c), get: () => Promise.resolve(snapD(p)),
      set: (o, opt) => { M[p] = opt && opt.merge ? Object.assign({}, M[p] || {}, clone(o)) : clone(o); keep(); fire(p); return Promise.resolve(); },
      update: (o) => { M[p] = Object.assign({}, M[p] || {}, clone(o)); keep(); fire(p); return Promise.resolve(); },
      delete: () => { delete M[p]; keep(); fire(p); return Promise.resolve(); },
      onSnapshot: (a, b) => { const cb = typeof a === 'function' ? a : b; const l = { path: p, kind: 'd', cb }; L.push(l); setTimeout(() => cb && cb(snapD(p)), 0); return () => { const i = L.indexOf(l); if (i >= 0) L.splice(i, 1); }; }
    };
  }
  const fs = () => ({ collection: (c) => Q(c), doc: (p) => D(p), settings() {}, enablePersistence: () => Promise.resolve(), enableNetwork: () => Promise.resolve(), disableNetwork: () => Promise.resolve(),
    batch: () => { const ops = []; return { set: (d, o, x) => ops.push(() => d.set(o, x)), update: (d, o) => ops.push(() => d.update(o)), delete: (d) => ops.push(() => d.delete()), commit: () => Promise.all(ops.map((f) => f())) }; },
    runTransaction: (f) => f({ get: (d) => d.get(), set: (d, o, x) => d.set(o, x), update: (d, o) => d.update(o) }) });
  fs.FieldValue = { serverTimestamp: () => Date.now(), increment: (n) => n, delete: () => null, arrayUnion: (...a) => a, arrayRemove: () => [] };
  fs.Timestamp = { now: () => ({ toMillis: () => Date.now() }) };
  const user = { uid: 'u1', email: 'pastor.teste@teste.meupulpito.com', emailVerified: true, displayName: 'Pr. Teste', metadata: { creationTime: new Date(Date.now() - 60 * 864e5).toUTCString() }, getIdToken: () => Promise.resolve('x'), reload: () => Promise.resolve() };
  const auth = () => ({ get currentUser() { return user; }, onAuthStateChanged: (cb) => { setTimeout(() => cb(user), 30); return () => {}; },
    signInWithEmailAndPassword: () => Promise.resolve({ user }), createUserWithEmailAndPassword: () => Promise.reject({ code: 'auth/fake' }),
    signOut: () => Promise.resolve(), sendPasswordResetEmail: () => Promise.resolve(), setPersistence: () => Promise.resolve() });
  auth.Auth = { Persistence: { LOCAL: 'local' } };
  window.firebase = { __fake: true, apps: [], initializeApp() { this.apps.push({}); return {}; }, app: () => ({}), auth, firestore: fs };
})();
