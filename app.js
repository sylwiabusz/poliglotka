/* Poliglotka – UI */
(function () {
  'use strict';
  const db = () => Store.db;
  const S = () => Store.db.settings;
  const $view = document.getElementById('view');
  const $title = document.getElementById('viewTitle');
  const $sheet = document.getElementById('sheet');
  const $toast = document.getElementById('toast');

  /* Skip null/false children everywhere, so optional parts can be written inline. */
  for (const proto of [Element.prototype, DocumentFragment.prototype]) {
    const orig = proto.append;
    proto.append = function (...kids) { return orig.apply(this, kids.filter(k => k != null && k !== false)); };
  }

  /* ---------- tiny DOM helper ---------- */
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v; // only for trusted, built-in content
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'value') el.value = v;
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, v);
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : String(kid));
    return el;
  }
  const svgNS = 'http://www.w3.org/2000/svg';
  function icon(name) {
    const paths = {
      speaker: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
      mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
      turtle: '<path d="M4 15c0-4 3.6-7 8-7s8 3 8 7z"/><path d="M6 15v3M18 15v3M20 13l2-1"/>',
      play: '<path d="M7 5v14l12-7z"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
      x: '<path d="M6 6l12 12M18 6 6 18"/>', back: '<path d="M15 5l-7 7 7 7"/>', chev: '<path d="M9 5l7 7-7 7"/>'
    };
    const s = document.createElementNS(svgNS, 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'stroke'); s.setAttribute('aria-hidden', 'true');
    s.setAttribute('width', '22'); s.setAttribute('height', '22');
    s.innerHTML = paths[name] || '';
    return s;
  }

  function toast(msg) {
    $toast.textContent = msg; $toast.classList.add('show');
    clearTimeout(toast.t); toast.t = setTimeout(() => $toast.classList.remove('show'), 2600);
  }
  function openSheet(title, body) {
    $sheet.replaceChildren(h('div', { class: 'panel', role: 'dialog', 'aria-label': title },
      h('div', { class: 'grab' }), h('h2', null, title), body));
    $sheet.hidden = false;
    $sheet.onclick = e => { if (e.target === $sheet) closeSheet(); };
  }
  function closeSheet() { $sheet.hidden = true; $sheet.replaceChildren(); }

  const base = code => (code || '').split('-')[0];
  const langName = code => { const l = CONTENT.languages.find(x => x[0] === code); return l ? l[1] : code; };
  const lang = () => S().activeLang;
  const confirmBox = msg => window.confirm(msg);
  const daysPl = n => n + (n === 1 ? ' dzień' : ' dni');
  const cardsPl = n => { const t = n % 10, hh = n % 100; return n + (n === 1 ? ' fiszka' : t >= 2 && t <= 4 && (hh < 12 || hh > 14) ? ' fiszki' : ' fiszek'); };

  function applyTheme() {
    const t = S().theme;
    if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t);
    else document.documentElement.removeAttribute('data-theme');
  }
  function updatePill() {
    const p = document.getElementById('langPill');
    p.textContent = lang() ? base(lang()).toUpperCase() + ' ▾' : '';
    p.style.visibility = lang() ? 'visible' : 'hidden';
  }

  /* ---------- router ---------- */
  const routes = {
    dzis: viewToday, talie: viewDecks, talia: viewDeck, czytaj: viewTexts, tekst: viewReader,
    gramatyka: viewGrammar, temat: viewTopic, statystyki: viewStats, ustawienia: viewSettings, sesja: viewSession
  };
  function go(path) { location.hash = '#/' + path; }
  function render() {
    Speech.stop(); stopReading();
    const [name, arg] = (location.hash.replace(/^#\/?/, '') || 'dzis').split('/');
    updatePill();
    if (!db().langs.length && name !== 'ustawienia') return viewWelcome();
    const fn = routes[name] || viewToday;
    document.body.classList.toggle('in-session', name === 'sesja');
    document.querySelectorAll('.tabbar a').forEach(a => {
      const t = a.dataset.tab;
      a.classList.toggle('active', t === name || (t === 'talie' && name === 'talia') || (t === 'czytaj' && name === 'tekst') || (t === 'gramatyka' && name === 'temat'));
    });
    updatePill();
    $view.replaceChildren();
    fn(arg ? decodeURIComponent(arg) : undefined);
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', render);

  /* ---------- welcome ---------- */
  function viewWelcome() {
    $title.textContent = 'Poliglotka';
    document.body.classList.remove('in-session');
    const sel = langSelect();
    $view.append(
      h('div', { class: 'card stack' },
        h('h2', null, 'Witaj! Czego chcesz się uczyć?'),
        h('p', { class: 'muted' }, 'Wybierz język. Później możesz dodać kolejne w ustawieniach.'),
        sel,
        h('button', { class: 'btn primary block', onclick: () => { Store.addLang(sel.value); S().activeLang = sel.value; Store.save(); render(); offerCourses(); } }, 'Zaczynamy')
      ),
      h('div', { class: 'card stack' },
        h('h3', null, 'Jak to działa'),
        h('ul', { class: 'muted small' },
          h('li', null, 'Fiszki wracają w odstępach wyliczanych przez algorytm FSRS – wtedy, gdy zaczynasz zapominać.'),
          h('li', null, 'Ćwiczenia mieszają rozpoznawanie, pisanie, słuchanie i mówienie.'),
          h('li', null, 'Wklejasz własne teksty, a słówka z nich zamieniasz w fiszki.'),
          h('li', null, 'Wszystko zostaje na tym urządzeniu. Bez kont, bez AI, bez reklam.'))
      )
    );
  }
  function langSelect(exclude) {
    const sel = h('select', { 'aria-label': 'Język' });
    for (const [code, name] of CONTENT.languages) if (!(exclude || []).includes(code)) sel.append(h('option', { value: code }, name + ' · ' + code));
    return sel;
  }

  /* ---------- today ---------- */
  function viewToday() {
    $title.textContent = 'Dziś';
    const L = lang();
    const cards = Store.langCards(L);
    const c = Store.counts(cards);
    const t = Store.today();
    const goal = S().dailyGoal;
    const newLeft = Math.max(0, Math.min(c.fresh, S().dailyNew - t.newSeen));
    const toDo = c.due + newLeft;
    const pct = Math.min(1, t.reviews / goal);
    const R = 40, C = 2 * Math.PI * R;
    const ring = document.createElementNS(svgNS, 'svg');
    ring.setAttribute('viewBox', '0 0 100 100'); ring.setAttribute('class', 'ring');
    ring.innerHTML = `<circle class="bg" cx="50" cy="50" r="${R}"/><circle class="fg" cx="50" cy="50" r="${R}" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct)}"/>` +
      `<text x="50" y="52" text-anchor="middle">${t.reviews}</text><text class="sub" x="50" y="68" text-anchor="middle">z ${goal}</text>`;
    const st = Store.streak();

    $view.append(h('div', { class: 'card' },
      h('div', { class: 'hero' }, ring,
        h('div', null,
          h('div', { class: 'streak' }, st + ' ', h('span', { class: 'small muted' }, st === 1 ? 'dzień z rzędu' : 'dni z rzędu')),
          h('div', { class: 'muted small' }, pct >= 1 ? 'Cel dzienny osiągnięty. Brawo!' : 'Cel dzienny: ' + goal + ' ćwiczeń'),
          h('div', { class: 'muted small' }, langName(L)))),
      h('div', { class: 'kpis' },
        h('div', { class: 'kpi' }, h('b', null, c.due), h('span', null, 'do powtórki')),
        h('div', { class: 'kpi' }, h('b', null, newLeft), h('span', null, 'nowe dziś')),
        h('div', { class: 'kpi' }, h('b', null, c.known), h('span', null, 'opanowane')))
    ));

    if (!cards.length) {
      $view.append(h('div', { class: 'card stack center' },
        h('div', { class: 'empty' }, h('div', { class: 'big' }, '📚'), h('p', null, 'Nie masz jeszcze fiszek w tym języku.')),
        h('button', { class: 'btn primary block', onclick: offerCourses }, 'Dodaj gotowy kurs'),
        h('button', { class: 'btn block', onclick: () => go('talie') }, 'Utwórz własną talię'),
        h('button', { class: 'btn block', onclick: () => go('czytaj') }, 'Wklej tekst i wybierz słówka')));
    } else if (toDo > 0) {
      $view.append(h('button', { class: 'btn primary block', style: 'margin-top:14px;min-height:56px;font-size:1.1rem', onclick: () => startSession({}) },
        'Zacznij naukę · ' + toDo));
    } else {
      $view.append(h('div', { class: 'card center stack' },
        h('p', null, '✅ Na dziś wszystko powtórzone.'),
        h('p', { class: 'muted small' }, c.fresh ? 'Możesz dorzucić kilka nowych słów albo poczytać.' : 'Dodaj nowe słówka z kursu lub z tekstu.'),
        c.fresh ? h('button', { class: 'btn teal block', onclick: () => startSession({ extraNew: 5 }) }, '+5 nowych słów') : null));
    }
    if (c.incomplete) $view.append(h('p', { class: 'small muted center' }, c.incomplete + ' fiszek czeka na tłumaczenie (Talie).'));

    $view.append(h('div', { class: 'section' }, h('h2', null, 'Na skróty'),
      h('ul', { class: 'list' },
        navItem('🎧', 'Słuchanie i shadowing', 'Czytaj tekst na głos zdanie po zdaniu', () => go('czytaj')),
        navItem('✍️', 'Gramatyka', 'Krótkie wyjaśnienia i ćwiczenia', () => go('gramatyka')),
        navItem('➕', 'Gotowe kursy', 'Dodaj materiał dla ' + langName(L), offerCourses))));
  }
  function navItem(emoji, title, sub, fn) {
    return h('li', { class: 'tap', onclick: fn, role: 'button', tabindex: '0', onkeydown: e => { if (e.key === 'Enter') fn(); } },
      h('span', { style: 'font-size:1.4rem' }, emoji),
      h('div', { class: 'grow' }, h('div', null, title), h('div', { class: 'small muted' }, sub)),
      h('span', { class: 'chev' }, icon('chev')));
  }

  /* ---------- courses ---------- */
  function offerCourses() {
    const L = lang(); const b = base(L);
    const list = CONTENT.courses.filter(c => c.langs.includes(b));
    const added = new Set(Object.values(db().decks).filter(d => d.lang === L).map(d => d.source));
    const body = h('div', { class: 'stack' });
    if (!list.length) body.append(h('p', { class: 'muted' }, 'Dla języka „' + langName(L) + '” nie ma jeszcze gotowego kursu. Utwórz talię albo wklej tekst w zakładce Czytaj – słówka zamienisz w fiszki jednym dotknięciem.'));
    for (const c of list) {
      const done = added.has('course:' + c.id);
      body.append(h('div', { class: 'card' },
        h('div', { class: 'row' }, h('div', { class: 'grow' }, h('h3', null, c.name), h('div', { class: 'small muted' }, c.level + ' · ' + c.cards.length + ' fiszek · ' + c.desc)),
          h('button', { class: 'btn sm ' + (done ? '' : 'teal'), disabled: done, onclick: e => { addCourse(c); e.target.textContent = 'Dodano'; e.target.disabled = true; } }, done ? 'Dodano' : 'Dodaj'))));
    }
    body.append(h('button', { class: 'btn block', onclick: () => { closeSheet(); render(); } }, 'Gotowe'));
    openSheet('Gotowe kursy', body);
  }
  function addCourse(c) {
    const d = Store.createDeck(c.name, lang(), 'course:' + c.id);
    for (const line of c.cards) {
      const [front, back, example, exampleTr] = line.split('|');
      Store.addCard(d.id, { front, back, example, exampleTr });
    }
    toast('Dodano: ' + c.name);
  }

  /* ---------- session ---------- */
  let session = null;
  function buildQueue(opts) {
    const now = Date.now();
    let cards = Store.langCards(lang()).filter(Store.usable);
    if (opts.deckId) cards = cards.filter(c => c.deckId === opts.deckId);
    const due = cards.filter(c => c.srs.state !== 'new' && c.srs.due <= now).sort((a, b) => a.srs.due - b.srs.due).slice(0, 200);
    const t = Store.today();
    const newLimit = Math.max(0, S().dailyNew - t.newSeen) + (opts.extraNew || 0);
    const fresh = cards.filter(c => c.srs.state === 'new').slice(0, newLimit);
    const q = [];
    let i = 0, j = 0;
    while (i < due.length || j < fresh.length) {
      for (let k = 0; k < 3 && i < due.length; k++) q.push({ id: due[i++].id });
      if (j < fresh.length) q.push({ id: fresh[j++].id, intro: true });
    }
    return q;
  }
  function startSession(opts) {
    const q = buildQueue(opts);
    if (!q.length) { toast('Nic do powtórki w tej chwili.'); return; }
    session = { queue: q, done: 0, correct: 0, answered: 0, start: Date.now(), lastMode: null, noSpeak: !S().modes.speak, noListen: !S().modes.listen, opts };
    go('sesja');
  }
  function viewSession() {
    if (!session) return go('dzis');
    $title.textContent = 'Nauka';
    nextItem();
  }
  function finishSession() {
    const s = session; session = null;
    const mins = Math.max(1, Math.round((Date.now() - s.start) / 60000));
    const acc = s.answered ? Math.round(100 * s.correct / s.answered) : 0;
    document.body.classList.remove('in-session');
    $view.replaceChildren(h('div', { class: 'card stack center' },
      h('div', { class: 'empty' }, h('div', { class: 'big' }, '🎉'), h('h2', null, 'Sesja zakończona')),
      h('div', { class: 'kpis' },
        h('div', { class: 'kpi' }, h('b', null, s.answered), h('span', null, 'ćwiczeń')),
        h('div', { class: 'kpi' }, h('b', null, acc + '%'), h('span', null, 'poprawnie')),
        h('div', { class: 'kpi' }, h('b', null, mins), h('span', null, 'min'))),
      h('p', { class: 'muted' }, 'Seria: ' + daysPl(Store.streak())),
      h('button', { class: 'btn primary block', onclick: () => go('dzis') }, 'Wróć')));
  }
  function nextItem() {
    Speech.stop();
    if (!session) return;
    const item = session.queue.shift();
    if (!item) return finishSession();
    const card = db().cards[item.id];
    if (!card) return nextItem();
    session.current = { item, card, shown: Date.now() };
    const mode = pickMode(card, item);
    session.lastMode = mode;
    renderExercise(card, item, mode);
  }
  function langPool() { return Store.langCards(lang()).filter(Store.usable); }
  function pickMode(card, item) {
    if (item.intro && card.srs.state === 'new') return 'intro';
    const canTts = Speech.ttsAvailable();
    const enough = langPool().length >= 4;
    const words = card.front.split(/\s+/).length;
    const hasCloze = !!Txt.cloze(card.example, card.front);
    const typeOk = S().modes.type;
    const s = card.srs.s || 0;
    let pool;
    if (card.srs.state === 'new' || s < 3 || card.srs.state !== 'review') pool = ['choice', 'choiceRev', 'flash'];
    else if (s < 10) pool = ['flash', 'choiceRev', 'typeTarget', 'listen', 'cloze'];
    else pool = ['typeTarget', 'listen', 'cloze', 'speak', 'flash'];
    pool = pool.filter(m => {
      if ((m === 'choice' || m === 'choiceRev') && !enough) return false;
      if ((m === 'typeTarget' || m === 'cloze' || m === 'listen') && !typeOk) return false;
      if (m === 'listen' && (!canTts || session.noListen)) return false;
      if (m === 'cloze' && !hasCloze) return false;
      if (m === 'speak' && session.noSpeak) return false;
      if (m === 'typeTarget' && words > 6) return false;
      return true;
    });
    if (s >= 3 && !session.noSpeak && card.srs.state === 'review' && Math.random() < 0.18) pool.push('speak');
    if (!pool.length) pool = ['flash'];
    const alt = pool.filter(m => m !== session.lastMode);
    const from = alt.length ? alt : pool;
    return from[Math.floor(Math.random() * from.length)];
  }

  function sessionShell(kind, body) {
    const total = session.done + session.queue.length + 1;
    const pct = Math.round(100 * session.done / total);
    $view.replaceChildren(
      h('div', { class: 'session-top' },
        h('button', { class: 'icon-btn', 'aria-label': 'Zakończ', onclick: () => { if (session.done === 0 || confirmBox('Zakończyć sesję? Postęp jest zapisany.')) { session.queue = []; finishSession(); } } }, icon('x')),
        h('div', { class: 'progress', role: 'progressbar', 'aria-valuenow': pct, 'aria-valuemin': 0, 'aria-valuemax': 100 }, h('i', { style: 'width:' + pct + '%' })),
        h('span', { class: 'small muted' }, session.queue.length + 1)),
      h('div', { class: 'ex' }, h('div', { class: 'ex-kind' }, kind), body));
  }
  function speakBtn(text, big) {
    const b = h('button', { class: 'speak-btn' + (big ? ' big' : ''), 'aria-label': 'Odsłuchaj', onclick: () => Speech.speak(text, lang()) }, icon('speaker'));
    if (!Speech.ttsAvailable()) b.classList.add('hidden');
    return b;
  }
  function autoSpeak(text) { if (S().autoSpeak) setTimeout(() => Speech.speak(text, lang()), 150); }
  function exampleBox(card, showTr) {
    if (!card.example) return null;
    return h('div', { class: 'example' },
      h('div', { class: 'row' }, h('div', { class: 'grow' }, card.example),
        h('button', { class: 'btn ghost sm', 'aria-label': 'Odsłuchaj przykład', onclick: () => Speech.speak(card.example, lang()) }, icon('speaker'))),
      showTr && card.exampleTr ? h('div', { class: 'tr' }, card.exampleTr) : null);
  }

  /* Apply a rating and move on. */
  function rate(g, ok) {
    const { card, item } = session.current;
    card.srs = SRS.review(card.srs, g, Date.now(), S().retention);
    // nowe słowa liczone są przy pierwszym pokazaniu (intro)
    Store.logReview(ok != null ? ok : g >= 2, false, Date.now() - session.current.shown);
    session.answered++; if (ok != null ? ok : g >= 2) session.correct++;
    session.done++;
    if (g === 1) {
      const pos = Math.min(session.queue.length, 3 + Math.floor(Math.random() * 3));
      session.queue.splice(pos, 0, { id: card.id });
    }
    Store.save();
    nextItem();
  }
  function rateButtons(card) {
    const p = SRS.preview(card.srs, Date.now(), S().retention);
    const labels = { 1: 'Nie pamiętam', 2: 'Trudne', 3: 'Dobrze', 4: 'Łatwe' };
    return h('div', { class: 'rate' }, [1, 2, 3, 4].map(g =>
      h('button', { class: 'r' + g, onclick: () => rate(g) }, labels[g], h('small', null, p[g]))));
  }
  /* Feedback after an auto-checked answer. */
  function feedback(container, ok, res, card, extra) {
    const msg = ok
      ? (res && res.level === 'accents' ? 'Dobrze! Uwaga na znaki: ' + card.front : res && res.level === 'typo' ? 'Prawie! Literówka – poprawnie: ' + (res.closest ? res.expected : card.front) : 'Dobrze!')
      : 'Poprawna odpowiedź:';
    const fb = h('div', { class: 'feedback ' + (ok ? 'ok' : 'bad') }, h('b', null, msg),
      ok ? null : h('div', { class: 'answer', style: 'text-align:left' }, extra || card.front),
      h('div', { class: 'small muted' }, card.front + ' — ' + card.back));
    const actions = ok
      ? h('div', { class: 'btn-row' },
        h('button', { class: 'btn sm', onclick: () => rate(2, true) }, 'Trudne'),
        h('button', { class: 'btn primary', style: 'flex:2', onclick: () => rate(3, true) }, 'Dalej'),
        h('button', { class: 'btn sm', onclick: () => rate(4, true) }, 'Łatwe'))
      : h('div', { class: 'btn-row' },
        h('button', { class: 'btn sm', onclick: () => rate(3, true) }, 'Uznaj odpowiedź'),
        h('button', { class: 'btn primary', style: 'flex:2', onclick: () => rate(1, false) }, 'Dalej'));
    container.append(fb, exampleBox(card, true), h('div', { class: 'sticky-actions' }, actions));
    const btn = actions.querySelector('.btn.primary'); if (btn) btn.focus();
    if (!ok || S().autoSpeak) Speech.speak(card.front, lang());
  }

  function renderExercise(card, item, mode) {
    const body = h('div', { class: 'stack' });
    const kinds = { intro: 'Nowe słowo', flash: 'Fiszka', choice: 'Co to znaczy?', choiceRev: 'Wybierz tłumaczenie', typeTarget: 'Napisz', listen: 'Słuchanie', cloze: 'Uzupełnij zdanie', speak: 'Mówienie' };
    sessionShell(kinds[mode], body);

    if (mode === 'intro') {
      Store.today().newSeen++; Store.save();
      body.append(h('div', { class: 'prompt' }, card.front), speakBtn(card.front),
        h('div', { class: 'answer' }, card.back), exampleBox(card, true),
        card.note ? h('p', { class: 'muted small' }, card.note) : null,
        h('div', { class: 'sticky-actions btn-row' },
          h('button', { class: 'btn', onclick: () => { session.current.shown = Date.now(); rate(4, true); } }, 'Już to znam'),
          h('button', { class: 'btn primary', style: 'flex:2', onclick: () => {
            session.done++;
            const pos = Math.min(session.queue.length, 2 + Math.floor(Math.random() * 3));
            session.queue.splice(pos, 0, { id: card.id });
            nextItem();
          } }, 'Dalej')));
      autoSpeak(card.front);
      return;
    }

    if (mode === 'flash') {
      const reveal = h('div', { class: 'stack hidden' }, h('div', { class: 'answer' }, card.back), exampleBox(card, true),
        card.note ? h('p', { class: 'muted small' }, card.note) : null);
      const actions = h('div', { class: 'sticky-actions' });
      const showBtn = h('button', { class: 'btn primary block', onclick: () => { reveal.classList.remove('hidden'); actions.replaceChildren(rateButtons(card)); } }, 'Pokaż odpowiedź');
      actions.append(showBtn);
      body.append(h('div', { class: 'prompt' }, card.front), speakBtn(card.front), reveal, actions);
      autoSpeak(card.front);
      showBtn.focus();
      return;
    }

    if (mode === 'choice' || mode === 'choiceRev') {
      const rev = mode === 'choiceRev';
      const others = Txt.shuffle(langPool().filter(c => c.id !== card.id && Txt.norm(c.back) !== Txt.norm(card.back) && Txt.norm(c.front) !== Txt.norm(card.front))).slice(0, 3);
      const opts = Txt.shuffle([card, ...others]);
      const box = h('div', { class: 'choices' });
      const after = h('div', { class: 'stack' });
      for (const o of opts) {
        const b = h('button', { class: 'choice', onclick: () => {
          box.querySelectorAll('button').forEach(x => x.disabled = true);
          const ok = o.id === card.id;
          b.classList.add(ok ? 'correct' : 'wrong');
          box.querySelectorAll('button')[opts.indexOf(card)].classList.add('correct');
          feedback(after, ok, null, card, rev ? card.front : card.back);
        } }, rev ? o.front : o.back);
        box.append(b);
      }
      if (rev) body.append(h('div', { class: 'prompt sm' }, card.back), box, after);
      else { body.append(h('div', { class: 'prompt' }, card.front), speakBtn(card.front), box, after); autoSpeak(card.front); }
      return;
    }

    if (mode === 'typeTarget' || mode === 'listen' || mode === 'cloze') {
      let expected = card.front, promptEl;
      const cz = mode === 'cloze' ? Txt.cloze(card.example, card.front) : null;
      if (mode === 'typeTarget') promptEl = [h('div', { class: 'prompt sm' }, card.back), h('p', { class: 'sub-prompt small' }, 'Napisz w języku: ' + langName(lang()))];
      if (mode === 'listen') {
        promptEl = [h('div', { class: 'row', style: 'justify-content:center;gap:14px' }, speakBtn(card.front, true),
          h('button', { class: 'speak-btn', 'aria-label': 'Wolniej', onclick: () => Speech.speak(card.front, lang(), { rate: 0.6 }) }, icon('turtle'))),
          h('p', { class: 'sub-prompt small' }, 'Napisz, co słyszysz.')];
        setTimeout(() => Speech.speak(card.front, lang()), 200);
      }
      if (mode === 'cloze') {
        expected = cz.answer;
        promptEl = [h('div', { class: 'prompt sm' }, cz.before, h('span', { style: 'border-bottom:2px solid var(--accent);padding:0 1.5em' }, ' '), cz.after),
          h('p', { class: 'sub-prompt small' }, card.exampleTr || card.back)];
      }
      const inp = h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'none', autocorrect: 'off', spellcheck: 'false', lang: lang(), placeholder: 'Twoja odpowiedź', 'aria-label': 'Odpowiedź' });
      const after = h('div', { class: 'stack' });
      const actions = h('div', { class: 'sticky-actions btn-row' });
      const check = () => {
        if (inp.disabled) return;
        let res = Txt.check(inp.value, expected);
        if (!res.ok && mode === 'cloze') { const r2 = Txt.check(inp.value, card.front); if (r2.ok) res = r2; }
        inp.disabled = true; actions.remove();
        feedback(after, res.ok, res, card, expected);
      };
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); check(); } });
      actions.append(
        mode === 'listen' ? h('button', { class: 'btn ghost sm', onclick: () => { session.noListen = true; session.queue.unshift(session.current.item); nextItem(); } }, 'Nie mogę słuchać') :
          h('button', { class: 'btn', onclick: () => { inp.value = ''; check(); } }, 'Nie wiem'),
        h('button', { class: 'btn primary', style: 'flex:2', onclick: check }, 'Sprawdź'));
      body.append(...promptEl, inp, actions, after);
      setTimeout(() => inp.focus(), 50);
      return;
    }

    if (mode === 'speak') {
      const production = (card.srs.s || 0) >= 10;
      const target = card.front;
      const live = h('div', { class: 'center muted', 'aria-live': 'polite' });
      const after = h('div', { class: 'stack' });
      const inp = h('input', { type: 'text', lang: lang(), placeholder: 'albo podyktuj mikrofonem z klawiatury', 'aria-label': 'Wypowiedź', autocomplete: 'off' });
      let handle = null;
      const evaluate = text => {
        if (handle) handle.stop();
        const sc = Txt.spokenScore(text, target);
        const ok = sc.score >= 0.8;
        micBtn.disabled = true; inp.disabled = true; actions.remove();
        const diff = h('div', { class: 'diff center', style: 'font-size:1.2rem' }, sc.words.map((w, i) => [sc.marks[i] ? h('span', { class: 'okw' }, w) : h('mark', null, w), ' ']));
        after.append(h('div', { class: 'small muted center' }, 'Usłyszano: „' + (text || '—') + '”'), diff);
        feedback(after, ok, null, card, target);
      };
      const micBtn = h('button', { class: 'speak-btn big', 'aria-label': 'Mów', onclick: () => {
        if (!Speech.recAvailable()) { inp.focus(); toast('Użyj mikrofonu na klawiaturze, aby podyktować.'); return; }
        if (handle) { handle.stop(); return; }
        micBtn.classList.add('live'); live.textContent = 'Słucham…';
        handle = Speech.listen(lang(), {
          onPartial: t => { live.textContent = t || 'Słucham…'; },
          onFinal: t => { inp.value = t; },
          onEnd: (reason, text) => {
            micBtn.classList.remove('live'); handle = null;
            if (text) evaluate(text);
            else if (reason === 'not-allowed' || reason === 'service-not-allowed') { live.textContent = 'Brak dostępu do mikrofonu. Możesz dyktować z klawiatury.'; }
            else live.textContent = 'Nic nie usłyszano. Spróbuj jeszcze raz albo podyktuj z klawiatury.';
          }
        });
      } }, icon('mic'));
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); evaluate(inp.value); } });
      const actions = h('div', { class: 'sticky-actions btn-row' },
        h('button', { class: 'btn ghost sm', onclick: () => { session.noSpeak = true; session.queue.unshift(session.current.item); nextItem(); } }, 'Nie mogę mówić'),
        h('button', { class: 'btn primary', style: 'flex:2', onclick: () => evaluate(inp.value) }, 'Sprawdź'));
      if (production) body.append(h('div', { class: 'prompt sm' }, card.back), h('p', { class: 'sub-prompt small' }, 'Powiedz to w języku: ' + langName(lang())));
      else body.append(h('div', { class: 'prompt' }, target), h('div', { class: 'row', style: 'justify-content:center' }, speakBtn(target)), h('p', { class: 'sub-prompt small' }, 'Posłuchaj i powtórz na głos.'));
      body.append(micBtn, live, inp, actions, after);
      if (!Speech.recAvailable()) live.textContent = 'Dotknij pola i użyj mikrofonu na klawiaturze iPhone’a.';
      return;
    }
  }

  /* ---------- decks ---------- */
  function viewDecks() {
    $title.textContent = 'Talie';
    const L = lang();
    const decks = Object.values(db().decks).filter(d => d.lang === L);
    const list = h('ul', { class: 'list' });
    for (const d of decks) {
      const c = Store.counts(Store.deckCards(d.id));
      list.append(h('li', { class: 'tap', onclick: () => go('talia/' + d.id) },
        h('div', { class: 'grow' }, h('div', null, d.name), h('div', { class: 'small muted' }, cardsPl(c.total) + ' · opanowane: ' + c.known)),
        c.due ? h('span', { class: 'badge due' }, c.due) : null, c.fresh ? h('span', { class: 'badge new' }, c.fresh + ' nowe') : null,
        h('span', { class: 'chev' }, icon('chev'))));
    }
    $view.append(
      decks.length ? list : h('div', { class: 'empty' }, h('div', { class: 'big' }, '🗂️'), h('p', null, 'Brak talii dla: ' + langName(L))),
      h('div', { class: 'btn-row', style: 'margin-top:14px' },
        h('button', { class: 'btn primary', onclick: newDeck }, '+ Nowa talia'),
        h('button', { class: 'btn', onclick: offerCourses }, 'Gotowe kursy')));
  }
  function newDeck(cb) {
    const name = h('input', { type: 'text', placeholder: 'np. Słówka z pracy', 'aria-label': 'Nazwa talii' });
    openSheet('Nowa talia', h('div', { class: 'stack' }, name,
      h('button', { class: 'btn primary block', onclick: () => {
        if (!name.value.trim()) return name.focus();
        const d = Store.createDeck(name.value.trim(), lang()); closeSheet();
        if (typeof cb === 'function') cb(d); else go('talia/' + d.id);
      } }, 'Utwórz')));
    setTimeout(() => name.focus(), 50);
  }
  function viewDeck(id) {
    const d = db().decks[id];
    if (!d) return go('talie');
    $title.textContent = d.name;
    const cards = Store.deckCards(id);
    const c = Store.counts(cards);
    const search = h('input', { type: 'search', placeholder: 'Szukaj w talii', 'aria-label': 'Szukaj' });
    const list = h('ul', { class: 'list' });
    const draw = () => {
      const q = Txt.norm(search.value);
      list.replaceChildren();
      const shown = cards.filter(x => !q || Txt.norm(x.front + ' ' + x.back).includes(q)).slice(0, 300);
      for (const x of shown) {
        const st = !Store.usable(x) ? h('span', { class: 'badge due' }, 'bez tłumaczenia') :
          x.srs.state === 'new' ? h('span', { class: 'badge new' }, 'nowa') :
            h('span', { class: 'badge' }, x.srs.state === 'review' ? SRS.formatIvl(Math.round(x.srs.s)) : 'w nauce');
        list.append(h('li', { class: 'tap', onclick: () => editCard(x, () => render()) },
          h('div', { class: 'grow' }, h('div', null, x.front), h('div', { class: 'small muted' }, x.back || '—')), st));
      }
      if (!shown.length) list.append(h('li', null, h('span', { class: 'muted' }, 'Brak fiszek.')));
    };
    search.addEventListener('input', draw);
    $view.append(
      h('div', { class: 'row', style: 'margin-bottom:10px' }, h('button', { class: 'btn ghost sm', onclick: () => go('talie') }, icon('back'), 'Talie')),
      h('div', { class: 'kpis', style: 'margin-top:0' },
        h('div', { class: 'kpi' }, h('b', null, c.total), h('span', null, 'fiszek')),
        h('div', { class: 'kpi' }, h('b', null, c.due), h('span', null, 'do powtórki')),
        h('div', { class: 'kpi' }, h('b', null, c.fresh), h('span', null, 'nowych'))),
      h('div', { class: 'btn-row', style: 'margin:12px 0' },
        h('button', { class: 'btn primary', disabled: !(c.due + c.fresh), onclick: () => startSession({ deckId: id }) }, 'Ucz się tej talii'),
        h('button', { class: 'btn', onclick: () => editCard({ deckId: id }, () => render()) }, '+ Fiszka')),
      search, h('div', { style: 'height:10px' }), list,
      h('div', { class: 'btn-row', style: 'margin-top:16px' },
        h('button', { class: 'btn sm', onclick: () => importCards(id) }, 'Import z tekstu'),
        h('button', { class: 'btn sm', onclick: () => { const n = prompt('Nowa nazwa talii', d.name); if (n && n.trim()) { d.name = n.trim(); Store.save(); render(); } } }, 'Zmień nazwę'),
        h('button', { class: 'btn sm', style: 'color:var(--again)', onclick: () => { if (confirmBox('Usunąć talię „' + d.name + '” i wszystkie jej fiszki? Tego nie da się cofnąć.')) { Store.deleteDeck(id); go('talie'); } } }, 'Usuń')));
    draw();
  }
  function editCard(card, done) {
    const isNew = !card.id;
    const f = {
      front: h('input', { type: 'text', value: card.front || '', lang: lang(), placeholder: 'np. liability' }),
      back: h('input', { type: 'text', value: card.back || '', placeholder: 'np. odpowiedzialność' }),
      example: h('textarea', { style: 'min-height:70px', lang: lang(), placeholder: 'Zdanie z tym słowem (opcjonalnie)' }),
      exampleTr: h('input', { type: 'text', value: card.exampleTr || '', placeholder: 'Tłumaczenie zdania (opcjonalnie)' }),
      note: h('input', { type: 'text', value: card.note || '', placeholder: 'Notatka (opcjonalnie)' })
    };
    f.example.value = card.example || '';
    const field = (label, el) => h('label', { class: 'field' }, h('span', null, label), el);
    const body = h('div', { class: 'stack' },
      field('Słowo lub zwrot (' + langName(lang()) + ')', f.front), field('Znaczenie po polsku', f.back),
      field('Przykład', f.example), field('Tłumaczenie przykładu', f.exampleTr), field('Notatka', f.note),
      h('div', { class: 'btn-row' },
        h('button', { class: 'btn', onclick: () => Speech.speak(f.front.value, lang()) }, icon('speaker'), 'Posłuchaj'),
        h('button', { class: 'btn primary', onclick: () => {
          const v = { front: f.front.value.trim(), back: f.back.value.trim(), example: f.example.value.trim(), exampleTr: f.exampleTr.value.trim(), note: f.note.value.trim() };
          if (!v.front) return f.front.focus();
          if (isNew) Store.addCard(card.deckId, v); else Store.updateCard(card.id, v);
          closeSheet(); toast(isNew ? 'Dodano fiszkę' : 'Zapisano'); done && done();
        } }, 'Zapisz')),
      isNew ? null : h('div', { class: 'btn-row' },
        h('button', { class: 'btn sm', onclick: () => { card.srs = SRS.newState(); Store.save(); closeSheet(); toast('Fiszka zacznie się od nowa'); done && done(); } }, 'Ucz od nowa'),
        h('button', { class: 'btn sm', style: 'color:var(--again)', onclick: () => { if (confirmBox('Usunąć tę fiszkę?')) { Store.deleteCard(card.id); closeSheet(); done && done(); } } }, 'Usuń')));
    openSheet(isNew ? 'Nowa fiszka' : 'Edytuj fiszkę', body);
  }
  function importCards(deckId) {
    const ta = h('textarea', { placeholder: 'liability ; odpowiedzialność ; Our liability is limited. ; Nasza odpowiedzialność jest ograniczona.\nbreach ; naruszenie', lang: lang() });
    openSheet('Import z tekstu', h('div', { class: 'stack' },
      h('p', { class: 'small muted' }, 'Jedna fiszka w linii: słowo ; znaczenie ; przykład ; tłumaczenie przykładu. Separator: średnik, tabulator (eksport z Anki/Excela) albo „ - ”.'),
      ta,
      h('button', { class: 'btn primary block', onclick: () => {
        let n = 0;
        for (const line of ta.value.split(/\n/)) {
          if (!line.trim()) continue;
          const parts = line.includes('\t') ? line.split('\t') : line.includes(';') ? line.split(';') : line.split(/\s+[-–—]\s+/);
          const [front, back, example, exampleTr] = parts.map(s => (s || '').trim());
          if (front) { Store.addCard(deckId, { front, back, example, exampleTr }); n++; }
        }
        closeSheet(); toast('Zaimportowano: ' + n); render();
      } }, 'Importuj')));
  }

  /* ---------- texts / reader ---------- */
  let reading = null;
  function stopReading() { if (reading) { reading.stop = true; reading = null; Speech.stop(); } }
  function viewTexts() {
    $title.textContent = 'Czytaj';
    const L = lang();
    const texts = Object.values(db().texts).filter(t => t.lang === L).sort((a, b) => b.created - a.created);
    $view.append(h('button', { class: 'btn primary block', onclick: () => editText() }, '+ Wklej nowy tekst'));
    if (!texts.length) {
      $view.append(h('div', { class: 'card stack', style: 'margin-top:14px' },
        h('h3', null, 'Ucz się na swoich tekstach'),
        h('ul', { class: 'small muted' },
          h('li', null, 'Wklej artykuł, fragment umowy albo napisy z serialu.'),
          h('li', null, 'Dotknij nieznanego słowa, wpisz znaczenie – powstaje fiszka ze zdaniem z tekstu jako przykładem.'),
          h('li', null, 'Włącz czytanie na głos albo shadowing: zdanie, pauza na powtórzenie, kolejne zdanie.'))));
      return;
    }
    const list = h('ul', { class: 'list', style: 'margin-top:14px' });
    for (const t of texts) list.append(h('li', { class: 'tap', onclick: () => go('tekst/' + t.id) },
      h('div', { class: 'grow' }, h('div', null, t.title), h('div', { class: 'small muted' }, Txt.sentences(t.body).length + ' zdań · ' + new Date(t.created).toLocaleDateString('pl-PL'))),
      h('span', { class: 'chev' }, icon('chev'))));
    $view.append(list);
  }
  function editText(t) {
    const title = h('input', { type: 'text', value: t ? t.title : '', placeholder: 'Tytuł' });
    const body = h('textarea', { style: 'min-height:220px', lang: lang(), placeholder: 'Wklej tekst w języku: ' + langName(lang()) });
    body.value = t ? t.body : '';
    openSheet(t ? 'Edytuj tekst' : 'Nowy tekst', h('div', { class: 'stack' }, title, body,
      h('p', { class: 'small muted' }, 'Tekst zostaje tylko na tym urządzeniu.'),
      h('button', { class: 'btn primary block', onclick: () => {
        if (!body.value.trim()) return body.focus();
        const id = t ? t.id : Store.uid();
        db().texts[id] = { id, lang: lang(), title: title.value.trim() || body.value.trim().slice(0, 40) + '…', body: body.value.trim(), created: t ? t.created : Date.now() };
        Store.save(); closeSheet(); go('tekst/' + id); if (t) render();
      } }, 'Zapisz')));
  }
  function knownSet() {
    const s = new Set();
    for (const c of Store.langCards(lang())) for (const v of Txt.variants(c.front)) s.add(v);
    return s;
  }
  function viewReader(id) {
    const t = db().texts[id];
    if (!t) return go('czytaj');
    $title.textContent = t.title;
    const known = knownSet();
    const sents = Txt.sentences(t.body);
    const reader = h('div', { class: 'reader', lang: lang() });
    sents.forEach((s, si) => {
      const span = h('span', { class: 's', 'data-i': si });
      for (const tok of Txt.tokens(s)) {
        if (!tok.w) { span.append(tok.t); continue; }
        const w = h('span', { class: 'w' + (known.has(Txt.norm(tok.t)) ? ' known' : '') }, tok.t);
        w.addEventListener('click', () => {
          reader.querySelectorAll('.w.sel').forEach(x => x.classList.remove('sel'));
          w.classList.add('sel');
          wordSheet(tok.t, s, () => { w.classList.remove('sel'); w.classList.add('known'); });
        });
        span.append(w);
      }
      reader.append(span, ' ');
    });

    const rateSel = h('select', { 'aria-label': 'Tempo', style: 'width:auto' },
      [['0.6', '0.6×'], ['0.75', '0.75×'], ['0.9', '0.9×'], ['1', '1×'], ['1.1', '1.1×']].map(([v, l]) => h('option', { value: v, selected: Number(v) === S().ttsRate }, l)));
    const shadow = h('input', { type: 'checkbox', id: 'shadowChk' });
    const playBtn = h('button', { class: 'btn teal sm', onclick: () => reading ? stopReading() || setPlay(false) : readAloud() }, icon('play'), 'Czytaj');
    function setPlay(on) { playBtn.replaceChildren(icon(on ? 'stop' : 'play'), on ? 'Stop' : 'Czytaj'); if (!on) reader.querySelectorAll('.s.playing').forEach(x => x.classList.remove('playing')); }
    async function readAloud(from) {
      stopReading();
      const me = reading = { stop: false }; setPlay(true);
      for (let i = from || 0; i < sents.length; i++) {
        if (me.stop) break;
        reader.querySelectorAll('.s.playing').forEach(x => x.classList.remove('playing'));
        const el = reader.querySelector('.s[data-i="' + i + '"]'); el.classList.add('playing');
        el.scrollIntoView({ block: 'center', behavior: 'smooth' });
        const t0 = Date.now();
        await Speech.speak(sents[i], lang(), { rate: Number(rateSel.value) });
        if (me.stop) break;
        if (shadow.checked) await new Promise(r => setTimeout(r, Math.max(1500, (Date.now() - t0) * 1.2)));
      }
      if (reading === me) { reading = null; setPlay(false); }
    }
    reader.addEventListener('dblclick', e => { const s = e.target.closest('.s'); if (s) readAloud(Number(s.dataset.i)); });

    const unknown = () => {
      const freq = new Map();
      for (const s of sents) for (const tok of Txt.tokens(s)) if (tok.w && tok.t.length > 2 && !Txt.isStop(tok.t, lang())) {
        const k = Txt.norm(tok.t); if (known.has(k)) continue;
        const e = freq.get(k) || { w: tok.t, n: 0, s }; e.n++; freq.set(k, e);
      }
      return [...freq.values()].sort((a, b) => b.n - a.n);
    };

    $view.append(
      h('div', { class: 'row', style: 'margin-bottom:10px' }, h('button', { class: 'btn ghost sm', onclick: () => go('czytaj') }, icon('back'), 'Teksty'),
        h('div', { class: 'grow' }), h('button', { class: 'btn ghost sm', onclick: () => editText(t) }, 'Edytuj')),
      h('p', { class: 'small muted' }, 'Dotknij słowa, żeby zrobić z niego fiszkę. Podświetlone słowa już masz w taliach.'),
      reader,
      h('div', { class: 'player' }, playBtn, rateSel, h('label', { class: 'row small', for: 'shadowChk' }, shadow, 'Shadowing')),
      h('div', { class: 'section' }, h('h2', null, 'Nowe słowa w tekście'),
        (() => {
          const u = unknown();
          if (!u.length) return h('p', { class: 'muted' }, 'Znasz wszystkie słowa z tego tekstu.');
          const l = h('ul', { class: 'list' });
          for (const e of u.slice(0, 40)) l.append(h('li', { class: 'tap', onclick: () => wordSheet(e.w, e.s, () => render()) },
            h('div', { class: 'grow' }, e.w), h('span', { class: 'badge' }, '×' + e.n)));
          return l;
        })()),
      h('button', { class: 'btn sm', style: 'margin-top:16px;color:var(--again)', onclick: () => { if (confirmBox('Usunąć ten tekst? Fiszki zostaną.')) { delete db().texts[id]; Store.save(); go('czytaj'); } } }, 'Usuń tekst'));
  }
  function textDeck() {
    let d = Object.values(db().decks).find(x => x.lang === lang() && x.source === 'reader');
    if (!d) d = Store.createDeck('Słówka z tekstów', lang(), 'reader');
    return d;
  }
  function wordSheet(word, sentence, onAdded) {
    const L = lang(); const b = base(L);
    const front = h('input', { type: 'text', value: word, lang: L, 'aria-label': 'Słowo' });
    const back = h('input', { type: 'text', placeholder: 'Znaczenie po polsku', 'aria-label': 'Znaczenie' });
    const decks = Object.values(db().decks).filter(d => d.lang === L);
    const deckSel = h('select', { 'aria-label': 'Talia' },
      h('option', { value: '__reader' }, 'Słówka z tekstów'),
      decks.filter(d => d.source !== 'reader').map(d => h('option', { value: d.id }, d.name)));
    const wik = 'https://pl.wiktionary.org/wiki/' + encodeURIComponent(word.toLowerCase());
    const gt = 'https://translate.google.com/?sl=' + encodeURIComponent(b) + '&tl=pl&op=translate&text=' + encodeURIComponent(word);
    openSheet('Nowa fiszka z tekstu', h('div', { class: 'stack' },
      h('div', { class: 'row' }, front, h('button', { class: 'btn', 'aria-label': 'Wymów', onclick: () => Speech.speak(front.value, L) }, icon('speaker'))),
      h('div', { class: 'example small' }, sentence),
      back,
      h('div', { class: 'row small' }, 'Sprawdź znaczenie:',
        h('a', { href: wik, target: '_blank', rel: 'noopener' }, 'Wikisłownik ↗'),
        h('a', { href: gt, target: '_blank', rel: 'noopener' }, 'Tłumacz Google ↗')),
      h('label', { class: 'field' }, h('span', null, 'Talia'), deckSel),
      h('div', { class: 'btn-row' },
        h('button', { class: 'btn', onclick: () => { closeSheet(); } }, 'Anuluj'),
        h('button', { class: 'btn primary', onclick: () => {
          if (!front.value.trim()) return;
          const deckId = deckSel.value === '__reader' ? textDeck().id : deckSel.value;
          Store.addCard(deckId, { front: front.value, back: back.value, example: sentence });
          closeSheet(); toast(back.value.trim() ? 'Dodano fiszkę' : 'Dodano – uzupełnij znaczenie w Taliach'); onAdded && onAdded();
        } }, 'Dodaj'))));
    setTimeout(() => back.focus(), 60);
  }

  /* ---------- grammar ---------- */
  function topics() { return CONTENT.grammar[base(lang())] || []; }
  function viewGrammar() {
    $title.textContent = 'Gramatyka';
    const ts = topics();
    if (!ts.length) {
      $view.append(h('div', { class: 'empty' }, h('div', { class: 'big' }, '✍️'),
        h('p', null, 'Dla języka „' + langName(lang()) + '” nie ma jeszcze wbudowanych lekcji gramatyki.'),
        h('p', { class: 'small' }, 'Wbudowane: angielski, niemiecki, hiszpański, francuski, włoski. Zdania z wzorcami gramatycznymi możesz dodawać jako fiszki z przykładem – ćwiczenie „Uzupełnij zdanie” zrobi z nich luki.')));
      return;
    }
    const list = h('ul', { class: 'list' });
    for (const t of ts) {
      const g = db().grammar[t.id];
      list.append(h('li', { class: 'tap', onclick: () => go('temat/' + t.id) },
        h('div', { class: 'grow' }, h('div', null, t.title), h('div', { class: 'small muted' }, t.level + ' · ' + t.ex.length + ' ćwiczeń')),
        g ? h('span', { class: 'badge ' + (g.best === t.ex.length ? 'new' : '') }, g.best + '/' + t.ex.length) : null,
        h('span', { class: 'chev' }, icon('chev'))));
    }
    $view.append(list);
  }
  function viewTopic(id) {
    const t = topics().find(x => x.id === id);
    if (!t) return go('gramatyka');
    $title.textContent = 'Gramatyka';
    const inputs = [];
    const exList = h('div', { class: 'stack' });
    t.ex.forEach((e, i) => {
      const [before, after] = e.q.split('___');
      const inp = h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false', lang: lang(), 'aria-label': 'Luka ' + (i + 1) });
      const fb = h('div', { class: 'small' });
      inputs.push({ inp, fb, e });
      exList.append(h('div', { class: 'card' },
        h('div', { class: 'gap-q' }, (i + 1) + '. ', before, inp, after || ''),
        e.hint ? h('div', { class: 'small muted' }, '(' + e.hint + ')') : null, fb));
    });
    const checkAll = () => {
      let ok = 0;
      for (const { inp, fb, e } of inputs) {
        const res = e.a.map(a => Txt.check(inp.value, a)).find(r => r.ok);
        const exact = e.a.some(a => Txt.norm(a) === Txt.norm(inp.value));
        if (res && exact) { ok++; fb.textContent = '✓ Dobrze'; fb.style.color = 'var(--good)'; }
        else if (res) { ok++; fb.textContent = '≈ Prawie: ' + e.a[0]; fb.style.color = 'var(--hard)'; }
        else { fb.textContent = '✗ Poprawnie: ' + e.a[0]; fb.style.color = 'var(--again)'; }
      }
      const prev = db().grammar[t.id];
      db().grammar[t.id] = { best: Math.max(ok, prev ? prev.best : 0), last: ok, at: Date.now() };
      const day = Store.today(); day.reviews += inputs.length; day.correct += ok; Store.save();
      result.textContent = 'Wynik: ' + ok + ' / ' + inputs.length;
    };
    const result = h('p', { class: 'center', style: 'font-weight:700' });
    $view.append(
      h('div', { class: 'row', style: 'margin-bottom:10px' }, h('button', { class: 'btn ghost sm', onclick: () => go('gramatyka') }, icon('back'), 'Tematy')),
      h('div', { class: 'card' }, h('h2', null, t.title), h('div', { class: 'small muted', style: 'margin-bottom:8px' }, t.level),
        h('div', { class: 'expl', html: t.expl })),
      h('div', { class: 'section' }, h('h2', null, 'Ćwiczenia'), exList),
      result,
      h('div', { class: 'btn-row sticky-actions' },
        h('button', { class: 'btn', onclick: () => { inputs.forEach(x => { x.inp.value = ''; x.fb.textContent = ''; }); result.textContent = ''; } }, 'Od nowa'),
        h('button', { class: 'btn primary', style: 'flex:2', onclick: checkAll }, 'Sprawdź')));
  }

  /* ---------- stats ---------- */
  function viewStats() {
    $title.textContent = 'Postępy';
    const days = db().days;
    const now = new Date();
    let total = 0, correct = 0, ms = 0, r30 = 0, c30 = 0;
    for (const [k, v] of Object.entries(days)) {
      total += v.reviews; correct += v.correct; ms += v.ms;
      if ((now - new Date(k)) / SRS.DAY <= 30) { r30 += v.reviews; c30 += v.correct; }
    }
    const goal = Math.max(1, S().dailyGoal);
    // heatmap: 18 weeks ending this week
    const heat = h('div', { class: 'heat', role: 'img', 'aria-label': 'Aktywność w ostatnich tygodniach' });
    const start = new Date(now); start.setHours(0, 0, 0, 0);
    const dow = (start.getDay() + 6) % 7; // pon=0
    start.setDate(start.getDate() - dow - 17 * 7);
    for (let i = 0; i < 18 * 7; i++) {
      const d = new Date(start); d.setDate(start.getDate() + i);
      const v = days[Store.dayKey(d.getTime())];
      const n = v ? v.reviews : 0;
      const lvl = n === 0 ? 0 : n < goal * 0.5 ? 1 : n < goal ? 2 : n < goal * 2 ? 3 : 4;
      heat.append(h('i', { class: (d > now ? 'future ' : '') + 'l' + lvl, title: d.toLocaleDateString('pl-PL') + ': ' + n }));
    }
    // forecast 7 days
    const cards = Store.langCards(lang()).filter(Store.usable);
    const fc = Array(7).fill(0);
    const sod = SRS.startOfDay(Date.now());
    for (const c of cards) if (c.srs.state !== 'new') {
      const k = Math.max(0, Math.floor((c.srs.due - sod) / SRS.DAY));
      if (k < 7) fc[k]++;
    }
    const maxF = Math.max(1, ...fc);
    const dn = ['nd', 'pn', 'wt', 'śr', 'cz', 'pt', 'sb'];
    const bars = h('div', { class: 'bars' }, fc.map((n, i) => {
      const d = new Date(sod + i * SRS.DAY + 3600000);
      return h('div', { class: 'b' }, h('em', null, n), h('i', { style: 'height:' + Math.round(100 * n / maxF) + '%' }), h('span', null, i === 0 ? 'dziś' : dn[d.getDay()]));
    }));
    // state distribution
    let nNew = 0, nLearn = 0, nYoung = 0, nMature = 0;
    for (const c of cards) {
      if (c.srs.state === 'new') nNew++;
      else if (c.srs.state !== 'review') nLearn++;
      else if (c.srs.s < 21) nYoung++; else nMature++;
    }
    const tot = Math.max(1, cards.length);
    const seg = (n, col) => h('i', { style: 'width:' + (100 * n / tot) + '%;background:' + col });
    $view.append(
      h('div', { class: 'kpis', style: 'margin-top:0' },
        h('div', { class: 'kpi' }, h('b', null, Store.streak()), h('span', null, 'dni z rzędu')),
        h('div', { class: 'kpi' }, h('b', null, r30 ? Math.round(100 * c30 / r30) + '%' : '—'), h('span', null, 'trafność 30 dni')),
        h('div', { class: 'kpi' }, h('b', null, Math.round(ms / 60000)), h('span', null, 'minut łącznie'))),
      h('div', { class: 'card section' }, h('h2', null, 'Aktywność'), h('p', { class: 'small muted' }, 'Ostatnie 18 tygodni · ciemniej = więcej ćwiczeń względem celu'), heat,
        h('p', { class: 'small muted' }, 'Łącznie ćwiczeń: ' + total + ' · poprawnie: ' + (total ? Math.round(100 * correct / total) : 0) + '%')),
      h('div', { class: 'card' }, h('h2', null, 'Powtórki w najbliższym tygodniu'), h('p', { class: 'small muted' }, langName(lang())), bars),
      h('div', { class: 'card' }, h('h2', null, 'Twoje fiszki'), h('p', { class: 'small muted' }, cards.length + ' fiszek · ' + langName(lang())),
        h('div', { class: 'stack-bar' }, seg(nNew, 'var(--heat-0)'), seg(nLearn, 'var(--hard)'), seg(nYoung, 'var(--heat-2)'), seg(nMature, 'var(--heat-4)')),
        h('div', { class: 'legend' },
          h('span', null, h('i', { style: 'background:var(--heat-0)' }), 'nowe ' + nNew),
          h('span', null, h('i', { style: 'background:var(--hard)' }), 'w nauce ' + nLearn),
          h('span', null, h('i', { style: 'background:var(--heat-2)' }), 'młode ' + nYoung),
          h('span', null, h('i', { style: 'background:var(--heat-4)' }), 'opanowane ' + nMature))),
      db().langs.length > 1 ? h('div', { class: 'section' }, h('h2', null, 'Wszystkie języki'),
        h('ul', { class: 'list' }, db().langs.map(l => { const c = Store.counts(Store.langCards(l)); return h('li', null, h('div', { class: 'grow' }, langName(l)), h('span', { class: 'small muted' }, c.total + ' fiszek · ' + c.known + ' opanowanych')); }))) : null);
  }

  /* ---------- settings ---------- */
  function viewSettings() {
    $title.textContent = 'Ustawienia';
    document.body.classList.remove('in-session');
    const s = S();
    const num = (key, min, max, label) => {
      const i = h('input', { type: 'number', min, max, value: s[key], inputmode: 'numeric', style: 'width:90px' });
      i.addEventListener('change', () => { const v = Math.max(min, Math.min(max, parseInt(i.value, 10) || s[key])); s[key] = v; i.value = v; Store.save(); });
      return h('li', null, h('div', { class: 'grow' }, label), i);
    };
    const toggle = (obj, key, label, sub) => {
      const c = h('input', { type: 'checkbox', checked: !!obj[key] });
      c.addEventListener('change', () => { obj[key] = c.checked; Store.save(); });
      return h('li', null, h('label', { class: 'switch grow' }, h('div', null, h('div', null, label), sub ? h('div', { class: 'small muted' }, sub) : null), c));
    };
    // languages
    const langList = h('ul', { class: 'list' });
    for (const l of db().langs) langList.append(h('li', null,
      h('label', { class: 'row grow' }, h('input', { type: 'radio', name: 'al', checked: l === s.activeLang, onchange: () => { s.activeLang = l; Store.save(); updatePill(); } }), langName(l) + ' · ' + l),
      h('button', { class: 'btn ghost sm', 'aria-label': 'Usuń ' + langName(l), onclick: () => {
        if (confirmBox('Usunąć język „' + langName(l) + '” razem z jego taliami, fiszkami i tekstami? Tego nie da się cofnąć.')) { Store.removeLang(l); render(); }
      } }, icon('x'))));
    const addSel = langSelect(db().langs);
    // voices
    const L = s.activeLang;
    const vs = L ? Speech.voicesFor(L) : [];
    const voiceSel = h('select', { 'aria-label': 'Głos' }, h('option', { value: '' }, 'Automatycznie'),
      vs.map(v => h('option', { value: v.voiceURI, selected: s.voices[L] === v.voiceURI }, v.name + ' (' + v.lang + ')')));
    voiceSel.addEventListener('change', () => { if (voiceSel.value) s.voices[L] = voiceSel.value; else delete s.voices[L]; Store.save(); });
    const rateIn = h('input', { type: 'range', min: '0.5', max: '1.2', step: '0.05', value: s.ttsRate, style: 'width:100%' });
    rateIn.addEventListener('change', () => { s.ttsRate = Number(rateIn.value); Store.save(); });
    const retSel = h('select', { style: 'width:auto' }, [[0.85, '85% – mniej powtórek'], [0.9, '90% – zalecane'], [0.95, '95% – więcej powtórek']].map(([v, l]) => h('option', { value: v, selected: s.retention === v }, l)));
    retSel.addEventListener('change', () => { s.retention = Number(retSel.value); Store.save(); });
    const themeSeg = h('div', { class: 'seg' }, [['auto', 'Systemowy'], ['light', 'Jasny'], ['dark', 'Ciemny']].map(([v, l]) =>
      h('button', { class: s.theme === v ? 'on' : '', onclick: () => { s.theme = v; Store.save(); applyTheme(); render(); } }, l)));
    const fileIn = h('input', { type: 'file', accept: '.json,application/json', class: 'hidden' });
    fileIn.addEventListener('change', async () => {
      const f = fileIn.files[0]; if (!f) return;
      try {
        const txt = await f.text();
        if (!confirmBox('Zastąpić wszystkie obecne dane danymi z pliku „' + f.name + '”?')) return;
        Store.importJSON(txt); applyTheme(); toast('Przywrócono kopię'); go('dzis'); render();
      } catch (e) { toast('Nie udało się wczytać: ' + e.message); }
    });
    const persistInfo = h('span', { class: 'small muted' });
    if (navigator.storage && navigator.storage.persisted) navigator.storage.persisted().then(p => { persistInfo.textContent = p ? 'Dane chronione przed automatycznym usuwaniem.' : 'Przeglądarka może usunąć dane przy braku miejsca – rób kopię.'; });

    $view.append(
      h('div', { class: 'section', style: 'margin-top:0' }, h('h2', null, 'Języki'), langList,
        h('div', { class: 'row', style: 'margin-top:8px' }, h('div', { class: 'grow' }, addSel),
          h('button', { class: 'btn teal', onclick: () => { Store.addLang(addSel.value); s.activeLang = addSel.value; Store.save(); toast('Dodano: ' + langName(addSel.value)); render(); } }, 'Dodaj'))),
      h('div', { class: 'section' }, h('h2', null, 'Nauka'),
        h('ul', { class: 'list' }, num('dailyNew', 0, 100, 'Nowe słowa dziennie'), num('dailyGoal', 5, 500, 'Cel dzienny (ćwiczeń)'),
          h('li', null, h('div', { class: 'grow' }, 'Docelowe zapamiętanie'), retSel),
          toggle(s.modes, 'type', 'Ćwiczenia z pisaniem', 'Pisanie słów, luki w zdaniach, dyktando'),
          toggle(s.modes, 'listen', 'Ćwiczenia ze słuchaniem', 'Dyktando ze słuchu'),
          toggle(s.modes, 'speak', 'Ćwiczenia z mówieniem', 'Powtarzanie na głos, rozpoznawanie mowy'),
          toggle(s, 'autoSpeak', 'Czytaj słowa automatycznie'))),
      h('div', { class: 'section' }, h('h2', null, 'Głos lektora' + (L ? ' · ' + langName(L) : '')),
        h('div', { class: 'card stack' },
          vs.length ? voiceSel : h('p', { class: 'small muted' }, 'Brak głosu dla tego języka na tym urządzeniu. Na iPhonie: Ustawienia → Dostępność → Treść mówiona → Głosy.'),
          h('label', { class: 'field' }, h('span', null, 'Tempo mowy'), rateIn),
          h('button', { class: 'btn', onclick: () => Speech.speak(sampleSentence(), L, { rate: Number(rateIn.value) }) }, icon('speaker'), 'Test głosu'),
          h('p', { class: 'small muted' }, 'Lepsze głosy („Rozszerzony”, „Premium”) pobierzesz w iPhonie: Ustawienia → Dostępność → Treść mówiona → Głosy.'),
          h('p', { class: 'small muted' }, Speech.recAvailable() ? 'Rozpoznawanie mowy: dostępne.' : 'Rozpoznawanie mowy w aplikacji: niedostępne tutaj – w ćwiczeniach mówienia użyj mikrofonu na klawiaturze.'))),
      h('div', { class: 'section' }, h('h2', null, 'Wygląd'), themeSeg),
      h('div', { class: 'section' }, h('h2', null, 'Dane'),
        h('div', { class: 'card stack' },
          h('p', { class: 'small muted' }, 'Wszystko jest zapisane tylko na tym urządzeniu. Kopia zapasowa pozwala przenieść postęp na inny telefon lub komputer.'),
          persistInfo,
          h('div', { class: 'btn-row' },
            h('button', { class: 'btn', onclick: exportData }, 'Zapisz kopię'),
            h('button', { class: 'btn', onclick: () => fileIn.click() }, 'Wczytaj kopię')), fileIn,
          h('button', { class: 'btn sm', style: 'color:var(--again)', onclick: () => { if (confirmBox('Usunąć WSZYSTKIE dane: języki, fiszki, teksty i statystyki? Tego nie da się cofnąć.')) { Store.resetAll(); applyTheme(); go('dzis'); render(); } } }, 'Usuń wszystkie dane'))),
      h('div', { class: 'section' }, h('h2', null, 'Instalacja na iPhonie'),
        h('div', { class: 'card small' }, h('ol', { style: 'padding-left:18px;margin:0' },
          h('li', null, 'Otwórz adres apki w Safari.'), h('li', null, 'Stuknij Udostępnij (kwadrat ze strzałką).'),
          h('li', null, 'Wybierz „Do ekranu początkowego” → Dodaj.'), h('li', null, 'Uruchamiaj z ikony – działa też offline.')))),
      h('p', { class: 'small muted center', style: 'margin-top:20px' }, 'Poliglotka 1.0 · algorytm powtórek FSRS-5'));
  }
  function sampleSentence() {
    const b = base(S().activeLang || 'en');
    return ({ en: 'Hello! Let us practise together.', de: 'Hallo! Lass uns zusammen üben.', es: '¡Hola! Vamos a practicar juntos.', fr: 'Bonjour ! Pratiquons ensemble.', it: 'Ciao! Esercitiamoci insieme.' })[b] || 'Hello!';
  }
  function exportData() {
    const blob = new Blob([Store.exportJSON()], { type: 'application/json' });
    const name = 'poliglotka-kopia-' + Store.dayKey() + '.json';
    const file = new File([blob], name, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file], title: name }).catch(() => {});
      return;
    }
    const a = h('a', { href: URL.createObjectURL(blob), download: name });
    document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  /* ---------- language pill ---------- */
  document.getElementById('langPill').addEventListener('click', () => {
    if (!db().langs.length) return;
    const list = h('ul', { class: 'list' }, db().langs.map(l => h('li', { class: 'tap', onclick: () => { S().activeLang = l; Store.save(); closeSheet(); render(); } },
      h('div', { class: 'grow' }, langName(l)), l === S().activeLang ? h('span', { class: 'badge new' }, 'aktywny') : null)));
    openSheet('Język nauki', h('div', { class: 'stack' }, list,
      h('button', { class: 'btn block', onclick: () => { closeSheet(); go('ustawienia'); } }, '+ Dodaj język')));
  });
  document.getElementById('settingsBtn').addEventListener('click', () => go('ustawienia'));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$sheet.hidden) closeSheet(); });

  /* ---------- boot ---------- */
  applyTheme();
  render();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(e => console.warn('SW', e));
  }
  window.App = { toast, render };
})();
