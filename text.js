/* Text utilities: answer checking, tokenising, sentence splitting. */
(function () {
  const stripDiacritics = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ł/g, 'l').replace(/Ł/g, 'L').replace(/ß/g, 'ss');
  function norm(s) {
    return (s || '').toLowerCase().replace(/[’`´]/g, "'").replace(/[.,!?¡¿;:"„”“«»()\[\]…–—-]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function lev(a, b) {
    if (a === b) return 0;
    const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
    let prev = Array.from({ length: n + 1 }, (_, i) => i);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[n];
  }
  /* "(to) run; jog / sprint" -> ["to run","run","jog","sprint"] */
  function variants(answer) {
    const out = new Set();
    for (const part of (answer || '').split(/[;\/|]/)) {
      const p = part.trim(); if (!p) continue;
      out.add(norm(p.replace(/[()]/g, '')));
      out.add(norm(p.replace(/\([^)]*\)/g, '')));
    }
    out.delete('');
    return [...out];
  }
  /* Returns {ok, level:'exact'|'accents'|'typo'|'wrong', expected} */
  function check(input, answer) {
    const inp = norm(input);
    const vs = variants(answer);
    if (!inp) return { ok: false, level: 'wrong', expected: answer };
    for (const v of vs) if (inp === v) return { ok: true, level: 'exact', expected: answer };
    for (const v of vs) if (stripDiacritics(inp) === stripDiacritics(v)) return { ok: true, level: 'accents', expected: answer, closest: v };
    for (const v of vs) {
      const allowed = v.length >= 12 ? 2 : v.length >= 5 ? 1 : 0;
      if (allowed && lev(stripDiacritics(inp), stripDiacritics(v)) <= allowed) return { ok: true, level: 'typo', expected: answer, closest: v };
    }
    return { ok: false, level: 'wrong', expected: answer };
  }
  /* Word-level similarity for spoken answers (0..1) + per-word marks of the target. */
  function spokenScore(heard, target) {
    const t = norm(target).split(' ').filter(Boolean);
    const h = norm(heard).split(' ').filter(Boolean).map(stripDiacritics);
    const used = new Array(h.length).fill(false);
    const marks = t.map(w => {
      const ws = stripDiacritics(w);
      let k = h.findIndex((x, i) => !used[i] && (x === ws || (ws.length > 4 && lev(x, ws) <= 1)));
      if (k >= 0) { used[k] = true; return true; }
      return false;
    });
    const hit = marks.filter(Boolean).length;
    const extra = used.filter(u => !u).length;
    const score = t.length ? Math.max(0, (hit - extra * 0.25) / t.length) : 0;
    return { score, marks, words: norm(target).split(' ') };
  }
  function sentences(text) {
    const parts = (text || '').replace(/\r/g, '').split(/(?<=[.!?…。！？])\s+|\n+/);
    return parts.map(s => s.trim()).filter(Boolean);
  }
  /* Splits a sentence into word / non-word runs, keeping everything. */
  function tokens(s) {
    const re = /[\p{L}\p{M}'’-]+/gu; const out = []; let last = 0, m;
    while ((m = re.exec(s))) {
      if (m.index > last) out.push({ t: s.slice(last, m.index), w: false });
      out.push({ t: m[0], w: true }); last = m.index + m[0].length;
    }
    if (last < s.length) out.push({ t: s.slice(last), w: false });
    return out;
  }
  /* Make a cloze from example sentence; returns null if the term is not found. */
  function cloze(example, term) {
    if (!example || !term) return null;
    const cand = variants(term).concat(norm(term).split(' ').filter(w => w.length > 3)).sort((a, b) => b.length - a.length);
    const low = example.toLowerCase();
    for (const c of cand) {
      if (!c) continue;
      const i = low.indexOf(c);
      if (i >= 0) return { before: example.slice(0, i), answer: example.slice(i, i + c.length), after: example.slice(i + c.length) };
    }
    // fallback: word starting with the same 4+ letters (odmiana)
    const first = norm(term).split(' ').sort((a, b) => b.length - a.length)[0] || '';
    if (first.length >= 5) {
      const stem = first.slice(0, Math.max(4, first.length - 3));
      const re = new RegExp('[\\p{L}]*' + stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[\\p{L}]*', 'iu');
      const m = example.match(re);
      if (m) return { before: example.slice(0, m.index), answer: m[0], after: example.slice(m.index + m[0].length) };
    }
    return null;
  }
  /* Most frequent function words – hidden from the "new words" list. */
  const STOP = {
    en: 'the a an and or but of to in on at by for with from as is are was were be been being have has had do does did will would shall should can could may might must not no it its this that these those there their they them he she his her we our you your i me my which who whom what when where how than then so if into over under before after about also any all each other such only own same very just more most',
    de: 'der die das den dem des ein eine einen einem einer eines und oder aber in im an am auf aus bei mit nach von vor zu zum zur ist sind war waren sein hat haben wird werden kann nicht kein keine es er sie wir ihr ich du sich auch noch nur so wie als dass wenn für über unter durch um',
    es: 'el la los las un una unos unas y o pero de del a al en con por para es son era fue ser estar está están ha han no se lo le les su sus que como más muy ya también este esta estos estas ese esa yo tú él ella nosotros',
    fr: 'le la les un une des et ou mais de du au aux en dans sur par pour avec est sont était être avoir a ont ne pas se ce cette ces son sa ses leur leurs que qui il elle ils elles nous vous je tu on plus aussi très',
    it: 'il lo la i gli le un uno una e o ma di del della dei delle a al alla in nel nella con per su da è sono era essere avere ha hanno non si che chi come anche più molto questo questa quello quella io tu lui lei noi voi loro'
  };
  const stopCache = {};
  function isStop(word, lang) {
    const b = (lang || '').split('-')[0];
    if (!STOP[b]) return false;
    if (!stopCache[b]) stopCache[b] = new Set(STOP[b].split(' '));
    return stopCache[b].has(norm(word));
  }
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  window.Txt = { isStop, norm, check, variants, spokenScore, sentences, tokens, cloze, shuffle, stripDiacritics, lev };
})();
