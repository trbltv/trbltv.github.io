// TRBL.TV live features (Firebase): "watching now" counts, shared reaction totals, and saved video requests.
// If Firebase can't load (offline, blocked), the site keeps working: reactions stay on the phone and requests go by email.
const V = '10.12.2', G = `https://www.gstatic.com/firebasejs/${V}/`;
const config = {
  apiKey: 'AIzaSyD_SaWTTrVHHcgIx8R04N56ni1gSr3PuoU',
  authDomain: 'trbl-tv.firebaseapp.com',
  databaseURL: 'https://trbl-tv-default-rtdb.firebaseio.com',
  projectId: 'trbl-tv',
  storageBucket: 'trbl-tv.firebasestorage.app',
  messagingSenderId: '260550414669',
  appId: '1:260550414669:web:dae6bc0d5980b4263fa704'
};

// Add ?check to the address (trbltv.github.io/?check) to see each step on screen.
const CHECK = /[?&]check/.test(location.search);
let step = 'starting';
const box = CHECK ? Object.assign(document.createElement('pre'), { style: 'position:fixed;left:8px;right:8px;bottom:8px;z-index:200;margin:0;padding:12px 14px;border-radius:16px;background:#000c;color:#9f9;font:13px/1.4 monospace;white-space:pre-wrap' }) : null;
const log = t => { step = t; if (box) { box.textContent += (box.textContent ? '\n' : '') + t; document.body.appendChild(box) } };
(async () => {
  const T = window.trblLive;
  log('1. Site script found: ' + (T ? 'yes' : 'NO'));
  if (!T) return;
  const [{ initializeApp }, A, D] = await Promise.all([
    import(G + 'firebase-app.js'), import(G + 'firebase-auth.js'), import(G + 'firebase-database.js')
  ]);
  log('2. Firebase loaded');
  const app = initializeApp(config), auth = A.getAuth(app), db = D.getDatabase(app);
  const user = await new Promise((ok, no) => {
    const stop = A.onAuthStateChanged(auth, u => { if (u) { stop(); ok(u) } }, no);
    A.signInAnonymously(auth).catch(no);
    setTimeout(() => no(new Error('sign-in timed out')), 15000);
  });
  log('3. Anonymous sign-in OK');
  await D.get(D.ref(db, 'presence/main')).then(() => log('4. Database read OK'), e => { throw e });
  const uid = user.uid;

  // Requests save straight to the Firebase list (only the owner can read them in the console).
  window.trblLiveRequest = r => D.push(D.ref(db, 'requests'), {
    link: String(r.link).slice(0, 199), channel: r.channel || 'Not sure',
    why: (r.why || '').slice(0, 1000), name: (r.name || '').slice(0, 80), t: D.serverTimestamp()
  });

  // Watching now: one entry per visitor on their current channel, removed when they leave.
  let chRef = null, chOff = null, rxOff = null, vidNow = null;
  const watch = ch => {
    if (chRef) { D.remove(chRef).catch(() => {}); D.onDisconnect(chRef).cancel() }
    if (chOff) chOff();
    chRef = D.ref(db, `presence/${ch}/${uid}`);
    D.onDisconnect(chRef).remove();
    D.set(chRef, Date.now()).catch(() => {});
    chOff = D.onValue(D.ref(db, `presence/${ch}`), s => T.setWatch(Math.max(1, s.size)), () => {});
  };
  const follow = vid => {
    if (vid === vidNow) return; vidNow = vid;
    if (rxOff) rxOff();
    if (!/^[\w-]{11}$/.test(vid)) return;
    rxOff = D.onValue(D.ref(db, `rx/${vid}`), s => T.setShared(vid, s.val() || {}), () => {});
  };
  let last = {};
  addEventListener('trbl:now', e => {
    const { ch, vid } = e.detail;
    if (ch !== last.ch) watch(ch);
    follow(vid); last = { ch, vid };
  });
  // Reactions: each tap adds one to the shared total.
  addEventListener('trbl:react', e => {
    const { vid, type } = e.detail;
    if (!/^[\w-]{11}$/.test(vid)) return;
    D.runTransaction(D.ref(db, `rx/${vid}/${type}`), n => (n || 0) + 1).catch(() => {});
  });
  // Pause the count while the tab is hidden; rejoin when it comes back.
  document.addEventListener('visibilitychange', () => {
    if (!chRef) return;
    if (document.hidden) D.remove(chRef).catch(() => {});
    else D.set(chRef, Date.now()).catch(() => {});
  });
  if (window.trblNow) { const n = window.trblNow(); if (n) dispatchEvent(new CustomEvent('trbl:now', { detail: n })) }
  T.ready();
  log('5. Live features on ✔');
})().catch(err => { const m = (err && (err.code || err.message)) || String(err); log('✖ Stopped at: ' + step + '\n   ' + m); console.warn('TRBL live features are off:', m) });
