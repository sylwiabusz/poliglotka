/* Text-to-speech (system voices) and speech recognition (when the browser offers it). */
(function () {
  const synth = window.speechSynthesis || null;
  let voices = [];
  function loadVoices() { if (synth) voices = synth.getVoices() || []; }
  loadVoices();
  if (synth && 'onvoiceschanged' in synth) synth.onvoiceschanged = loadVoices;

  function voicesFor(lang) {
    loadVoices();
    const base = lang.split('-')[0].toLowerCase();
    return voices.filter(v => (v.lang || '').replace('_', '-').toLowerCase().split('-')[0] === base);
  }
  function ranked(lang) {
    const list = voicesFor(lang);
    const exact = list.filter(v => v.lang.replace('_', '-').toLowerCase() === lang.toLowerCase());
    const pool = exact.length ? exact : list;
    const score = v => (/premium|enhanced|natural|neural|wavenet/i.test(v.name) ? 0 : 2) + (v.localService ? 0 : 1) + (/novelty|whisper|bells|bubbles|bad news|good news|jester|organ|trinoids|zarvox|cellos|boing|albert|fred|junior|ralph|superstar|bahh|wobble|grandma|grandpa|rocko|shelley|flo|reed|sandy|eddy/i.test(v.name) ? 10 : 0);
    return pool.slice().sort((a, b) => score(a) - score(b));
  }
  /* speaker: 0 = narrator/learner voice, 1+ = alternate voices for dialogue characters */
  function pickVoice(lang, speaker) {
    const pref = Store.db.settings.voice;
    const list = ranked(lang);
    let main = (pref && list.find(x => x.voiceURI === pref)) || list[0] || null;
    if (!speaker || list.length < 2) return main;
    const others = list.filter(v => v !== main && ranked(lang).indexOf(v) < 6);
    return others.length ? others[(speaker - 1) % others.length] : main;
  }

  let current = null;
  function speak(text, lang, opts) {
    opts = opts || {};
    return new Promise(resolve => {
      if (!synth || !text) return resolve(false);
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      const v = pickVoice(lang, opts.speaker || 0); if (v) u.voice = v;
      u.rate = opts.rate || Store.db.settings.ttsRate || 0.9;
      u.onend = () => { current = null; resolve(true); };
      u.onerror = () => { current = null; resolve(false); };
      if (opts.onboundary) u.onboundary = opts.onboundary;
      current = u;
      synth.speak(u);
      // iOS potrafi "zawiesić" syntezę; wznowienie pomaga
      if (synth.paused) synth.resume();
    });
  }
  function stop() { if (synth) synth.cancel(); current = null; }
  const ttsAvailable = () => !!synth;

  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  const recAvailable = () => !!Rec;

  /* Listens once. Returns {stop()}; callbacks: onPartial(text), onFinal(text), onEnd(reason). */
  function listen(lang, cb) {
    if (!Rec) { cb.onEnd && cb.onEnd('unsupported'); return { stop() {} }; }
    stop();
    const r = new Rec();
    r.lang = lang; r.interimResults = true; r.continuous = false; r.maxAlternatives = 3;
    let finalText = '', ended = false, gotAny = false;
    r.onresult = e => {
      gotAny = true;
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) {
          const alts = [];
          for (let j = 0; j < res.length; j++) alts.push(res[j].transcript);
          finalText += res[0].transcript;
          cb.onAlternatives && cb.onAlternatives(alts);
        } else interim += res[0].transcript;
      }
      cb.onPartial && cb.onPartial((finalText + interim).trim());
    };
    r.onerror = e => { if (!ended) { ended = true; cb.onEnd && cb.onEnd(e.error || 'error', finalText.trim()); } };
    r.onend = () => {
      if (ended) return; ended = true;
      if (finalText.trim()) cb.onFinal && cb.onFinal(finalText.trim());
      cb.onEnd && cb.onEnd(gotAny ? 'done' : 'no-speech', finalText.trim());
    };
    try { r.start(); } catch (e) { ended = true; cb.onEnd && cb.onEnd('error'); }
    return { stop() { try { r.stop(); } catch (e) {} } };
  }

  window.Speech = { speak, stop, ttsAvailable, recAvailable, listen, voicesFor: ranked, pickVoice };
})();
