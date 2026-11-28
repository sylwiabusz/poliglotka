/* Leon – kremowy golden retriever, przewodnik po kursie. Rysunek wektorowy, bez zewnętrznych plików. */
(function () {
  const EARS = '<g class="ears"><path class="ear l" d="M28 34 C10 40 8 70 16 86 C20 94 30 92 33 84 C36 70 38 52 40 40 Z" fill="#D8AD70"/>' +
    '<path class="ear r" d="M92 34 C110 40 112 70 104 86 C100 94 90 92 87 84 C84 70 82 52 80 40 Z" fill="#D8AD70"/>' +
    '<path d="M18 62 q-3 8 0 16 M102 62 q3 8 0 16" stroke="#C4935A" stroke-width="1.5" fill="none"/></g>';
  const BODY = '<path d="M24 104 C30 88 40 84 60 84 C80 84 90 88 96 104 C80 112 40 112 24 104 Z" fill="#EFD6A8"/>' +
    '<ellipse cx="60" cy="54" rx="34" ry="33" fill="#EFD6A8"/><ellipse cx="60" cy="38" rx="18" ry="13" fill="#F6E5C6"/>' +
    '<ellipse cx="60" cy="74" rx="21" ry="16" fill="#F8EBD3"/><ellipse cx="60" cy="88" rx="10" ry="4.5" fill="#B9AEA2"/>';
  const EYES_OPEN = '<path d="M39 46 q6 -4 12 -1 M69 45 q6 -3 12 1" stroke="#C99B60" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
    '<g class="eyes"><ellipse cx="46" cy="53" rx="4" ry="3.6" fill="#3B2418"/><ellipse cx="74" cy="53" rx="4" ry="3.6" fill="#3B2418"/>' +
    '<circle cx="47.3" cy="51.8" r="1.2" fill="#fff"/><circle cx="75.3" cy="51.8" r="1.2" fill="#fff"/></g>';
  const EYES_CLOSED = '<path d="M41 54 q5 4 10 0 M69 54 q5 4 10 0" stroke="#3B2418" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
  const NOSE = '<ellipse cx="60" cy="67" rx="10" ry="7.5" fill="#4A3532"/><ellipse cx="57" cy="64.5" rx="3" ry="1.6" fill="#6E5450"/>';
  const SMILE = '<path d="M60 74 v3" stroke="#2A201C" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M44 78 q16 12 32 0" stroke="#2A201C" stroke-width="2.6" fill="none" stroke-linecap="round"/><path class="tongue" d="M53 81 q7 11 14 0 z" fill="#E58C98"/>';
  const CALM = '<path d="M50 80 q10 4 20 0" stroke="#2A201C" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
  const TOY = '<svg class="toy" viewBox="0 0 60 50" aria-hidden="true"><ellipse cx="22" cy="25" rx="20" ry="19" fill="#E3CC2E"/>' +
    '<path d="M32 9 L56 18 Q60 25 56 32 L32 41 Z" fill="#fff"/><path d="M36 11 L40 13 L40 37 L36 39 Z M44 14 L48 15.5 L48 34.5 L44 36 Z M52 17 L55 18 L55 32 L52 33 Z" fill="#D9372E"/>' +
    '<rect x="30" y="7" width="6" height="36" rx="2" fill="#D9372E"/></svg>';

  /* mood: happy | tilt | sleep | toy | cheer */
  function html(mood, size) {
    mood = mood || 'happy'; size = size || 80;
    const sleep = mood === 'sleep';
    const face = '<svg class="leon-svg" viewBox="0 0 120 120" width="' + size + '" height="' + size + '" aria-hidden="true">' +
      EARS + BODY + (sleep ? EYES_CLOSED : EYES_OPEN) + NOSE + (sleep ? CALM : SMILE) + '</svg>';
    return '<span class="leon ' + mood + '" style="--s:' + size + 'px" role="img" aria-label="Leon">' + face +
      (mood === 'toy' || mood === 'cheer' ? TOY : '') + (sleep ? '<span class="zzz" aria-hidden="true">z<b>z</b><i>z</i></span>' : '') + '</span>';
  }
  function el(mood, size) { const t = document.createElement('template'); t.innerHTML = html(mood, size); return t.content.firstChild; }
  window.Leon = { html, el, TOY };
})();
