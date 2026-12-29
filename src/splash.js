/* شاشة الافتتاح: مرة واحدة في الجلسة، مفيش مؤقت غير التلاشي،
   وأي لمسة أو زرار بيخطيها فورًا. مخفية عن قارئ الشاشة. */
(function () {
  'use strict';
  var KEY = 'ata.splash.v1';
  var el = document.getElementById('splash');
  if (!el) return;

  var seen = false;
  try { seen = sessionStorage.getItem(KEY) === '1'; } catch (e) {}
  if (seen) { if (el.parentNode) el.parentNode.removeChild(el); return; }
  try { sessionStorage.setItem(KEY, '1'); } catch (e) {}

  var root = document.documentElement;
  var reduced = false;
  try { reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  if (root.dataset.motion === 'none') reduced = true;

  var done = false, timer = 0;

  function remove() { if (el.parentNode) el.parentNode.removeChild(el); }

  function finish() {
    if (done) return;
    done = true;
    clearTimeout(timer);
    window.removeEventListener('keydown', onKey, true);
    window.removeEventListener('pointerdown', onSkip, true);
    el.classList.add('out');
    if (reduced) { remove(); return; }
    setTimeout(remove, 420);
  }

  function onKey() { finish(); }
  function onSkip() { finish(); }

  window.addEventListener('keydown', onKey, true);
  window.addEventListener('pointerdown', onSkip, true);

  /* حركة عادية: ثبات قصير وبعدها تلاشي (حوالي ١.٥ ثانية إجمالًا).
     حركة أقل: ثبات أقصر بكتير وبعدها إزالة فورية من غير تلاشي. */
  timer = setTimeout(finish, reduced ? 350 : 1050);
})();
