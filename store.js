/* Local persistence (localStorage) + data helpers. Everything stays on the device. */
(function () {
  const KEY = 'poliglotka.v1';
  const DEFAULTS = () => ({
    version: 1,
    settings: {
      activeLang: null, dailyNew: 10, dailyGoal: 30, retention: 0.9, ttsRate: 0.9,
      voices: {}, modes: { listen: true, speak: true, type: true }, autoSpeak: true, theme: 'auto'
    },
    langs: [], decks: {}, cards: {}, texts: {}, grammar: {}, days: {}
  });

  let db = load();
  let saveTimer = null;

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return DEFAULTS();
      const d = JSON.parse(raw);
      const def = DEFAULTS();
      d.settings = Object.assign(def.settings, d.settings || {});
      d.settings.modes = Object.assign(def.settings.modes, (d.settings && d.settings.modes) || {});
      for (const k of ['langs', 'decks', 'cards', 'texts', 'grammar', 'days']) if (!d[k]) d[k] = def[k];
      return d;
    } catch (e) { console.warn('load failed', e); return DEFAULTS(); }
  }
  function saveNow() {
    clearTimeout(saveTimer); saveTimer = null;
    try { localStorage.setItem(KEY, JSON.stringify(db)); }
    catch (e) { window.App && App.toast('Nie udało się zapisać danych na urządzeniu.'); }
  }
  function save() { clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 250); }
  window.addEventListener('pagehide', () => { if (saveTimer) saveNow(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && saveTimer) saveNow(); });

  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  function dayKey(ms) {
    const d = new Date(ms || Date.now());
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function today() {
    const k = dayKey();
    if (!db.days[k]) db.days[k] = { reviews: 0, correct: 0, newSeen: 0, ms: 0 };
    return db.days[k];
  }

  function addLang(code) {
    if (!db.langs.includes(code)) db.langs.push(code);
    if (!db.settings.activeLang) db.settings.activeLang = code;
    save();
  }
  function removeLang(code) {
    db.langs = db.langs.filter(l => l !== code);
    for (const d of Object.values(db.decks)) if (d.lang === code) deleteDeck(d.id, true);
    for (const t of Object.values(db.texts)) if (t.lang === code) delete db.texts[t.id];
    if (db.settings.activeLang === code) db.settings.activeLang = db.langs[0] || null;
    save();
  }

  function createDeck(name, lang, source) {
    const id = uid();
    db.decks[id] = { id, name, lang, source: source || 'user', created: Date.now() };
    save();
    return db.decks[id];
  }
  function deleteDeck(id, silent) {
    for (const c of Object.values(db.cards)) if (c.deckId === id) delete db.cards[c.id];
    delete db.decks[id];
    if (!silent) save();
  }
  function addCard(deckId, f) {
    const id = uid();
    db.cards[id] = {
      id, deckId, front: (f.front || '').trim(), back: (f.back || '').trim(),
      example: (f.example || '').trim(), exampleTr: (f.exampleTr || '').trim(), note: (f.note || '').trim(),
      created: Date.now(), srs: SRS.newState()
    };
    save();
    return db.cards[id];
  }
  function updateCard(id, f) { Object.assign(db.cards[id], f); save(); }
  function deleteCard(id) { delete db.cards[id]; save(); }

  function deckCards(deckId) { return Object.values(db.cards).filter(c => c.deckId === deckId); }
  function langCards(lang) {
    const ids = new Set(Object.values(db.decks).filter(d => d.lang === lang).map(d => d.id));
    return Object.values(db.cards).filter(c => ids.has(c.deckId));
  }
  const usable = c => c.front && c.back;
  function counts(cards, now) {
    now = now || Date.now();
    let due = 0, fresh = 0, learning = 0, known = 0, incomplete = 0;
    for (const c of cards) {
      if (!usable(c)) { incomplete++; continue; }
      if (c.srs.state === 'new') fresh++;
      else if (c.srs.due <= now) due++;
      if (c.srs.state === 'learning' || c.srs.state === 'relearning') learning++;
      if (c.srs.state === 'review' && c.srs.s >= 21) known++;
    }
    return { due, fresh, learning, known, incomplete, total: cards.length };
  }

  function logReview(ok, isNew, ms) {
    const t = today();
    t.reviews++; if (ok) t.correct++; if (isNew) t.newSeen++;
    t.ms += Math.min(ms || 0, 120000);
    save();
  }

  function streak() {
    const goal = Math.max(1, Math.min(db.settings.dailyGoal, 10));
    let n = 0; const d = new Date();
    const t = db.days[dayKey(d.getTime())];
    if (!t || t.reviews < goal) d.setDate(d.getDate() - 1); // dziś jeszcze można dobić
    for (;;) {
      const x = db.days[dayKey(d.getTime())];
      if (x && x.reviews >= goal) { n++; d.setDate(d.getDate() - 1); } else break;
    }
    return n;
  }

  function exportJSON() { return JSON.stringify(db, null, 1); }
  function importJSON(text) {
    const d = JSON.parse(text);
    if (!d || typeof d !== 'object' || !d.cards || !d.decks) throw new Error('To nie jest kopia Poliglotki.');
    localStorage.setItem(KEY, JSON.stringify(d));
    db = load();
  }
  function resetAll() { localStorage.removeItem(KEY); db = DEFAULTS(); }

  window.Store = {
    get db() { return db; }, save, saveNow, uid, dayKey, today, addLang, removeLang, createDeck, deleteDeck,
    addCard, updateCard, deleteCard, deckCards, langCards, counts, usable, logReview, streak,
    exportJSON, importJSON, resetAll
  };
})();
