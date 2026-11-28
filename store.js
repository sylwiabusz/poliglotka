/* Local persistence (localStorage). Everything stays on the device. */
(function () {
  const KEY = 'poliglotka.v2';
  const DEFAULTS = () => ({
    version: 2,
    settings: { goalXp: 40, retention: 0.9, ttsRate: 0.9, voice: '', sounds: true, speak: true, listen: true, autoSpeak: true, theme: 'auto' },
    onboarded: false,
    lessons: {},          // lessonId -> { done, best, xp, at, times }
    cards: {},            // id -> { id, kind:'word'|'sent'|'own', front, back, emoji, lesson, srs }
    texts: {},
    days: {},             // 'YYYY-MM-DD' -> { xp, answers, correct, ms, lessons, reviews }
    best: {}              // mini-game records
  });

  let db = load();
  let saveTimer = null;
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return DEFAULTS();
      const d = JSON.parse(raw), def = DEFAULTS();
      d.settings = Object.assign(def.settings, d.settings || {});
      for (const k of Object.keys(def)) if (d[k] === undefined) d[k] = def[k];
      return d;
    } catch (e) { return DEFAULTS(); }
  }
  function saveNow() {
    clearTimeout(saveTimer); saveTimer = null;
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { window.App && App.toast('Nie udało się zapisać danych.'); }
  }
  function save() { clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 250); }
  window.addEventListener('pagehide', () => { if (saveTimer) saveNow(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && saveTimer) saveNow(); });

  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  function dayKey(ms) {
    const d = new Date(ms || Date.now());
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function today() {
    const k = dayKey();
    if (!db.days[k]) db.days[k] = { xp: 0, answers: 0, correct: 0, ms: 0, lessons: 0, reviews: 0 };
    return db.days[k];
  }
  function addXp(n) { today().xp += n; save(); }
  function logAnswer(ok) { const t = today(); t.answers++; if (ok) t.correct++; save(); }

  /* Streak: consecutive days with any XP; today counts once earned. */
  function streak() {
    let n = 0; const d = new Date();
    if (!(db.days[dayKey(d)] && db.days[dayKey(d)].xp > 0)) d.setDate(d.getDate() - 1);
    for (;;) { const x = db.days[dayKey(d)]; if (x && x.xp > 0) { n++; d.setDate(d.getDate() - 1); } else break; }
    return n;
  }

  /* Cards for spaced review. */
  function upsertCard(id, f) {
    if (!db.cards[id]) db.cards[id] = Object.assign({ id, srs: SRS.newState() }, f);
    else Object.assign(db.cards[id], f);
    return db.cards[id];
  }
  const cardList = () => Object.values(db.cards);
  function dueCards(now) {
    now = now || Date.now();
    return cardList().filter(c => c.srs.state !== 'new' && c.srs.due <= now && c.front && c.back);
  }

  function exportJSON() { return JSON.stringify(db); }
  function importJSON(text) {
    const d = JSON.parse(text);
    if (!d || d.version !== 2 || !d.cards) throw new Error('To nie jest kopia tej wersji Poliglotki.');
    localStorage.setItem(KEY, JSON.stringify(d)); db = load();
  }
  function resetAll() { localStorage.removeItem(KEY); db = DEFAULTS(); }

  window.Store = { get db() { return db; }, save, saveNow, uid, dayKey, today, addXp, logAnswer, streak, upsertCard, cardList, dueCards, exportJSON, importJSON, resetAll };
})();
