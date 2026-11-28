/* Poliglotka 2 – ścieżka z historią, krótkie lekcje, mini-gry, powtórki FSRS. */
(function () {
  'use strict';
  const LANG = COURSE.lang;
  const db = () => Store.db;
  const S = () => Store.db.settings;
  const $view = document.getElementById('view');
  const $sheet = document.getElementById('sheet');
  const $toast = document.getElementById('toast');

  for (const proto of [Element.prototype, DocumentFragment.prototype]) {
    const orig = proto.append;
    proto.append = function (...k) { return orig.apply(this, k.flat().filter(x => x != null && x !== false)); };
  }
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v; // only built-in course content
      else if (k === 'style') el.setAttribute('style', v);
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'value') el.value = v;
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, v);
    }
    el.append(...kids);
    return el;
  }
  const ICONS = {
    speaker: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
    turtle: '<path d="M4 15c0-4 3.6-7 8-7s8 3 8 7z"/><path d="M6 15v3M18 15v3M20 13l2-1"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>', back: '<path d="M15 5l-7 7 7 7"/>', chev: '<path d="M9 5l7 7-7 7"/>',
    play: '<path d="M7 5v14l12-7z"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>'
  };
  function icon(name, size) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'stroke'); s.setAttribute('aria-hidden', 'true');
    s.setAttribute('width', size || 22); s.setAttribute('height', size || 22); s.innerHTML = ICONS[name] || '';
    return s;
  }
  function toast(msg) { $toast.textContent = msg; $toast.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => $toast.classList.remove('show'), 2600); }
  function openSheet(title, body) {
    $sheet.replaceChildren(h('div', { class: 'panel', role: 'dialog', 'aria-label': title }, h('div', { class: 'grab' }), title ? h('h2', null, title) : null, body));
    $sheet.hidden = false; $sheet.onclick = e => { if (e.target === $sheet) closeSheet(); };
  }
  function closeSheet() { $sheet.hidden = true; $sheet.replaceChildren(); }
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const plDays = n => n === 1 ? 'dzień' : 'dni';
  const say = (text, opts) => S().listen || (opts && opts.force) ? Speech.speak(text, LANG, opts) : Promise.resolve(false);

  /* ---------- sounds (Web Audio, no files) ---------- */
  let actx = null;
  function tone(freqs, dur, type, vol) {
    if (!S().sounds) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      let t = actx.currentTime;
      for (const f of freqs) {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = type || 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.18, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur + 0.02); t += dur * 0.75;
      }
    } catch (e) {}
  }
  const sfx = { ok: () => tone([660, 990], 0.13, 'sine'), bad: () => tone([220, 165], 0.16, 'triangle', 0.14), tap: () => tone([520], 0.05, 'sine', 0.06), done: () => tone([523, 659, 784, 1047], 0.16, 'sine'), pair: () => tone([880], 0.08, 'sine', 0.1) };
  function confetti() {
    const box = h('div', { class: 'confetti', 'aria-hidden': 'true' });
    const cols = ['#e0703f', '#2f8f6f', '#3f7fd1', '#d4882b', '#b8487a', '#6b5bd2'];
    for (let i = 0; i < 70; i++) box.append(h('i', { style: `left:${Math.random() * 100}%;background:${pick(cols)};animation-delay:${Math.random() * 0.6}s;animation-duration:${1.6 + Math.random() * 1.4}s;transform:rotate(${Math.random() * 360}deg)` }));
    document.body.append(box); setTimeout(() => box.remove(), 3500);
  }

  /* ---------- course data ---------- */
  const parseW = s => { const [en, pl, emoji] = s.split('|'); return { en, pl, emoji: emoji || '' }; };
  const parseS = s => { const [en, pl] = s.split('|'); return { en, pl }; };
  const parseL = s => { const [who, en, pl] = s.split('|'); return { who, en, pl }; };
  const LESSONS = [];
  COURSE.units.forEach((u, ui) => u.lessons.forEach((l, li) => {
    l.unit = u; l.ui = ui; l.li = li; l.idx = LESSONS.length;
    l.W = l.words.map(parseW); l.S = l.sents.map(parseS); l.D = (l.scene || []).map(parseL);
    LESSONS.push(l);
  }));
  const byId = id => LESSONS.find(l => l.id === id);
  const isDone = l => !!(db().lessons[l.id] && db().lessons[l.id].done);
  const nextLesson = () => LESSONS.find(l => !isDone(l)) || null;
  const unlocked = l => l.idx === 0 || isDone(l) || isDone(LESSONS[l.idx - 1]);
  const wordsUpTo = idx => LESSONS.slice(0, idx + 1).flatMap(l => l.W);
  const learnedWords = () => LESSONS.filter(isDone).flatMap(l => l.W.map(w => Object.assign({ lesson: l }, w)));
  const learnedSents = () => LESSONS.filter(isDone).flatMap(l => l.S.map(s => Object.assign({ lesson: l }, s)));
  const wid = (l, i) => l.id + 'w' + i, sid = (l, i) => l.id + 's' + i;
  const cast = who => { const c = COURSE.cast[who] || [who[0], '#E6E1D6', '#4F4A3E']; return h('span', { class: 'avatar', style: `background:${c[1]};color:${c[2]}` }, c[0]); };
  const isHero = who => who === COURSE.hero;
  const leonSays = (mood, text, size) => h('div', { class: 'leon-says' }, Leon.el(mood, size || 56), h('div', { class: 'leon-bubble' }, text));
  const voiceFor = (who, scene) => { const order = [...new Set(scene.map(x => x.who))]; return order.indexOf(who) + 1; };

  /* ---------- router ---------- */
  const routes = { nauka: viewHome, lekcja: startLesson, powtorka: startReview, cwicz: viewPractice, pary: startPairs, zdania: startSentenceDrill, scenki: viewScenes, slowka: viewWords, profil: viewProfile, czytaj: viewTexts, tekst: viewReader, sciagawki: viewTips, start: viewOnboarding };
  function go(p) { if (location.hash === '#/' + p) render(); else location.hash = '#/' + p; }
  let player = null, gameTimer = null;
  function render() {
    Speech.stop(); stopReading(); closeSheet(); clearInterval(gameTimer);
    const [name, arg] = (location.hash.replace(/^#\/?/, '') || 'nauka').split('/');
    if (!db().onboarded && name !== 'start') return go('start');
    const full = ['lekcja', 'powtorka', 'pary', 'zdania', 'start'].includes(name);
    document.body.classList.toggle('focus', full);
    document.querySelectorAll('.tabbar a').forEach(a => a.classList.toggle('active', a.dataset.tab === tabOf(name)));
    player = null;
    $view.replaceChildren();
    (routes[name] || viewHome)(arg ? decodeURIComponent(arg) : undefined);
    window.scrollTo(0, 0);
  }
  const tabOf = n => ({ cwicz: 'cwicz', scenki: 'cwicz', czytaj: 'cwicz', tekst: 'cwicz', sciagawki: 'cwicz', slowka: 'slowka', profil: 'profil' })[n] || 'nauka';
  window.addEventListener('hashchange', render);

  /* ---------- onboarding ---------- */
  function viewOnboarding() {
    let step = 0;
    const box = h('div', { class: 'onb' });
    $view.append(box);
    const goals = [[20, '5 min', 'Na rozgrzewkę'], [40, '10 min', 'Zalecane'], [60, '15 min', 'Ambitnie']];
    const draw = () => {
      box.replaceChildren();
      if (step === 0) {
        box.append(Leon.el('toy', 170), h('h1', null, 'Cześć, jestem Leon!'),
          h('div', { class: 'bubble-leon' }, 'Moja pani Sylwia przeprowadza się do Londynu, a ja jadę z nią. Chodź z nami – nauczę Cię angielskiego od zera, krok po kroku: na lotnisku, w kawiarni, w pracy.'),
          h('button', { class: 'btn primary block big', onclick: () => { sfx.tap(); step = 1; draw(); } }, 'Zaczynamy'));
      } else if (step === 1) {
        box.append(Leon.el('tilt', 110), h('h2', null, 'Ile czasu dziennie?'), h('p', { class: 'muted' }, 'Lepiej codziennie po trochu niż raz w tygodniu dużo – jak spacery. Zmienisz to później.'),
          h('div', { class: 'choices' }, goals.map(([xp, t, d]) => h('button', { class: 'choice goal' + (S().goalXp === xp ? ' sel' : ''), onclick: e => { S().goalXp = xp; Store.save(); box.querySelectorAll('.goal').forEach(b => b.classList.remove('sel')); e.currentTarget.classList.add('sel'); sfx.tap(); } },
            h('b', null, t), h('span', { class: 'muted' }, d)))),
          h('button', { class: 'btn primary block big', onclick: () => { step = 2; draw(); } }, 'Dalej'));
      } else {
        box.append(Leon.el('happy', 96), h('h2', null, 'Jak to działa'),
          h('ol', { class: 'how' },
            h('li', null, h('span', null, '🎬'), h('div', null, h('b', null, 'Scenka'), h('br'), 'Opowiadam, co się dzieje, a Ty słuchasz krótkiej rozmowy z życia.')),
            h('li', null, h('span', null, '🧩'), h('div', null, h('b', null, 'Ćwiczenia jak gra'), h('br'), 'Dotykasz, dopasowujesz, układasz zdania. Bez stresu – błędy wracają, aż je opanujesz.')),
            h('li', null, h('span', null, '🔁'), h('div', null, h('b', null, 'Powtórki'), h('br'), 'Apka sama przypomni słówka dokładnie wtedy, gdy zaczynasz je zapominać.')),
            h('li', null, h('span', null, '🔥'), h('div', null, h('b', null, 'Seria dni'), h('br'), 'Jedna lekcja dziennie wystarczy, by seria rosła.'))),
          h('p', { class: 'small muted' }, 'Włącz dźwięk – usłyszysz wymowę każdego słowa.'),
          h('button', { class: 'btn primary block big', onclick: () => { db().onboarded = true; Store.save(); go('lekcja/l1'); } }, 'Pierwsza lekcja (3 min)'));
      }
    };
    draw();
  }

  /* ---------- home / path ---------- */
  const PAW = '<svg viewBox="0 0 24 24" width="16" height="16"><ellipse cx="12" cy="16" rx="5" ry="4.2"/><circle cx="6" cy="10" r="2.1"/><circle cx="10" cy="6.5" r="2.1"/><circle cx="14" cy="6.5" r="2.1"/><circle cx="18" cy="10" r="2.1"/></svg>';
  function greeting() { const hr = new Date().getHours(); return hr < 12 ? 'Dzień dobry!' : hr < 18 ? 'Cześć!' : 'Dobry wieczór!'; }
  function ring(value, max, label) {
    const R = 22, C = 2 * Math.PI * R, pct = Math.min(1, value / max);
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 56 56'); s.setAttribute('class', 'ring'); s.setAttribute('aria-label', label);
    s.innerHTML = `<circle class="bg" cx="28" cy="28" r="${R}"/><circle class="fg" cx="28" cy="28" r="${R}" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct)}"/>`;
    return s;
  }
  function statsBar() {
    const t = Store.today(), st = Store.streak();
    const known = Store.cardList().filter(c => c.kind !== 'sent' && c.srs.state !== 'new').length;
    return h('div', { class: 'statbar' },
      h('div', { class: 'stat' + (t.xp > 0 ? ' lit' : '') }, h('span', { class: 'e' }, '🔥'), h('b', null, st), h('small', null, plDays(st))),
      h('div', { class: 'stat' }, ring(t.xp, S().goalXp, 'Cel dzienny'), h('b', null, t.xp + '/' + S().goalXp), h('small', null, 'XP dziś')),
      h('div', { class: 'stat' }, h('span', { class: 'e' }, '📚'), h('b', null, known), h('small', null, 'słówek')));
  }
  function viewHome() {
    const t = Store.today();
    const due = Store.dueCards().length;
    const nl = nextLesson();
    const goalDone = t.xp >= S().goalXp;
    $view.append(statsBar());

    // Leon: śpi po przerwie, cieszy się po celu, a zwykle zapowiada rozdział
    const daysAway = (() => { const keys = Object.keys(db().days).filter(k => db().days[k].xp > 0).sort(); if (!keys.length) return 0; return Math.floor((SRS.startOfDay(Date.now()) - new Date(keys[keys.length - 1] + 'T00:00').getTime()) / SRS.DAY); })();
    const leonCard = daysAway >= 2 && t.xp === 0
      ? leonSays('sleep', 'Zzz… Leon drzemie przy drzwiach i czeka na Ciebie. Obudź go jedną krótką lekcją!', 72)
      : goalDone ? leonSays('toy', pick(['Cel na dziś zrobiony! Przyniosłem zabawkę – możemy bawić się dalej.', 'Hau! Dzisiejszy cel zaliczony. Należy Ci się smaczek!']), 72)
        : nl ? leonSays('happy', nl.unit.story, 72) : leonSays('toy', 'Przeszliśmy razem cały Londyn! Wracaj do powtórek i gier.', 72);
    $view.append(h('div', { class: 'leon-card' }, leonCard));

    const plan = h('div', { class: 'card today' });
    plan.append(h('div', { class: 'row' }, h('h2', { class: 'grow' }, greeting()), goalDone ? h('span', { class: 'badge ok' }, '🎯 Cel osiągnięty') : null),
      h('div', { class: 'xpbar', role: 'progressbar', 'aria-valuenow': t.xp, 'aria-valuemax': S().goalXp }, h('i', { style: 'width:' + Math.min(100, 100 * t.xp / S().goalXp) + '%' })));
    const lessonBtn = nl ? h('button', { class: 'cta', style: '--c:' + nl.unit.color, onclick: () => go('lekcja/' + nl.id) },
      h('span', { class: 'cta-emoji' }, nl.emoji),
      h('span', { class: 'grow' }, h('small', null, (isDone(LESSONS[0]) ? 'Następna lekcja' : 'Pierwsza lekcja') + ' · ' + nl.unit.title), h('b', null, nl.title)),
      h('span', { class: 'cta-go' }, 'START')) : h('p', null, '🎓 Ukończono cały kurs! Ćwicz w powtórkach i grach.');
    if (due >= 3) {
      plan.append(h('p', { class: 'muted small' }, 'Najpierw krótka powtórka, potem nowa lekcja:'),
        h('button', { class: 'cta', style: '--c:#2f8f6f', onclick: () => go('powtorka') },
          h('span', { class: 'cta-emoji' }, '🔁'), h('span', { class: 'grow' }, h('small', null, 'Powtórka · ok. ' + Math.max(1, Math.round(Math.min(due, 12) / 5)) + ' min'), h('b', null, Math.min(due, 12) + ' do odświeżenia')), h('span', { class: 'cta-go' }, 'START')),
        lessonBtn);
    } else plan.append(lessonBtn);
    $view.append(plan);

    // path
    const path = h('div', { class: 'path' });
    COURSE.units.forEach((u, ui) => {
      const ls = LESSONS.filter(l => l.ui === ui);
      const done = ls.filter(isDone).length;
      const open = unlocked(ls[0]);
      path.append(h('div', { class: 'unit' + (open ? '' : ' locked'), style: '--c:' + u.color },
        h('div', { class: 'unit-head' }, h('span', { class: 'unit-emoji' }, u.emoji),
          h('div', { class: 'grow' }, h('small', null, 'Rozdział ' + (ui + 1) + ' · ' + done + '/' + ls.length), h('h3', null, u.title))),
        null));
      const nodes = h('div', { class: 'nodes' });
      ls.forEach((l, i) => {
        const st = isDone(l) ? 'done' : unlocked(l) ? 'current' : 'locked';
        const off = [0, 1, 0, -1][i % 4];
        const node = h('button', { class: 'node ' + st, style: '--c:' + u.color + ';--off:' + off, 'aria-label': l.title + (st === 'done' ? ' (ukończona)' : st === 'locked' ? ' (zablokowana)' : ''), onclick: () => tapNode(l, st) },
          st === 'locked' ? icon('lock', 26) : st === 'done' ? h('span', null, l.emoji) : h('span', null, l.emoji),
          st === 'done' && db().lessons[l.id].best === 100 ? h('i', { class: 'crown' }, '👑') : null);
        if (i > 0) nodes.append(h('div', { class: 'paws', style: '--off:' + ([0, 1, 0, -1][(i - 1) % 4] + off) / 2, 'aria-hidden': 'true', html: PAW + PAW }));
        nodes.append(h('div', { class: 'node-wrap', style: '--off:' + off }, st === 'current' ? h('div', { class: 'start-tag' }, 'START') : null, node,
          st === 'current' ? h('span', { class: 'node-leon' + (off > 0 ? ' left' : '') }, Leon.el('happy', 58)) : null,
          h('div', { class: 'node-label' }, l.title)));
      });
      path.append(nodes);
    });
    $view.append(path);
    const cur = $view.querySelector('.node.current');
    if (cur && isDone(LESSONS[0])) setTimeout(() => cur.scrollIntoView({ block: 'center', behavior: 'smooth' }), 120);
  }
  function tapNode(l, st) {
    sfx.tap();
    if (st === 'locked') return toast('Najpierw ukończ poprzednią lekcję 🙂');
    if (st === 'current') return go('lekcja/' + l.id);
    openSheet(l.emoji + ' ' + l.title, h('div', { class: 'stack' },
      h('p', { class: 'muted' }, l.W.map(w => w.en).join(' · ')),
      h('button', { class: 'btn primary block', onclick: () => go('lekcja/' + l.id) }, 'Powtórz lekcję'),
      h('button', { class: 'btn block', onclick: () => { closeSheet(); playScene(l); } }, '🎧 Posłuchaj scenki')));
  }

  /* ---------- exercise player ---------- */
  function newPlayer(kind, items, onDone) {
    player = { kind, items, i: 0, total: items.length, firstTry: 0, answered: 0, graded: 0, wrong: new Set(), combo: 0, maxCombo: 0, start: Date.now(), onDone, noSpeak: !S().speak, noListen: !S().listen };
    nextStep();
  }
  function shell(title, body, foot) {
    const p = player;
    const pct = Math.min(100, Math.round(100 * p.i / Math.max(p.items.length, 1)));
    $view.replaceChildren(
      h('div', { class: 'ptop' },
        h('button', { class: 'icon-btn', 'aria-label': 'Zakończ', onclick: quitPlayer }, icon('x')),
        h('div', { class: 'progress' }, h('i', { style: 'width:' + pct + '%' }), h('span', { class: 'ptoy', style: 'left:' + pct + '%', html: Leon.TOY })),
        p.combo >= 3 ? h('span', { class: 'combo' }, '🔥' + p.combo) : null),
      h('div', { class: 'ex' }, title ? h('div', { class: 'ex-title' }, title) : null, body),
      foot);
  }
  function quitPlayer() {
    if (player && player.i > 1 && !confirm('Przerwać? Postęp tej lekcji przepadnie.')) return;
    Speech.stop(); player = null; go('nauka');
  }
  function nextStep() {
    const p = player; if (!p) return;
    Speech.stop();
    if (p.i >= p.items.length) return p.onDone(p);
    const it = p.items[p.i];
    (EX[it.t] || EX.tip)(it);
    if (it.hint) coach(it.hint);
  }
  function coach(text) {
    const key = 'hint:' + text.slice(0, 20);
    if (db()[key]) return; db()[key] = 1; Store.save();
    const ex = $view.querySelector('.ex');
    if (ex) ex.prepend(h('div', { class: 'coach' }, Leon.el('happy', 48), h('div', null, text)));
  }
  /* footer for graded answers */
  function footer() { return h('div', { class: 'foot' }); }
  function answered(it, ok, correctText, extra) {
    const p = player;
    const first = !it.retry;
    p.answered++; if (first) p.graded++;
    if (ok) { p.combo++; p.maxCombo = Math.max(p.maxCombo, p.combo); if (first) p.firstTry++; sfx.ok(); }
    else { p.combo = 0; sfx.bad(); if (it.key) p.wrong.add(it.key); if (first) p.items.push(Object.assign({}, it, { retry: true })); }
    Store.logAnswer(ok);
    if (p.kind === 'review' && it.cardId) {
      const c = db().cards[it.cardId];
      if (c) { c.srs = SRS.review(c.srs, ok ? 3 : 1, Date.now(), S().retention); Store.save(); }
    }
    const f = $view.querySelector('.foot');
    const praise = pick(['Świetnie!', 'Dokładnie!', 'Brawo!', 'Super!', 'Tak jest!', 'Pięknie!']);
    const comboMsg = ok && p.combo === 3 ? ' 🔥 3 z rzędu!' : '';
    const leonCombo = ok && [5, 10, 15, 20].includes(p.combo);
    f.className = 'foot ' + (ok ? 'ok' : 'bad');
    f.replaceChildren(
      leonCombo ? leonSays('cheer', pick(['Hau! ' + p.combo + ' dobrych odpowiedzi z rzędu!', 'Merdam ogonem – już ' + p.combo + ' z rzędu!', p.combo + ' z rzędu! Przynoszę zabawkę!']), 52) : null,
      h('div', { class: 'fb' }, h('b', null, ok ? praise + comboMsg : 'Poprawnie:'),
        !ok && correctText ? h('div', { class: 'fb-ans' }, correctText) : null,
        extra ? h('div', { class: 'small' }, extra) : null),
      h('button', { class: 'btn big block ' + (ok ? 'go' : 'stop'), onclick: () => { p.i++; nextStep(); } }, 'Dalej'));
    f.querySelector('button').focus();
  }
  const cont = (label, fn) => h('div', { class: 'foot' }, h('button', { class: 'btn primary big block', onclick: fn || (() => { player.i++; nextStep(); }) }, label || 'Dalej'));
  function speakBtn(text, big, speaker) {
    return h('button', { class: 'spk' + (big ? ' big' : ''), 'aria-label': 'Odsłuchaj', onclick: e => { e.stopPropagation(); Speech.speak(text, LANG, { speaker }); } }, icon('speaker', big ? 36 : 22));
  }
  function options(list, onPick) {
    const box = h('div', { class: 'opts' });
    list.forEach(o => box.append(h('button', { class: 'opt', onclick: e => { if (box.dataset.locked) return; box.dataset.locked = 1; onPick(o, e.currentTarget, box); } }, o.label)));
    return box;
  }
  function markOpts(box, chosenEl, ok, correctLabel) {
    chosenEl.classList.add(ok ? 'right' : 'wrong');
    if (!ok) box.querySelectorAll('.opt').forEach(b => { if (b.textContent === correctLabel) b.classList.add('right'); });
  }
  /* Distractors that can't be mistaken for the right answer (no shared meaning like „cześć” for hello/hi). */
  const segs = s => s.split(/[,;/(]/).map(x => Txt.norm(x)).filter(Boolean);
  function distract(pool, correct, n, field) {
    const taken = new Set(segs(correct.pl).concat(segs(correct.en)));
    const out = [];
    for (const w of Txt.shuffle(pool)) {
      const ks = segs(w.pl).concat(segs(w.en));
      if (ks.some(k => taken.has(k))) continue;
      ks.forEach(k => taken.add(k)); out.push(w);
      if (out.length >= n) break;
    }
    return out;
  }

  const EX = {
    scene(it) {
      const lines = it.lines; let shown = 0;
      const box = h('div', { class: 'scene' });
      const showTr = h('input', { type: 'checkbox', checked: true });
      const addLine = () => {
        const L = lines[shown], sp = voiceFor(L.who, lines);
        const me = isHero(L.who);
        box.append(h('div', { class: 'line' + (me ? ' me' : ''), onclick: () => Speech.speak(L.en, LANG, { speaker: sp }) },
          h('div', { class: 'ava' }, cast(L.who), h('small', null, L.who)),
          h('div', { class: 'bubble' }, h('div', { class: 'en' }, L.en), h('div', { class: 'pl' }, L.pl))));
        say(L.en, { speaker: sp });
        shown++;
        btn.textContent = shown < lines.length ? 'Dalej ▸' : 'Zaczynamy ćwiczenia';
        box.lastChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      };
      const btn = h('button', { class: 'btn primary big block', onclick: () => { if (shown < lines.length) addLine(); else { player.i++; nextStep(); } } }, 'Dalej ▸');
      shell('🎬 Scenka · ' + it.title, h('div', null,
        it.leon ? leonSays('happy', it.leon, 52) : null,
        h('label', { class: 'tr-toggle small muted' }, showTr, ' pokaż tłumaczenie'), box), h('div', { class: 'foot' }, btn));
      showTr.addEventListener('change', () => box.classList.toggle('no-tr', !showTr.checked));
      addLine();
    },
    tip(it) {
      shell('💡 Wskazówka', h('div', { class: 'card tip', html: it.html }), cont('Rozumiem'));
    },
    intro(it) {
      const w = it.w;
      shell('✨ Nowe słowo', h('div', { class: 'intro' },
        h('div', { class: 'big-emoji' }, w.emoji), h('div', { class: 'word' }, w.en), speakBtn(w.en, true), h('div', { class: 'meaning' }, w.pl)), cont());
      say(w.en);
    },
    pick(it) {
      const w = it.w, rev = it.dir === 'pl2en';
      const others = distract(it.pool, w, 3, rev ? 'en' : 'pl');
      const opts = Txt.shuffle([w, ...others]).map(o => ({ label: rev ? o.en : o.pl, ok: o === w }));
      const corr = rev ? w.en : w.pl;
      const f = footer();
      shell(rev ? 'Jak to powiedzieć po angielsku?' : 'Co to znaczy?', h('div', null,
        h('div', { class: 'prompt' }, h('span', { class: 'pe' }, w.emoji), rev ? w.pl : w.en, rev ? null : speakBtn(w.en)),
        options(opts, (o, el, box) => { markOpts(box, el, o.ok, corr); if (rev) say(w.en); answered(it, o.ok, corr); })), f);
      if (!rev) say(w.en);
    },
    listen(it) {
      if (player.noListen || !Speech.ttsAvailable()) return EX.pick(Object.assign(it, { t: 'pick', dir: 'en2pl' }));
      const w = it.w;
      const others = distract(it.pool, w, 3, 'en');
      const opts = Txt.shuffle([w, ...others]).map(o => ({ label: o.en, ok: o === w }));
      shell('Co słyszysz?', h('div', null,
        h('div', { class: 'row center-row' }, speakBtn(w.en, true), h('button', { class: 'spk', 'aria-label': 'Wolniej', onclick: () => Speech.speak(w.en, LANG, { rate: 0.55 }) }, icon('turtle'))),
        options(opts, (o, el, box) => { markOpts(box, el, o.ok, w.en); answered(it, o.ok, w.en, w.en + ' = ' + w.pl); }),
        h('button', { class: 'btn ghost sm', onclick: () => { player.noListen = true; toast('Ćwiczenia ze słuchu wyłączone do końca lekcji'); EX.pick(Object.assign(it, { t: 'pick', dir: 'en2pl' })); } }, '🔇 Nie mogę teraz słuchać')), footer());
      setTimeout(() => say(w.en, { force: true }), 250);
    },
    match(it) {
      const ws = it.ws.slice(0, 5);
      const left = Txt.shuffle(ws), right = Txt.shuffle(ws);
      let sel = null, left2 = ws.length, errors = 0;
      const colA = h('div', { class: 'mcol' }), colB = h('div', { class: 'mcol' });
      const mk = (w, side) => h('button', { class: 'mtile', onclick: e => {
        const el = e.currentTarget; if (el.classList.contains('gone')) return;
        if (side === 'en') say(w.en);
        if (!sel || sel.side === side) { if (sel) sel.el.classList.remove('sel'); sel = { w, side, el }; el.classList.add('sel'); sfx.tap(); return; }
        if (sel.w === w) {
          sfx.pair(); [sel.el, el].forEach(x => { x.classList.remove('sel'); x.classList.add('ok'); setTimeout(() => x.classList.add('gone'), 250); });
          sel = null; left2--;
          if (!left2) { player.combo++; Store.logAnswer(errors < 2); if (!it.retry) { player.graded++; if (errors < 2) player.firstTry++; } player.answered++; setTimeout(() => { $view.querySelector('.foot').replaceWith(cont('Dalej')); }, 300); }
        } else {
          errors++; sfx.bad(); const a = sel.el; [a, el].forEach(x => { x.classList.add('err'); setTimeout(() => x.classList.remove('err', 'sel'), 450); }); sel = null; player.combo = 0;
        }
      } }, side === 'en' ? w.en : w.pl);
      left.forEach(w => colA.append(mk(w, 'en'))); right.forEach(w => colB.append(mk(w, 'pl')));
      shell('Połącz pary', h('div', { class: 'match' }, colA, colB), h('div', { class: 'foot' }, h('p', { class: 'muted small center' }, 'Dotknij słowa po angielsku, potem jego znaczenia.')));
    },
    build(it) {
      const s = it.s, listen = it.listen && !player.noListen && Speech.ttsAvailable();
      const toks = Txt.tokens(s.en).filter(x => x.w).map(x => x.t);
      const extra = Txt.shuffle(it.pool.flatMap(w => w.en.split(/\s+/)).map(x => x.replace(/[^\p{L}'’]/gu, '')).filter(x => x && !toks.some(t => t.toLowerCase() === x.toLowerCase())));
      const tiles = Txt.shuffle(toks.concat([...new Set(extra)].slice(0, Math.min(3, Math.max(2, 7 - toks.length)))));
      const ans = h('div', { class: 'answer-line' }), bank = h('div', { class: 'bank' });
      const chk = h('button', { class: 'btn primary big block', disabled: true, onclick: check });
      chk.textContent = 'Sprawdź';
      const update = () => { chk.disabled = !ans.children.length; };
      tiles.forEach(t => {
        const b = h('button', { class: 'tile', onclick: () => {
          if (b.parentNode === bank) { ans.append(b); sfx.tap(); if (!listen) Speech.speak(t, LANG); } else bank.append(b);
          update();
        } }, t);
        bank.append(b);
      });
      function check() {
        const got = [...ans.children].map(b => b.textContent).join(' ');
        const ok = Txt.norm(got) === Txt.norm(s.en);
        bank.querySelectorAll('button').forEach(b => b.disabled = true); ans.querySelectorAll('button').forEach(b => b.disabled = true);
        say(s.en);
        answered(it, ok, s.en, s.en + ' = ' + s.pl);
      }
      const f = h('div', { class: 'foot' }, chk);
      shell(listen ? 'Ułóż to, co słyszysz' : 'Ułóż zdanie po angielsku', h('div', null,
        listen ? h('div', { class: 'row center-row' }, speakBtn(s.en, true), h('button', { class: 'spk', 'aria-label': 'Wolniej', onclick: () => Speech.speak(s.en, LANG, { rate: 0.55 }) }, icon('turtle')))
          : h('div', { class: 'prompt sm' }, '🇵🇱 ', s.pl),
        ans, bank), f);
      if (listen) setTimeout(() => say(s.en, { force: true }), 250);
    },
    gap(it) {
      const s = it.s;
      const toks = Txt.tokens(s.en);
      const words = toks.filter(x => x.w);
      const lessonWords = new Set(it.pool.flatMap(w => w.en.toLowerCase().split(/\s+/)));
      const target = words.filter(x => lessonWords.has(x.t.toLowerCase()) && x.t.length > 2).sort((a, b) => b.t.length - a.t.length)[0] || words.sort((a, b) => b.t.length - a.t.length)[0];
      const cands = Txt.shuffle([...new Set(it.pool.flatMap(w => w.en.split(/\s+/)).map(x => x.replace(/[^\p{L}'’]/gu, '')).filter(x => x && x.toLowerCase() !== target.t.toLowerCase()))]).slice(0, 2);
      const opts = Txt.shuffle([target.t, ...cands]).map(x => ({ label: x, ok: x === target.t }));
      const sent = h('div', { class: 'prompt sm gapline' }, toks.map(x => x === target ? h('span', { class: 'gap' }, '____') : x.t));
      shell('Uzupełnij lukę', h('div', null, sent, h('p', { class: 'muted center' }, s.pl),
        options(opts, (o, el, box) => { markOpts(box, el, o.ok, target.t); sent.querySelector('.gap').textContent = target.t; sent.querySelector('.gap').classList.add(o.ok ? 'gok' : 'gbad'); say(s.en); answered(it, o.ok, s.en); })), footer());
    },
    type(it) {
      const w = it.w;
      const inp = h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'none', autocorrect: 'off', spellcheck: 'false', lang: 'en', placeholder: 'Napisz po angielsku', 'aria-label': 'Odpowiedź' });
      const chk = h('button', { class: 'btn primary big block', onclick: () => { if (inp.disabled) return; const r = Txt.check(inp.value, w.en); inp.disabled = true; say(w.en); answered(it, r.ok, w.en, r.level === 'typo' ? 'Literówka, ale zaliczone. Poprawnie: ' + w.en : null); } }, 'Sprawdź');
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') chk.click(); });
      shell('Napisz po angielsku', h('div', null, h('div', { class: 'prompt' }, h('span', { class: 'pe' }, w.emoji), w.pl), inp), h('div', { class: 'foot' }, chk));
      setTimeout(() => inp.focus(), 60);
    },
    reply(it) {
      const a = it.a, b = it.b;
      const others = Txt.shuffle(it.others.filter(x => Txt.norm(x.en) !== Txt.norm(b.en))).slice(0, 2);
      const opts = Txt.shuffle([b, ...others]).map(x => ({ label: x.en, ok: x === b }));
      shell('Co odpowie ' + b.who + '?', h('div', null,
        h('div', { class: 'scene' }, h('div', { class: 'line' }, h('div', { class: 'ava' }, cast(a.who), h('small', null, a.who)), h('div', { class: 'bubble' }, h('div', { class: 'en' }, a.en), h('div', { class: 'pl' }, a.pl)))),
        options(opts, (o, el, box) => { markOpts(box, el, o.ok, b.en); say(b.en); answered(it, o.ok, b.en, b.en + ' = ' + b.pl); })), footer());
      say(a.en, { speaker: 1 });
    },
    speak(it) {
      if (player.noSpeak) { player.i++; return nextStep(); }
      const s = it.s;
      const live = h('div', { class: 'live muted center' });
      const f = h('div', { class: 'foot' });
      let handle = null;
      const finish = ok => { if (handle) handle.stop(); answered(it, ok, s.en); };
      const skip = h('button', { class: 'btn ghost sm', style: 'align-self:center', onclick: () => { player.noSpeak = true; toast('Mówienie wyłączone do końca tej sesji'); player.i++; nextStep(); } }, '🤐 Nie mogę teraz mówić');
      const mic = h('button', { class: 'spk mic big', 'aria-label': 'Mów', onclick: () => {
        if (handle) { handle.stop(); return; }
        mic.classList.add('live'); live.textContent = 'Słucham…';
        handle = Speech.listen(LANG, {
          onPartial: t => { live.textContent = t || 'Słucham…'; },
          onEnd: (reason, text) => {
            mic.classList.remove('live'); handle = null;
            if (text) {
              const sc = Txt.spokenScore(text, s.en);
              live.replaceChildren(h('div', { class: 'diff' }, sc.words.map((w, i) => [sc.marks[i] ? h('span', { class: 'okw' }, w) : h('mark', null, w), ' '])));
              if (sc.score >= 0.7) finish(true); else live.append(h('div', { class: 'small' }, 'Prawie! Spróbuj jeszcze raz albo przejdź dalej.'), h('button', { class: 'btn sm', onclick: () => finish(false) }, 'Dalej'));
            } else if (reason === 'not-allowed' || reason === 'service-not-allowed') { live.textContent = 'Brak dostępu do mikrofonu.'; selfCheck(); }
            else live.textContent = 'Nic nie usłyszano – spróbuj jeszcze raz, bliżej telefonu.';
          }
        });
      } }, icon('mic', 36));
      const selfCheck = () => f.replaceChildren(h('p', { class: 'small muted center' }, 'Powiedz zdanie na głos, a potem oceń się uczciwie:'),
        h('div', { class: 'btn-row' }, h('button', { class: 'btn', onclick: () => finish(false) }, 'Jeszcze nie'), h('button', { class: 'btn go', onclick: () => finish(true) }, 'Udało się')));
      shell('🗣️ Powiedz na głos', h('div', null,
        h('div', { class: 'prompt sm' }, s.en, speakBtn(s.en)), h('p', { class: 'muted center' }, s.pl),
        Speech.recAvailable() ? h('div', { class: 'center-row row' }, mic) : null, live, skip), f);
      if (!Speech.recAvailable()) selfCheck();
      else f.append(h('p', { class: 'small muted center' }, 'Posłuchaj, dotknij mikrofonu i powtórz.'),
        h('button', { class: 'btn block', onclick: selfCheck }, 'Oceń bez mikrofonu'));
      say(s.en);
    }
  };

  /* ---------- lesson ---------- */
  function buildLesson(l) {
    const pool = wordsUpTo(l.idx);
    const prevPool = l.idx > 0 ? wordsUpTo(l.idx - 1) : [];
    const items = [];
    const H = { pick: 'Dotknij właściwej odpowiedzi. Po dotknięciu od razu zobaczysz, czy dobrze.', match: 'Łącz w pary: najpierw słowo po angielsku, potem jego znaczenie.', build: 'Dotykaj kafelków w dobrej kolejności. Pomyłkę cofniesz, dotykając kafelka jeszcze raz.', listen: 'Słuchaj uważnie. Żółw 🐢 odtwarza wolniej.', reply: 'Wybierz pasującą odpowiedź w rozmowie.', gap: 'Wybierz słowo, którego brakuje.' };
    if (l.D.length) items.push({ t: 'scene', lines: l.D, title: l.title, leon: l.leon });
    l.W.forEach((w, i) => {
      items.push({ t: 'intro', w, hint: l.idx === 0 && i === 0 ? 'Nowe słówko: posłuchaj i zapamiętaj. Dotknij głośnika, żeby usłyszeć jeszcze raz.' : null });
      if (i >= 1) items.push({ t: i % 2 ? 'pick' : 'listen', w: l.W[i - 1], dir: 'en2pl', pool, key: wid(l, i - 1), hint: i === 1 ? H.pick : i === 2 ? H.listen : null });
    });
    items.push({ t: 'pick', w: l.W[l.W.length - 1], dir: 'pl2en', pool, key: wid(l, l.W.length - 1) });
    items.push({ t: 'match', ws: l.W, hint: H.match });
    // interleave 2 earlier words
    if (prevPool.length >= 4) Txt.shuffle(prevPool).slice(0, 2).forEach(w => items.push({ t: pick(['pick', 'listen']), w, dir: 'en2pl', pool: prevPool }));
    if (l.tip) items.push({ t: 'tip', html: l.tip });
    l.S.forEach((s, i) => {
      const kind = i === 1 ? 'gap' : 'build';
      items.push({ t: kind, s, pool: l.W.concat(prevPool.slice(-10)), listen: i === 2, key: sid(l, i), hint: kind === 'gap' ? H.gap : i === 0 ? H.build : null });
    });
    if (l.idx >= 8) items.push({ t: 'type', w: pick(l.W), key: 'type' });
    if (l.D.length >= 2) {
      const k = Math.floor(Math.random() * (l.D.length - 1));
      const others = LESSONS.slice(Math.max(0, l.idx - 6), l.idx + 1).flatMap(x => x.D);
      items.push({ t: 'reply', a: l.D[k], b: l.D[k + 1], others, hint: H.reply });
    }
    items.push({ t: 'speak', s: l.S[0] });
    return items;
  }
  function startLesson(id) {
    const l = byId(id);
    if (!l || !unlocked(l)) return go('nauka');
    newPlayer('lesson', buildLesson(l), p => finishLesson(l, p));
  }
  function finishLesson(l, p) {
    const now = Date.now();
    const accClamped = p.graded ? Math.max(0, Math.min(100, Math.round(100 * p.firstTry / p.graded))) : 100;
    const firstToday = Store.today().xp === 0;
    const wasDone = isDone(l);
    const xp = (wasDone ? 5 : 10) + Math.round(p.firstTry / 2) + (p.wrong.size === 0 ? 5 : 0);
    Store.addXp(xp); Store.today().lessons++;
    const rec = db().lessons[l.id] || { times: 0, best: 0 };
    db().lessons[l.id] = { done: true, best: Math.max(rec.best || 0, p.wrong.size === 0 ? 100 : accClamped), xp: (rec.xp || 0) + xp, at: now, times: (rec.times || 0) + 1 };
    // cards for spaced review
    l.W.forEach((w, i) => { const c = Store.upsertCard(wid(l, i), { kind: 'word', front: w.en, back: w.pl, emoji: w.emoji, lesson: l.id }); if (c.srs.state === 'new') c.srs = SRS.review(c.srs, p.wrong.has(wid(l, i)) ? 2 : 3, now, S().retention); });
    l.S.forEach((s, i) => { const c = Store.upsertCard(sid(l, i), { kind: 'sent', front: s.en, back: s.pl, lesson: l.id }); if (c.srs.state === 'new') c.srs = SRS.review(c.srs, p.wrong.has(sid(l, i)) ? 2 : 3, now, S().retention); });
    Store.saveNow();
    celebrate({ title: wasDone ? 'Lekcja powtórzona!' : 'Lekcja ukończona!', emoji: l.emoji, xp, acc: p.wrong.size === 0 ? 100 : accClamped, ms: now - p.start, firstToday, maxCombo: p.maxCombo, unitDone: !wasDone && l.li === l.unit.lessons.length - 1 ? l.unit : null });
  }
  function celebrate(r) {
    document.body.classList.add('focus');
    sfx.done(); confetti();
    const t = Store.today(), st = Store.streak();
    const goalJust = t.xp >= S().goalXp && t.xp - r.xp < S().goalXp;
    $view.replaceChildren(h('div', { class: 'done' },
      h('div', { class: 'done-leon' }, Leon.el(r.unitDone ? 'cheer' : 'toy', 150)),
      h('h1', null, r.unitDone ? 'Rozdział „' + r.unitDone.title + '” ukończony!' : r.title),
      h('div', { class: 'leon-bubble center' }, r.unitDone
        ? pick(['Hau hau! Cały rozdział za nami. Idziemy dalej przez Londyn!', 'Rozdział zaliczony! Merdam ogonem tak mocno, że aż kanapa się trzęsie.'])
        : pick(['Przyniosłem Ci moją ulubioną zabawkę. Należy Ci się!', 'Hau! Kolejna lekcja za nami.', 'Merdam ogonem – świetna robota!', 'Dobra robota! Sylwia byłaby dumna.', 'Jeszcze jedna? Ja zawsze mam ochotę na więcej!'])),
      h('div', { class: 'tiles3' },
        h('div', { class: 'tile3 xp' }, h('small', null, 'XP'), h('b', null, '+' + r.xp)),
        h('div', { class: 'tile3 acc' }, h('small', null, 'Trafność'), h('b', null, r.acc + '%')),
        h('div', { class: 'tile3 tm' }, h('small', null, 'Czas'), h('b', null, Math.max(1, Math.round(r.ms / 60000)) + ' min'))),
      r.maxCombo >= 5 ? h('p', { class: 'small muted' }, 'Najdłuższa seria poprawnych: ' + r.maxCombo) : null,
      r.firstToday ? h('div', { class: 'streak-pop' }, h('span', null, '🔥'), h('div', null, h('b', null, st + ' ' + plDays(st) + ' z rzędu!'), h('div', { class: 'small' }, st === 1 ? 'Świetny start. Wróć jutro, żeby seria rosła.' : 'Seria rośnie – tak trzymać!'))) : null,
      goalJust ? h('p', { class: 'goal-pop' }, '🎯 Cel dzienny osiągnięty!') : null,
      h('div', { class: 'xpbar' }, h('i', { style: 'width:' + Math.min(100, 100 * t.xp / S().goalXp) + '%' })),
      h('p', { class: 'small muted' }, t.xp + ' / ' + S().goalXp + ' XP dziś'),
      h('button', { class: 'btn primary big block', onclick: () => go('nauka') }, 'Dalej')));
  }

  /* ---------- review (spaced repetition) ---------- */
  function startReview() {
    const due = Store.dueCards().sort((a, b) => a.srs.due - b.srs.due).slice(0, 12);
    if (!due.length) { toast('Nic do powtórki – świetnie!'); return go('nauka'); }
    const pool = learnedWords().concat(Store.cardList().filter(c => c.kind === 'own').map(c => ({ en: c.front, pl: c.back, emoji: c.emoji || '📝' })));
    const items = [];
    const words = due.filter(c => c.kind !== 'sent'), sents = due.filter(c => c.kind === 'sent');
    const asW = c => ({ en: c.front, pl: c.back, emoji: c.emoji || '📝' });
    words.forEach((c, i) => {
      const w = asW(c), s = c.srs.s || 0;
      const t = s >= 8 && i % 2 ? 'type' : pick(['pick', 'listen', 'pick']);
      items.push({ t, w, dir: s >= 4 && t === 'pick' ? 'pl2en' : 'en2pl', pool: pool.length >= 4 ? pool : pool.concat(wordsUpTo(3)), cardId: c.id });
    });
    sents.forEach((c, i) => items.push({ t: 'build', s: { en: c.front, pl: c.back }, pool: pool.length ? pool : wordsUpTo(3), listen: i % 2 === 1, cardId: c.id }));
    newPlayer('review', Txt.shuffle(items), p => {
      const xp = 5 + Math.round(p.firstTry / 2);
      const firstToday = Store.today().xp === 0;
      Store.addXp(xp); Store.today().reviews++; Store.saveNow();
      celebrate({ title: 'Powtórka zrobiona!', emoji: '🔁', xp, acc: p.answered ? Math.round(100 * p.firstTry / due.length) : 100, ms: Date.now() - p.start, firstToday, maxCombo: p.maxCombo });
    });
  }

  /* ---------- practice hub ---------- */
  function viewPractice() {
    const lw = learnedWords().length, ls = learnedSents().length, due = Store.dueCards().length;
    const done = LESSONS.filter(isDone).length;
    const card = (emoji, title, sub, ok, fn, color) => h('button', { class: 'pcard', style: '--c:' + (color || '#3f7fd1'), disabled: !ok, onclick: () => { sfx.tap(); fn(); } },
      h('span', { class: 'pc-emoji' }, emoji), h('b', null, title), h('small', null, ok ? sub : '🔒 ' + sub));
    $view.append(h('h1', { class: 'page-title' }, 'Ćwicz'),
      h('div', { class: 'pgrid' },
        card('⚡', 'Szybkie pary', lw >= 5 ? '60 sekund · rekord ' + (db().best.pairs || 0) : 'po 1. lekcji', lw >= 5, () => go('pary'), '#e0703f'),
        card('🧩', 'Układanka zdań', ls >= 3 ? '8 zdań z Twoich lekcji' : 'po 1. lekcji', ls >= 3, () => go('zdania'), '#6b5bd2'),
        card('🔁', 'Powtórka', due ? due + ' do odświeżenia' : 'wszystko świeże', due > 0, () => go('powtorka'), '#2f8f6f'),
        card('🎧', 'Scenki', done ? done + ' do posłuchania' : 'po 1. lekcji', done > 0, () => go('scenki'), '#d4882b'),
        card('💡', 'Ściągawki', 'gramatyka z lekcji', done > 0, () => go('sciagawki'), '#b8487a'),
        card('📖', 'Czytaj tekst', 'wklej własny tekst', true, () => go('czytaj'), '#34495e')));
  }
  function startPairs() {
    const pool = learnedWords();
    if (pool.length < 5) return go('cwicz');
    let score = 0, timeLeft = 60, timer = null, over = false;
    const board = h('div', { class: 'match' }), info = h('div', { class: 'gamebar' });
    const drawInfo = () => info.replaceChildren(h('span', null, '⏱️ ' + timeLeft + ' s'), h('b', null, '⭐ ' + score), h('span', { class: 'muted' }, 'Rekord: ' + (db().best.pairs || 0)));
    const round = () => {
      const ws = Txt.shuffle(pool).filter((w, i, a) => a.findIndex(x => x.pl === w.pl) === i).slice(0, 5);
      const A = h('div', { class: 'mcol' }), B = h('div', { class: 'mcol' });
      let sel = null, left = ws.length;
      const mk = (w, side) => h('button', { class: 'mtile', onclick: e => {
        if (over) return; const el = e.currentTarget; if (el.classList.contains('gone')) return;
        if (!sel || sel.side === side) { if (sel) sel.el.classList.remove('sel'); sel = { w, side, el }; el.classList.add('sel'); return; }
        if (sel.w === w) { sfx.pair(); score++; drawInfo(); [sel.el, el].forEach(x => x.classList.add('ok', 'gone')); sel = null; if (!--left) setTimeout(round, 200); }
        else { sfx.bad(); const a = sel.el; [a, el].forEach(x => { x.classList.add('err'); setTimeout(() => x.classList.remove('err', 'sel'), 400); }); sel = null; }
      } }, side === 'en' ? w.en : w.pl);
      Txt.shuffle(ws).forEach(w => A.append(mk(w, 'en'))); Txt.shuffle(ws).forEach(w => B.append(mk(w, 'pl')));
      board.replaceChildren(A, B);
    };
    const end = () => {
      over = true; clearInterval(timer);
      const rec = score > (db().best.pairs || 0);
      if (rec) db().best.pairs = score;
      const xp = Math.min(15, Math.round(score / 2));
      const firstToday = Store.today().xp === 0;
      Store.addXp(xp); Store.saveNow();
      celebrate({ title: rec ? 'Nowy rekord: ' + score + ' par!' : score + ' par w minutę!', emoji: '⚡', xp, acc: 100, ms: 60000, firstToday, maxCombo: 0 });
    };
    document.body.classList.add('focus');
    const startBtn = h('button', { class: 'btn primary big block', onclick: () => { startBtn.remove(); round(); drawInfo(); gameTimer = timer = setInterval(() => { timeLeft--; drawInfo(); if (timeLeft <= 0) end(); }, 1000); } }, 'Start!');
    $view.append(h('div', { class: 'ptop' }, h('button', { class: 'icon-btn', 'aria-label': 'Zamknij', onclick: () => { clearInterval(timer); go('cwicz'); } }, icon('x')), h('h2', { class: 'grow center' }, '⚡ Szybkie pary')),
      info, h('p', { class: 'muted center' }, 'Łącz pary, ile zdążysz w 60 sekund.'), board, startBtn);
    drawInfo();
  }
  function startSentenceDrill() {
    const ss = Txt.shuffle(learnedSents()).slice(0, 8);
    if (ss.length < 3) return go('cwicz');
    const pool = learnedWords();
    newPlayer('drill', ss.map((s, i) => ({ t: 'build', s, pool, listen: i % 3 === 2, key: s.en })), p => {
      const xp = 3 + Math.round(p.firstTry / 2), firstToday = Store.today().xp === 0;
      Store.addXp(xp); Store.saveNow();
      celebrate({ title: 'Układanka ukończona!', emoji: '🧩', xp, acc: Math.round(100 * p.firstTry / ss.length), ms: Date.now() - p.start, firstToday, maxCombo: p.maxCombo });
    });
  }
  function viewScenes() {
    const ls = LESSONS.filter(isDone);
    $view.append(backRow('cwicz', 'Ćwicz'), h('h1', { class: 'page-title' }, '🎧 Scenki'),
      h('p', { class: 'muted' }, 'Słuchaj rozmów z ukończonych lekcji. Najpierw z tłumaczeniem, potem bez – i powtarzaj na głos.'),
      h('ul', { class: 'list' }, ls.map(l => h('li', { class: 'tap', onclick: () => playScene(l) }, h('span', { class: 'le' }, l.emoji), h('div', { class: 'grow' }, h('div', null, l.title), h('small', { class: 'muted' }, l.unit.title)), icon('play')))));
  }
  function playScene(l) {
    const box = h('div', { class: 'scene' });
    l.D.forEach(L => box.append(h('div', { class: 'line' + (isHero(L.who) ? ' me' : ''), onclick: () => Speech.speak(L.en, LANG, { speaker: voiceFor(L.who, l.D) }) },
      h('div', { class: 'ava' }, cast(L.who), h('small', null, L.who)), h('div', { class: 'bubble' }, h('div', { class: 'en' }, L.en), h('div', { class: 'pl' }, L.pl)))));
    const tr = h('input', { type: 'checkbox', checked: true }); tr.addEventListener('change', () => box.classList.toggle('no-tr', !tr.checked));
    let playing = false;
    const btn = h('button', { class: 'btn primary block', onclick: async () => {
      if (playing) { playing = false; Speech.stop(); return; }
      playing = true; btn.textContent = '■ Stop';
      const els = box.querySelectorAll('.line');
      for (let i = 0; i < l.D.length && playing; i++) { els.forEach(e => e.classList.remove('playing')); els[i].classList.add('playing'); await Speech.speak(l.D[i].en, LANG, { speaker: voiceFor(l.D[i].who, l.D), force: true }); await new Promise(r => setTimeout(r, 350)); }
      els.forEach(e => e.classList.remove('playing')); playing = false; btn.textContent = '▶ Odtwórz całą scenkę';
    } }, '▶ Odtwórz całą scenkę');
    openSheet(l.emoji + ' ' + l.title, h('div', { class: 'stack' }, h('label', { class: 'small muted' }, tr, ' pokaż tłumaczenie'), box, btn));
  }
  function viewTips() {
    const ls = LESSONS.filter(l => isDone(l) && l.tip);
    $view.append(backRow('cwicz', 'Ćwicz'), h('h1', { class: 'page-title' }, '💡 Ściągawki'),
      ls.length ? ls.map(l => h('details', { class: 'card' }, h('summary', null, l.emoji + ' ' + l.title), h('div', { class: 'tip', html: l.tip }))) : h('p', { class: 'muted' }, 'Ściągawki pojawią się po ukończeniu lekcji.'));
  }
  const backRow = (to, label) => h('button', { class: 'btn ghost sm back', onclick: () => go(to) }, icon('back'), label);

  /* ---------- words ---------- */
  function viewWords() {
    const now = Date.now();
    const cards = Store.cardList().filter(c => c.kind !== 'sent');
    const strength = c => SRS.currentR(c.srs, now);
    const strong = cards.filter(c => c.srs.state === 'review' && c.srs.s >= 21).length;
    const search = h('input', { type: 'search', placeholder: 'Szukaj słówka', 'aria-label': 'Szukaj' });
    const list = h('div');
    const draw = () => {
      const q = Txt.norm(search.value); list.replaceChildren();
      const groups = {};
      for (const c of cards) {
        if (q && !Txt.norm(c.front + ' ' + c.back).includes(q)) continue;
        const l = byId(c.lesson); const key = l ? l.unit.id : 'own';
        (groups[key] = groups[key] || []).push(c);
      }
      const order = COURSE.units.map(u => u.id).concat('own');
      for (const k of order) if (groups[k]) {
        const u = COURSE.units.find(x => x.id === k);
        list.append(h('h3', { class: 'grp' }, u ? u.emoji + ' ' + u.title : '📝 Moje słówka'),
          h('ul', { class: 'list' }, groups[k].map(c => {
            const r = strength(c), lvl = r > 0.9 ? 4 : r > 0.8 ? 3 : r > 0.6 ? 2 : 1;
            return h('li', { class: 'tap', onclick: () => Speech.speak(c.front, LANG) }, h('span', { class: 'le' }, c.emoji || '📝'),
              h('div', { class: 'grow' }, h('div', null, c.front), h('small', { class: 'muted' }, c.back)),
              h('span', { class: 'meter m' + lvl, title: 'Siła pamięci' }, h('i'), h('i'), h('i'), h('i')));
          })));
      }
      if (!list.children.length) list.append(h('div', { class: 'empty' }, h('div', { class: 'big' }, '📚'), h('p', null, cards.length ? 'Nic nie pasuje.' : 'Słówka z ukończonych lekcji pojawią się tutaj.')));
    };
    search.addEventListener('input', draw);
    $view.append(h('h1', { class: 'page-title' }, 'Słówka'),
      h('div', { class: 'kpis' }, h('div', { class: 'kpi' }, h('b', null, cards.length), h('span', null, 'poznanych')), h('div', { class: 'kpi' }, h('b', null, strong), h('span', null, 'opanowanych')), h('div', { class: 'kpi' }, h('b', null, Store.dueCards().length), h('span', null, 'do powtórki'))),
      h('p', { class: 'small muted' }, 'Kreski pokazują siłę pamięci. Dotknij słowa, żeby je usłyszeć.'),
      h('div', { class: 'row', style: 'margin:10px 0' }, h('div', { class: 'grow' }, search), h('button', { class: 'btn', onclick: () => addOwnWord() }, '+ Dodaj')),
      list);
    draw();
  }
  function addOwnWord(prefill, example) {
    const en = h('input', { type: 'text', lang: 'en', value: prefill || '', placeholder: 'po angielsku', 'aria-label': 'Po angielsku', autocapitalize: 'none' });
    const pl = h('input', { type: 'text', placeholder: 'po polsku', 'aria-label': 'Po polsku' });
    openSheet('Moje słówko', h('div', { class: 'stack' }, en, pl,
      example ? h('div', { class: 'small muted' }, example) : null,
      prefill ? h('a', { href: 'https://pl.wiktionary.org/wiki/' + encodeURIComponent(prefill.toLowerCase()), target: '_blank', rel: 'noopener', class: 'small' }, 'Sprawdź w Wikisłowniku ↗') : null,
      h('div', { class: 'btn-row' }, h('button', { class: 'btn', onclick: () => Speech.speak(en.value, LANG) }, icon('speaker'), 'Wymowa'),
        h('button', { class: 'btn primary', onclick: () => {
          if (!en.value.trim() || !pl.value.trim()) return toast('Wpisz oba pola');
          const c = Store.upsertCard('own' + Store.uid(), { kind: 'own', front: en.value.trim(), back: pl.value.trim(), emoji: '📝' });
          c.srs = SRS.review(c.srs, 3, Date.now() - SRS.DAY * 2, S().retention); c.srs.due = Date.now();
          Store.save(); closeSheet(); toast('Dodano – pojawi się w powtórce'); if (location.hash.includes('slowka')) render();
        } }, 'Dodaj'))));
    setTimeout(() => (prefill ? pl : en).focus(), 60);
  }

  /* ---------- reader ---------- */
  let reading = null;
  function stopReading() { if (reading) { reading.stop = true; reading = null; Speech.stop(); } }
  function viewTexts() {
    const texts = Object.values(db().texts).sort((a, b) => b.created - a.created);
    $view.append(backRow('cwicz', 'Ćwicz'), h('h1', { class: 'page-title' }, '📖 Czytaj tekst'),
      h('p', { class: 'muted' }, 'Wklej krótki tekst po angielsku (np. piosenkę, artykuł dla początkujących). Dotknij nieznanego słowa, żeby dodać je do powtórek. Apka przeczyta tekst na głos.'),
      h('button', { class: 'btn primary block', onclick: editText }, '+ Wklej tekst'),
      texts.length ? h('ul', { class: 'list', style: 'margin-top:12px' }, texts.map(t => h('li', { class: 'tap', onclick: () => go('tekst/' + t.id) }, h('div', { class: 'grow' }, t.title), icon('chev')))) : null);
  }
  function editText() {
    const title = h('input', { type: 'text', placeholder: 'Tytuł' });
    const body = h('textarea', { lang: 'en', placeholder: 'Wklej tekst po angielsku' });
    openSheet('Nowy tekst', h('div', { class: 'stack' }, title, body, h('button', { class: 'btn primary block', onclick: () => {
      if (!body.value.trim()) return;
      const id = Store.uid(); db().texts[id] = { id, title: title.value.trim() || body.value.trim().slice(0, 40), body: body.value.trim(), created: Date.now() };
      Store.save(); go('tekst/' + id);
    } }, 'Zapisz')));
  }
  function viewReader(id) {
    const t = db().texts[id]; if (!t) return go('czytaj');
    const known = new Set(Store.cardList().flatMap(c => Txt.variants(c.front)));
    const sents = Txt.sentences(t.body);
    const reader = h('div', { class: 'reader', lang: 'en' });
    sents.forEach((s, i) => {
      const sp = h('span', { class: 's', 'data-i': i });
      Txt.tokens(s).forEach(tok => sp.append(tok.w ? h('span', { class: 'w' + (known.has(Txt.norm(tok.t)) ? ' known' : ''), onclick: () => addOwnWord(tok.t, s) }, tok.t) : tok.t));
      reader.append(sp, ' ');
    });
    const rate = h('select', { 'aria-label': 'Tempo', style: 'width:auto' }, [['0.6', '0.6×'], ['0.8', '0.8×'], ['1', '1×']].map(([v, l]) => h('option', { value: v }, l)));
    const shadow = h('input', { type: 'checkbox' });
    const btn = h('button', { class: 'btn primary sm', onclick: async () => {
      if (reading) { stopReading(); btn.textContent = '▶ Czytaj'; reader.querySelectorAll('.playing').forEach(x => x.classList.remove('playing')); return; }
      const me = reading = { stop: false }; btn.textContent = '■ Stop';
      for (let i = 0; i < sents.length && !me.stop; i++) {
        reader.querySelectorAll('.playing').forEach(x => x.classList.remove('playing'));
        const el = reader.querySelector('[data-i="' + i + '"]'); el.classList.add('playing'); el.scrollIntoView({ block: 'center', behavior: 'smooth' });
        const t0 = Date.now(); await Speech.speak(sents[i], LANG, { rate: Number(rate.value), force: true });
        if (shadow.checked && !me.stop) await new Promise(r => setTimeout(r, Math.max(1500, (Date.now() - t0) * 1.2)));
      }
      if (reading === me) { reading = null; btn.textContent = '▶ Czytaj'; reader.querySelectorAll('.playing').forEach(x => x.classList.remove('playing')); }
    } }, '▶ Czytaj');
    $view.append(backRow('czytaj', 'Teksty'), h('h2', null, t.title), h('p', { class: 'small muted' }, 'Dotknij słowa, żeby dodać je do powtórek.'), reader,
      h('div', { class: 'player' }, btn, rate, h('label', { class: 'small row' }, shadow, 'pauza na powtórzenie')),
      h('button', { class: 'btn ghost sm', style: 'color:var(--bad)', onclick: () => { if (confirm('Usunąć ten tekst?')) { delete db().texts[id]; Store.save(); go('czytaj'); } } }, 'Usuń tekst'));
  }

  /* ---------- profile & settings ---------- */
  function viewProfile() {
    const days = db().days, now = new Date();
    const totalXp = Object.values(days).reduce((a, d) => a + (d.xp || 0), 0);
    const done = LESSONS.filter(isDone).length;
    const words = Store.cardList().filter(c => c.kind !== 'sent' && c.srs.state !== 'new').length;
    // week chart
    const wk = [];
    for (let i = 6; i >= 0; i--) { const d = new Date(now); d.setDate(d.getDate() - i); const v = days[Store.dayKey(d.getTime())]; wk.push({ d, xp: v ? v.xp : 0 }); }
    const max = Math.max(S().goalXp, ...wk.map(x => x.xp));
    const dn = ['nd', 'pn', 'wt', 'śr', 'cz', 'pt', 'sb'];
    const chart = h('div', { class: 'bars' }, wk.map((x, i) => h('div', { class: 'b' }, h('em', null, x.xp || ''), h('i', { class: x.xp >= S().goalXp ? 'hit' : '', style: 'height:' + Math.round(100 * x.xp / max) + '%' }), h('span', null, i === 6 ? 'dziś' : dn[x.d.getDay()]))));
    const goalLine = h('div', { class: 'goal-line', style: 'bottom:calc(' + Math.round(100 * S().goalXp / max) + '% * 0.78 + 22px)' });
    // heatmap 15 weeks
    const heat = h('div', { class: 'heat' });
    const start = new Date(now); start.setHours(0, 0, 0, 0); start.setDate(start.getDate() - ((start.getDay() + 6) % 7) - 14 * 7);
    for (let i = 0; i < 15 * 7; i++) { const d = new Date(start); d.setDate(start.getDate() + i); const v = days[Store.dayKey(d.getTime())]; const xp = v ? v.xp : 0; const lv = !xp ? 0 : xp < S().goalXp / 2 ? 1 : xp < S().goalXp ? 2 : xp < S().goalXp * 2 ? 3 : 4; heat.append(h('i', { class: 'l' + lv + (d > now ? ' future' : ''), title: d.toLocaleDateString('pl-PL') + ': ' + xp + ' XP' })); }

    $view.append(h('h1', { class: 'page-title' }, 'Profil'),
      h('div', { class: 'kpis four' },
        h('div', { class: 'kpi' }, h('b', null, '🔥 ' + Store.streak()), h('span', null, 'seria')),
        h('div', { class: 'kpi' }, h('b', null, totalXp), h('span', null, 'XP łącznie')),
        h('div', { class: 'kpi' }, h('b', null, done + '/' + LESSONS.length), h('span', null, 'lekcji')),
        h('div', { class: 'kpi' }, h('b', null, words), h('span', null, 'słówek'))),
      h('div', { class: 'card' }, h('h3', null, 'Ostatnie 7 dni'), h('div', { class: 'chartwrap' }, chart)),
      h('div', { class: 'card' }, h('h3', null, 'Aktywność'), heat),
      settingsBlock());
  }
  function settingsBlock() {
    const s = S();
    const tog = (key, label, sub) => { const c = h('input', { type: 'checkbox', checked: !!s[key] }); c.addEventListener('change', () => { s[key] = c.checked; Store.save(); }); return h('li', null, h('label', { class: 'switch grow' }, h('div', null, h('div', null, label), sub ? h('small', { class: 'muted' }, sub) : null), c)); };
    const seg = (key, vals) => h('div', { class: 'seg' }, vals.map(([v, l]) => h('button', { class: s[key] === v ? 'on' : '', onclick: () => { s[key] = v; Store.save(); if (key === 'theme') applyTheme(); render(); } }, l)));
    const vs = Speech.voicesFor(LANG);
    const vsel = h('select', { 'aria-label': 'Głos lektora' }, h('option', { value: '' }, 'Automatycznie (najlepszy)'), vs.map(v => h('option', { value: v.voiceURI, selected: s.voice === v.voiceURI }, v.name + ' · ' + v.lang)));
    vsel.addEventListener('change', () => { s.voice = vsel.value; Store.save(); Speech.speak('Hello! Nice to meet you.', LANG, { force: true }); });
    const rate = h('input', { type: 'range', min: '0.6', max: '1.1', step: '0.05', value: s.ttsRate, style: 'width:100%' });
    rate.addEventListener('change', () => { s.ttsRate = Number(rate.value); Store.save(); Speech.speak('This is my speed.', LANG, { force: true }); });
    const file = h('input', { type: 'file', accept: '.json,application/json', class: 'hidden' });
    file.addEventListener('change', async () => { const f = file.files[0]; if (!f) return; try { const txt = await f.text(); if (!confirm('Zastąpić obecne postępy danymi z pliku?')) return; Store.importJSON(txt); applyTheme(); toast('Przywrócono'); go('nauka'); } catch (e) { toast(e.message); } });
    return h('div', { class: 'settings' },
      h('h2', null, 'Ustawienia'),
      h('h3', null, 'Cel dzienny'), seg('goalXp', [[20, '5 min'], [40, '10 min'], [60, '15 min']]),
      h('h3', null, 'Dźwięk i mowa'),
      h('ul', { class: 'list' }, tog('sounds', 'Efekty dźwiękowe'), tog('listen', 'Ćwiczenia ze słuchu i lektor'), tog('speak', 'Ćwiczenia z mówienia', 'Gdy wyłączone – pomijane')),
      h('div', { class: 'card stack' },
        vs.length ? h('label', { class: 'field' }, h('span', null, 'Głos lektora'), vsel) : h('p', { class: 'small muted' }, 'Brak angielskiego głosu na tym urządzeniu.'),
        h('label', { class: 'field' }, h('span', null, 'Tempo mowy'), rate),
        h('p', { class: 'small muted' }, 'Lepsze głosy na iPhonie: Ustawienia → Dostępność → Treść mówiona → Głosy → English → pobierz wersję „Rozszerzony” lub „Premium”.')),
      h('h3', null, 'Wygląd'), seg('theme', [['auto', 'Systemowy'], ['light', 'Jasny'], ['dark', 'Ciemny']]),
      h('h3', null, 'Kopia zapasowa'),
      h('div', { class: 'btn-row' }, h('button', { class: 'btn', onclick: exportData }, 'Zapisz kopię'), h('button', { class: 'btn', onclick: () => file.click() }, 'Wczytaj kopię')), file,
      h('button', { class: 'btn ghost sm', style: 'color:var(--bad);margin-top:14px', onclick: () => { if (confirm('Usunąć cały postęp i zacząć od nowa? Tego nie da się cofnąć.')) { Store.resetAll(); applyTheme(); go('start'); } } }, 'Zacznij od nowa'),
      h('p', { class: 'small muted center' }, 'Poliglotka 2.0 · powtórki FSRS-5 · dane tylko na tym urządzeniu'));
  }
  function exportData() {
    const name = 'poliglotka-kopia-' + Store.dayKey() + '.json';
    const blob = new Blob([Store.exportJSON()], { type: 'application/json' });
    const file = new File([blob], name, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: name }).catch(() => {}); return; }
    const a = h('a', { href: URL.createObjectURL(blob), download: name }); document.body.append(a); a.click(); setTimeout(() => a.remove(), 500);
  }
  function applyTheme() { const t = S().theme; if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t); else document.documentElement.removeAttribute('data-theme'); }

  /* ---------- boot ---------- */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !$sheet.hidden) closeSheet();
    if (e.key === 'Enter' && document.activeElement === document.body) { const b = $view.querySelector('.foot button:not([disabled])'); if (b) b.click(); }
  });
  applyTheme();
  render();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  window.App = { toast, lessons: LESSONS, buildLesson };
})();
