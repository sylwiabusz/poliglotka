/* FSRS-5 scheduler (Free Spaced Repetition Scheduler), default parameters.
   Ratings: 1 = Nie pamiętam, 2 = Trudne, 3 = Dobrze, 4 = Łatwe. */
(function () {
  const W = [0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575, 0.1192,
    1.01925, 1.9395, 0.11, 0.29605, 2.2698, 0.2315, 2.9898, 0.51655, 0.6621];
  const DECAY = -0.5;
  const FACTOR = Math.pow(0.9, 1 / DECAY) - 1; // 19/81
  const DAY = 86400000;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  const initS = g => Math.max(W[g - 1], 0.1);
  const initD = g => clamp(W[4] - Math.exp(W[5] * (g - 1)) + 1, 1, 10);
  const retrievability = (tDays, s) => Math.pow(1 + FACTOR * tDays / s, DECAY);
  function nextD(d, g) {
    const delta = -W[6] * (g - 3);
    const dp = d + delta * (10 - d) / 9;
    return clamp(W[7] * initD(4) + (1 - W[7]) * dp, 1, 10);
  }
  function recallS(d, s, r, g) {
    const hard = g === 2 ? W[15] : 1;
    const easy = g === 4 ? W[16] : 1;
    return s * (1 + Math.exp(W[8]) * (11 - d) * Math.pow(s, -W[9]) * (Math.exp((1 - r) * W[10]) - 1) * hard * easy);
  }
  function forgetS(d, s, r) {
    const f = W[11] * Math.pow(d, -W[12]) * (Math.pow(s + 1, W[13]) - 1) * Math.exp((1 - r) * W[14]);
    return Math.min(f, s / Math.exp(W[17] * W[18]));
  }
  const shortTermS = (s, g) => s * Math.exp(W[17] * (g - 3 + W[18]));
  const intervalDays = (s, retention) => s / FACTOR * (Math.pow(retention, 1 / DECAY) - 1);

  function startOfDay(ms) { const d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); }

  function newState() { return { state: 'new', s: 0, d: 0, due: 0, last: 0, reps: 0, lapses: 0 }; }

  /* Returns an updated copy of the srs state. */
  function review(prev, g, now, retention) {
    retention = retention || 0.9;
    const c = Object.assign({}, prev);
    if (c.state === 'new' || !c.s) {
      c.s = initS(g); c.d = initD(g);
    } else {
      const t = Math.max(0, (now - c.last) / DAY);
      if (t < 0.5) {
        c.s = Math.max(0.1, shortTermS(c.s, g));
      } else {
        const r = retrievability(t, c.s);
        c.s = g === 1 ? forgetS(c.d, c.s, r) : recallS(c.d, c.s, r, g);
      }
      c.d = nextD(c.d, g);
    }
    c.reps = (c.reps || 0) + 1;
    c.last = now;
    if (g === 1) {
      if (c.state === 'review') c.lapses = (c.lapses || 0) + 1;
      c.state = c.state === 'new' || c.state === 'learning' ? 'learning' : 'relearning';
      c.due = now + 60 * 1000;
    } else {
      let ivl = Math.round(intervalDays(c.s, retention));
      if (g === 2) ivl = Math.max(1, Math.min(ivl, Math.round(intervalDays(c.s, retention) * 0.8)));
      ivl = clamp(ivl, 1, 36500);
      if (ivl > 2) { const fuzz = Math.max(1, Math.round(ivl * 0.05)); ivl += Math.round((Math.random() * 2 - 1) * fuzz); }
      c.state = 'review';
      c.due = startOfDay(now) + ivl * DAY + 3 * 3600 * 1000; // 3:00 rano w dniu powtórki
      c.ivl = ivl;
    }
    return c;
  }

  /* Approximate interval preview per rating, for button labels. */
  function preview(prev, now, retention) {
    const out = {};
    for (let g = 1; g <= 4; g++) {
      const n = review(Object.assign({}, prev), g, now, retention);
      out[g] = g === 1 ? '1 min' : formatIvl(Math.round(intervalDays(n.s, retention || 0.9)));
    }
    return out;
  }
  function formatIvl(days) {
    days = Math.max(1, days);
    if (days < 30) return days + ' d';
    if (days < 365) return Math.round(days / 30) + ' mies.';
    return (days / 365).toFixed(1).replace('.0', '') + ' l.';
  }
  function currentR(c, now) {
    if (!c || c.state === 'new' || !c.s) return 0;
    return retrievability(Math.max(0, (now - c.last) / DAY), c.s);
  }

  window.SRS = { review, preview, newState, currentR, startOfDay, DAY, formatIvl };
})();
