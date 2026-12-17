// Firebase de mentira para as capturas de tela: nada sai do computador e não há dados reais.
// Coleções vazias, documentos inexistentes; gravações são ignoradas.
(function () {
  if (window.firebase && window.firebase.__fake) return;
  const snapQ = () => ({ docs: [], empty: true, size: 0, forEach() {}, docChanges: () => [] });
  const snapD = (id) => ({ id, exists: false, data: () => undefined, get: () => undefined });
  function Q() {
    const q = {
      doc: (id) => D(id || 'x'), where: () => q, orderBy: () => q, limit: () => q, startAfter: () => q,
      get: () => Promise.resolve(snapQ()), add: () => Promise.resolve(D('n')),
      onSnapshot: (cb) => { setTimeout(() => cb && cb(snapQ()), 0); return () => {}; }
    };
    return q;
  }
  function D(id) {
    return {
      id, collection: () => Q(), get: () => Promise.resolve(snapD(id)),
      set: () => Promise.resolve(), update: () => Promise.resolve(), delete: () => Promise.resolve(),
      onSnapshot: (cb) => { setTimeout(() => cb && cb(snapD(id)), 0); return () => {}; }
    };
  }
  const fs = () => ({ collection: () => Q(), doc: (p) => D(p), settings() {}, enablePersistence: () => Promise.resolve(), batch: () => ({ set() {}, update() {}, delete() {}, commit: () => Promise.resolve() }), runTransaction: (f) => Promise.resolve() });
  fs.FieldValue = { serverTimestamp: () => Date.now(), increment: (n) => n, delete: () => null, arrayUnion: (...a) => a, arrayRemove: () => [] };
  fs.Timestamp = { now: () => ({ toMillis: () => Date.now() }) };
  let user = null;
  function pickUser() {
    if (!window.__FAKE_ADMIN) return null;
    const el = document.getElementById('escMain');
    const m = el && el.textContent.match(/const ADMIN='([^']+)'/);
    return m ? { uid: 'fake', email: m[1], emailVerified: true, getIdToken: () => Promise.resolve('x') } : null;
  }
  const auth = () => ({
    get currentUser() { return user; },
    onAuthStateChanged: (cb) => { setTimeout(() => { user = pickUser(); cb(user); }, 50); return () => {}; },
    signInWithEmailAndPassword: () => Promise.reject({ code: 'auth/fake' }), createUserWithEmailAndPassword: () => Promise.reject({ code: 'auth/fake' }),
    signOut: () => Promise.resolve(), sendPasswordResetEmail: () => Promise.resolve(), setPersistence: () => Promise.resolve()
  });
  auth.Auth = { Persistence: { LOCAL: 'local' } };
  window.firebase = { __fake: true, apps: [], initializeApp() { this.apps.push({}); return {}; }, app: () => ({}), auth, firestore: fs };
})();
