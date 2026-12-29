/* تدفّقان جديدان، كله على الجهاز: إعداد ولي الأمر، والمساعد الصوتي.
   مفيش سيرفر، مفيش مفاتيح، ومفيش أي حركة بتحصل لوحدها. */
(function () {
  'use strict';

  /* ═══════════ ١. خريطة الكلام → ملف ═══════════ */
  var NAMES = {
    blind: ['كفيف', 'الصفحة بتتقرا لوحدها'],
    'low-vision': ['ضعف بصر', 'خط كبير وتباين عالي'],
    motor: ['إعاقة حركية', 'أهداف كبيرة ومفتاح واحد'],
    deaf: ['أصم وضعيف سمع', 'ترجمة وإشارات بصرية'],
    dyslexia: ['ديسلكسيا', 'تباعد أوسع ومسطرة قراءة'],
    adhd: ['فرط الحركة وتشتت', 'خطوة واحدة في المرة'],
    autism: ['توحد', 'جدول واضح وتغيير مسبق'],
    speech: ['صعوبة كلام', 'لوحة نطق ورموز'],
    intellectual: ['إعاقة ذهنية', 'خطوات صغيرة وتكرار'],
    deafblind: ['أصم وكفيف', 'بريل ونص مكتوب'],
    dyscalculia: ['ديسكالكوليا', 'خط أرقام وأمثلة محسوسة'],
    fatigue: ['إرهاق وتعب سريع', 'أجزاء قصيرة وراحة'],
    standard: ['معياري', 'الشكل الأساسي']
  };
  var ORDER = ['blind', 'low-vision', 'motor', 'deaf', 'dyslexia', 'adhd', 'autism',
    'speech', 'intellectual', 'deafblind', 'dyscalculia', 'fatigue', 'standard'];

  var TEXT_RULES = [
    [/أصم.*كفيف|كفيف.*أصم|صمم.*بصر/, 'deafblind'],
    [/كفيف|مش بيشوف|مايشوفش|فقد البصر|أعمى|عمى/, 'blind'],
    [/ضعف نظر|نظره ضعيف|بيشوف بصعوبة|نظر ضعيف/, 'low-vision'],
    [/مش بيتحرك|مش قادر يمسك|شلل|إعاقة حركية|بيإيده|إيد واحدة/, 'motor'],
    [/مش بيسمع|أصم|صمم|زرع قوقعة|سمعه ضعيف/, 'deaf'],
    [/توحد|أوتيزم|بيرفض التغيير|بيزعل من التغيير|روتين/, 'autism'],
    [/حركة كتير|مش بيركز|تشتت|فرط الحركة|بيمل بسرعة/, 'adhd'],
    [/مش بيتكلم|كلامه مش مفهوم|تلعثم|لثغة|بيتكلم بصعوبة/, 'speech'],
    [/ديسلكسيا|مش بيعرف يقرا|الحروف بتتلخبط|بيقرا ببطء|قراءة/, 'dyslexia'],
    [/أرقام|رياضيات|حساب|ديسكالكوليا/, 'dyscalculia'],
    [/تعبان|إرهاق|مجهد|بيتعب بسرعة|بطيء/, 'fatigue'],
    [/إعاقة ذهنية|تعلّم بطيء|بطيء في الفهم|ذهني/, 'intellectual']
  ];

  var QUESTIONS = [
    { id: 'read', q: 'القراءة شكلها إيه؟', opts: [
      ['بيقرا عادي', null], ['الحروف بتتلخبط أو بطيء جدًا', 'dyslexia'],
      ['مش بيشوف الكلام كويس', 'low-vision'], ['لسه بيتعلم يقرا', 'intellectual']] },
    { id: 'move', q: 'الشاشة والحركة؟', opts: [
      ['عادي', null], ['بيمسك ويضغط بصعوبة', 'motor'],
      ['حركة كتير ومش بيركز', 'adhd'], ['بيتعب بسرعة', 'fatigue']] },
    { id: 'talk', q: 'السمع والكلام؟', opts: [
      ['عادي', null], ['سمعه ضعيف', 'deaf'],
      ['مش بيتكلم أو كلامه مش مفهوم', 'speech'], ['بيحب الروتين وبيزعل من التغيير', 'autism']] }
  ];

  var SETUP = [
    ['الخط', function (p) { document.documentElement.dataset.font = (p === 'dyslexia') ? 'dyslexic' : 'cairo'; }],
    ['الحجم', function (p) { document.documentElement.style.setProperty('--ui-scale', SCALE[p] || 1); }],
    ['التباين', function (p) { document.documentElement.dataset.contrast = (p === 'low-vision' || p === 'deafblind') ? 'high' : 'normal'; }],
    ['طريقة التنقل', function (p) { document.documentElement.dataset.density = (p === 'motor' || p === 'adhd') ? 'airy' : 'normal'; }],
    ['الصوت', function (p) { document.documentElement.dataset.audio = (p === 'blind' || p === 'deafblind') ? 'on' : 'off'; }],
    ['شكل الدرس', function (p) { document.documentElement.dataset.profile = p; }]
  ];
  var SCALE = { blind: 1.12, 'low-vision': 1.45, motor: 1.35, deaf: 1.2, dyslexia: 1.15,
    adhd: 1.05, autism: 1.1, speech: 1.18, intellectual: 1.35, deafblind: 1.4,
    dyscalculia: 1.15, fatigue: 1.25, standard: 1 };

  function pick(text, answers) {
    var score = {};
    ORDER.forEach(function (p) { score[p] = 0; });
    var t = (text || '').replace(/[\u064B-\u065F]/g, '');
    TEXT_RULES.forEach(function (r) { if (r[0].test(t)) { score[r[1]] += 3; } });
    answers.forEach(function (a) { if (a && score[a] != null) { score[a] += 2; } });
    var best = 'standard';
    ORDER.forEach(function (p) { if (score[p] > score[best]) { best = p; } });
    return { id: best, score: score[best] };
  }

  /* ═══════════ ٢. الصوت ═══════════ */
  var voice = null;
  function arVoice() {
    if (voice) return voice;
    if (!window.speechSynthesis) return null;
    var vs = window.speechSynthesis.getVoices() || [];
    voice = vs.filter(function (v) { return /^ar/i.test(v.lang); })[0] || null;
    return voice;
  }
  function say(text, cb) {
    if (!window.speechSynthesis) { if (cb) cb(); return; }
    try { window.speechSynthesis.cancel(); } catch (e) {}
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'ar-EG';
    var v = arVoice(); if (v) u.voice = v;
    u.rate = 0.95;
    if (cb) u.onend = cb;
    try { window.speechSynthesis.speak(u); } catch (e) {}
  }
  if (window.speechSynthesis) {
    try { window.speechSynthesis.onvoiceschanged = function () { voice = null; arVoice(); }; } catch (e) {}
  }

  /* ═══════════ ٣. إعداد ولي الأمر ═══════════ */
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  var onb = null, onbState = null;

  function buildOnb() {
    var wrap = el('div', 'sheet');
    wrap.id = 'onbSheet';
    wrap.hidden = true;
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-label', 'إعداد المنصة لابنك');
    var box = el('div', 'sheet-box');
    box.innerHTML =
      '<div class="sheet-head"><h2>إعداد المنصة لابنك</h2>' +
      '<button class="sheet-x" type="button" aria-label="إغلاق">\u00D7</button></div>' +
      '<div class="onb-body"></div>';
    wrap.appendChild(box);
    document.body.appendChild(wrap);
    wrap.querySelector('.sheet-x').addEventListener('click', closeOnb);
    wrap.addEventListener('click', function (e) { if (e.target === wrap) closeOnb(); });
    return wrap;
  }

  function openOnb() {
    if (!onb) onb = buildOnb();
    onbState = { step: 1, text: '', answers: [null, null, null], profile: null };
    onb.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    renderOnb();
  }
  function closeOnb() {
    if (onb) onb.hidden = true;
    document.documentElement.style.overflow = '';
  }

  function sayStep(text) {
    if (window.announce) { try { window.announce(text); } catch (e) {} }
  }

  function renderOnb() {
    var body = onb.querySelector('.onb-body');
    var s = onbState;

    if (s.step === 1) {
      body.innerHTML =
        '<label for="onbText">احكيلنا بالكلام العادي، إيه اللي بيحصل مع ابنك؟</label>' +
        '<textarea id="onbText" placeholder="مثال: ابني في ثانية إعدادي، بيقرا ببطء شديد والحروف بتتلخبط معاه."></textarea>' +
        '<div class="chips-row">' +
        ['مش بيعرف يقرا كويس', 'بيشوف بصعوبة', 'بيمسك الحاجات بصعوبة', 'مش بيسمع كويس', 'حركة كتير ومش بيركز']
          .map(function (t) { return '<button type="button" data-fill="' + t + '">' + t + '</button>'; }).join('') +
        '</div>' +
        '<div class="sheet-foot"><button class="btn btn-brand" id="onbNext" type="button">التالي</button></div>';
      var ta = body.querySelector('#onbText');
      ta.value = s.text;
      ta.addEventListener('input', function () { s.text = ta.value; });
      body.querySelectorAll('[data-fill]').forEach(function (b) {
        b.addEventListener('click', function () {
          ta.value = (ta.value ? ta.value + ' ' : '') + b.dataset.fill;
          s.text = ta.value; ta.focus();
        });
      });
      body.querySelector('#onbNext').addEventListener('click', function () {
        s.text = ta.value.trim();
        s.step = 2; renderOnb();
      });
      setTimeout(function () { ta.focus(); }, 60);
      sayStep('الخطوة الأولى. احكيلنا بالكلام العادي إيه اللي بيحصل مع ابنك.');
      return;
    }

    if (s.step === 2) {
      body.innerHTML = QUESTIONS.map(function (q, i) {
        return '<div class="q"><p>' + q.q + '</p><div class="opts">' +
          q.opts.map(function (o) {
            return '<button class="opt-btn" type="button" data-q="' + i + '" data-v="' + (o[1] || '') + '" ' +
              'aria-pressed="' + (s.answers[i] === o[1] ? 'true' : 'false') + '">' + o[0] + '</button>';
          }).join('') + '</div></div>';
      }).join('') +
        '<div class="sheet-foot"><button class="btn" id="onbBack" type="button">رجوع</button>' +
        '<button class="btn btn-brand" id="onbNext" type="button">كمّل</button></div>';
      body.querySelectorAll('[data-q]').forEach(function (b) {
        b.addEventListener('click', function () {
          s.answers[+b.dataset.q] = b.dataset.v || null;
          renderOnb();
        });
      });
      sayStep('الخطوة التانية. تلات أسئلة قصيرة: القراءة، والشاشة والحركة، والسمع والكلام.');
      body.querySelector('#onbBack').addEventListener('click', function () { s.step = 1; renderOnb(); });
      body.querySelector('#onbNext').addEventListener('click', function () { s.step = 3; renderOnb(); });
      return;
    }

    if (s.step === 3) {
      var r = pick(s.text, s.answers);
      s.profile = r.id;
      var nm = NAMES[r.id];
      body.innerHTML =
        '<div class="onb-read">فهمت إن اللي بيأثر في تعلّم ابنك هو <b>' + nm[0] + '</b>، ' +
        'وده قريب من ملف <b>' + nm[0] + '</b> في المنصة: ' + nm[1] + '.<br>' +
        'الملف بيغيّر الخط والحجم والتباين وطريقة التنقل والصوت وشكل الدرس. صح كده؟</div>' +
        '<div class="q"><p>لو مش مضبوط، اختار بنفسك:</p><div class="opts">' +
        ORDER.map(function (p) {
          return '<button class="opt-btn" type="button" data-p="' + p + '" aria-pressed="' + (p === s.profile ? 'true' : 'false') + '">' +
            NAMES[p][0] + ' — ' + NAMES[p][1] + '</button>';
        }).join('') + '</div></div>' +
        '<div class="sheet-foot"><button class="btn" id="onbBack" type="button">رجوع</button>' +
        '<button class="btn btn-brand" id="onbNext" type="button">صح، جهّز المنصة</button></div>';
      sayStep('فهمت إن الملف المناسب هو ' + nm[0] + '. لو مش مضبوط اختار من القائمة.');
      body.querySelectorAll('[data-p]').forEach(function (b) {
        b.addEventListener('click', function () { s.profile = b.dataset.p; renderOnb(); });
      });
      body.querySelector('#onbBack').addEventListener('click', function () { s.step = 2; renderOnb(); });
      body.querySelector('#onbNext').addEventListener('click', function () { s.step = 4; renderOnb(); runSetup(); });
      return;
    }

    if (s.step === 4) {
      body.innerHTML =
        '<p class="onb-read" style="margin:0 0 .2rem">بنجهّز المنصة على مقاس <b>' + NAMES[s.profile][0] + '</b>…</p>' +
        '<ul class="setup-list">' + SETUP.map(function (x, i) {
          return '<li data-i="' + i + '"><span class="tick" aria-hidden="true">✓</span><span>' + x[0] + '</span></li>';
        }).join('') + '</ul>' +
        '<div class="sheet-foot"><button class="btn btn-brand" id="onbEnter" type="button" disabled>استنى ثانية…</button></div>';
      sayStep('بنجهّز المنصة على مقاس ' + NAMES[s.profile][0] + ': الخط، والحجم، والتباين، وطريقة التنقل، والصوت، وشكل الدرس.');
      return;
    }

    body.innerHTML =
      '<div class="onb-read">المنصة جاهزة على ملف <b>' + NAMES[s.profile][0] + '</b>. ' +
      'الملف محفوظ على الجهاز ده، مفيش حساب على سيرفر، وتقدر تغيّره في أي وقت من فوق.</div>' +
      '<div class="sheet-foot"><button class="btn btn-brand" id="onbGo" type="button">ادخل للمنصة</button></div>';
    sayStep('المنصة جاهزة على ملف ' + NAMES[s.profile][0] + '. الملف محفوظ على الجهاز ده، وتقدر تغيّره في أي وقت.');
    body.querySelector('#onbGo').addEventListener('click', function () {
      try {
        localStorage.setItem('ata.profile', s.profile);
        var u = { blind: 'u-s1', 'low-vision': 'u-s2', motor: 'u-s2', deaf: 'u-s1', dyslexia: 'u-s3',
          adhd: 'u-s4', autism: 'u-s1', speech: 'u-s3', intellectual: 'u-s4', deafblind: 'u-s1',
          dyscalculia: 'u-s4', fatigue: 'u-s3', standard: 'u-s1' }[s.profile] || 'u-s1';
        localStorage.setItem('ata.user', u);
      } catch (e) {}
      location.hash = '#/home';
      location.reload();
    });
  }

  function runSetup() {
    var s = onbState;
    var list = onb.querySelectorAll('.setup-list li');
    var i = 0;
    (function step() {
      if (i >= SETUP.length) {
        var btn = onb.querySelector('#onbEnter');
        if (btn) {
          btn.disabled = false;
          btn.textContent = 'كمّل';
          btn.addEventListener('click', function () { s.step = 5; renderOnb(); });
        }
        return;
      }
      try { SETUP[i][1](s.profile); } catch (e) {}
      if (list[i]) list[i].classList.add('done');
      i += 1;
      setTimeout(step, 420);
    })();
  }

  /* ═══════════ ٤. المساعد الصوتي ═══════════ */
  var talk = null, rec = null, listening = false, aim = false, aimBar = null;

  function buildTalk() {
    var w = el('div', 'talk');
    w.id = 'talkScreen';
    w.hidden = true;
    w.setAttribute('role', 'dialog');
    w.setAttribute('aria-modal', 'true');
    w.setAttribute('aria-label', 'المساعد الصوتي');
    w.innerHTML =
      '<div class="talk-head"><h2>كلّم المساعد</h2>' +
      '<button class="talk-close" type="button" aria-label="إغلاق">\u00D7</button></div>' +
      '<div class="talk-mid">' +
      '<button class="ptt" id="pttBtn" type="button"><span aria-hidden="true">🎙️</span><span>اضغط واتكلم</span><small>سيب لما تخلص</small></button>' +
      '<p class="talk-state" id="talkState">جاهز. اضغط الزرار واتكلم.</p>' +
      '<div class="talk-log" id="talkLog" aria-live="polite"><p class="talk-note">الردود بتيجي من محتوى الدرس اللي على الصفحة.</p></div>' +
      '</div>' +
      '<div class="talk-foot">' +
      '<div class="talk-fallback" id="talkFallback" hidden>' +
      '<label for="talkInput" class="sr-only">اكتب سؤالك</label>' +
      '<input id="talkInput" type="text" placeholder="اكتب سؤالك هنا" autocomplete="off">' +
      '<div class="talk-row"><button class="btn" id="talkSend" type="button">ابعت</button></div>' +
      '</div>' +
      '<div class="talk-row"><button class="btn" id="talkAim" type="button" aria-pressed="false">أشِر على حاجة في الدرس</button></div>' +
      '</div>';
    document.body.appendChild(w);
    w.querySelector('.talk-close').addEventListener('click', closeTalk);
    var ptt = w.querySelector('#pttBtn');
    ptt.addEventListener('click', toggleListen);
    w.querySelector('#talkSend').addEventListener('click', function () {
      var i = w.querySelector('#talkInput');
      if (i.value.trim()) { ask(i.value.trim()); i.value = ''; }
    });
    w.querySelector('#talkInput').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); w.querySelector('#talkSend').click(); }
    });
    w.querySelector('#talkAim').addEventListener('click', startAim);
    return w;
  }

  function openTalk() {
    if (!talk) talk = buildTalk();
    talk.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    setupRecognition();
    if (window.announce) { try { window.announce('شاشة المساعد الصوتي. اضغط الزرار واتكلم، أو اكتب سؤالك تحت.'); } catch (e) {} }
    var st = talk.querySelector('#talkState');
    if (talk.querySelector('#talkFallback').hidden) {
      st.textContent = 'اضغط الزرار واتكلم، أو اكتب سؤالك تحت.';
    }
    setTimeout(function () { talk.querySelector('#pttBtn').focus(); }, 60);
  }
  function closeTalk() {
    if (talk) talk.hidden = true;
    document.documentElement.style.overflow = '';
    try { if (rec && listening) rec.stop(); } catch (e) {}
    listening = false;
    try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {}
  }

  function setupRecognition() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    var fb = talk.querySelector('#talkFallback');
    var ptt = talk.querySelector('#pttBtn');
    if (!SR) {
      fb.hidden = false;
      ptt.disabled = true;
      ptt.setAttribute('aria-disabled', 'true');
      ptt.querySelector('span:nth-child(2)').textContent = 'الصوت مش متاح هنا';
      talk.querySelector('#talkState').textContent =
        'الكتابة شغالة على الجهاز ده، والرد بيتقال بصوت. اكتب سؤالك تحت.';
      return;
    }
    if (rec) return;
    rec = new SR();
    rec.lang = 'ar-EG';
    rec.interimResults = true;
    rec.continuous = false;
    rec.onstart = function () {
      listening = true;
      ptt.classList.add('is-listening');
      talk.querySelector('#talkState').textContent = 'بسمعك… سيب الزرار لما تخلص.';
    };
    rec.onresult = function (e) {
      var t = '';
      for (var i = 0; i < e.results.length; i++) { t += e.results[i][0].transcript; }
      talk.querySelector('#talkState').textContent = '«' + t + '»';
      if (e.results[e.results.length - 1].isFinal) { ask(t); }
    };
    rec.onerror = function (ev) {
      listening = false;
      ptt.classList.remove('is-listening');
      fb.hidden = false;
      talk.querySelector('#talkState').textContent =
        'التعرّف على الصوت مش متاح (' + (ev.error || 'خطأ') + '). اكتب سؤالك تحت والرد هيطلع بصوت.';
    };
    rec.onend = function () {
      listening = false;
      ptt.classList.remove('is-listening');
    };
  }

  var watch = 0;
  function showFallback(msg) {
    talk.querySelector('#talkFallback').hidden = false;
    talk.querySelector('#talkState').textContent = msg;
    talk.querySelector('#pttBtn').classList.remove('is-listening');
    try { if (rec) rec.stop(); } catch (e) {}
  }
  function toggleListen() {
    if (!rec) return;
    if (listening) { try { rec.stop(); } catch (e) {} clearTimeout(watch); return; }
    try { rec.start(); } catch (e) {
      showFallback('مش قادر أفتح المايك. اكتب سؤالك تحت والرد هيطلع بصوت.');
      return;
    }
    clearTimeout(watch);
    watch = setTimeout(function () {
      if (!listening) return;
      var got = talk.querySelector('#talkState').textContent || '';
      if (got.indexOf('\u00AB') === -1) {
        showFallback('مفيش صوت وصل من المايك. اكتب سؤالك تحت والرد هيطلع بصوت.');
      }
    }, 6000);
  }

  function lessonText() {
    var main = document.getElementById('main') || document.body;
    var secs = main.querySelectorAll('.sec, .card, p, li, h2, h3');
    var out = [];
    secs.forEach(function (n) {
      var t = (n.innerText || '').trim();
      if (t.length > 30) out.push(t);
    });
    return out;
  }

  function stopWords() {
    return /^(من|في|على|عن|إيه|ايه|هو|هي|اللي|التي|الذي|يعني|إزاي|ازاي|ليه|هل|و|أو|او|ده|دي|دا|كده|كدا|ممكن|أنا|انا|عايز|عاوز)$/;
  }

  function answerFor(q) {
    var toks = (q || '').replace(/[^\u0621-\u064A\s]/g, ' ').split(/\s+/)
      .filter(function (w) { return w.length > 2 && !stopWords().test(w); });
    if (!toks.length) return null;
    var best = null, bestScore = 0;
    lessonText().forEach(function (t) {
      var s = 0;
      toks.forEach(function (w) { if (t.indexOf(w) !== -1) s += 1; });
      if (s > bestScore) { bestScore = s; best = t; }
    });
    if (!best || bestScore < 1) return null;
    var sentences = best.split(/(?<=[.!؟])\s+/).filter(function (x) { return x.length > 15; });
    return sentences.slice(0, 2).join(' ') || best.slice(0, 220);
  }

  function ask(q) {
    var log = talk.querySelector('#talkLog');
    var st = talk.querySelector('#talkState');
    var a = answerFor(q);
    var reply = a ? ('الدرس بيقول: ' + a) : 'الدرس اللي قدامك مش بيغطي الحاجة دي، ومش هخترع معلومة. جرّب تسأل عن جزء تاني من الدرس.';
    log.innerHTML = '<p class="q">' + q.replace(/[<>]/g, '') + '</p><p>' + reply.replace(/[<>]/g, '') + '</p>';
    st.textContent = 'برد عليك…';
    say(reply, function () { st.textContent = 'خلّصت. اسأل تاني أو اقفل.'; });
  }

  function startAim() {
    aim = true;
    closeTalk();
    if (!aimBar) {
      aimBar = el('div', 'aim-bar');
      aimBar.innerHTML = '<span>وضع الإشارة شغّال — المس أي فقرة وأنا أشرحها.</span>' +
        '<button class="btn" type="button">إيقاف</button>';
      aimBar.querySelector('button').addEventListener('click', stopAim);
      document.body.appendChild(aimBar);
    }
    aimBar.hidden = false;
    document.addEventListener('click', aimClick, true);
  }
  function stopAim() {
    aim = false;
    if (aimBar) aimBar.hidden = true;
    document.removeEventListener('click', aimClick, true);
    document.querySelectorAll('.aim-target').forEach(function (n) { n.classList.remove('aim-target'); });
  }
  function aimClick(e) {
    var t = e.target.closest && (e.target.closest('#main p, #main li, #main h2, #main h3') ||
      e.target.closest('#main .sec, #main .card'));
    if (!t || !aim) return;
    e.preventDefault();
    e.stopPropagation();
    document.querySelectorAll('.aim-target').forEach(function (n) { n.classList.remove('aim-target'); });
    t.classList.add('aim-target');
    var txt = (t.innerText || '').trim().slice(0, 260);
    say('الحتة دي بتقول: ' + txt);
    if (aimBar) aimBar.querySelector('span').textContent = 'أشرت على فقرة. المس غيرها أو اقفل الوضع.';
  }

  /* ═══════════ ٥. الحقن في الصفحة ═══════════ */
  function addCta() {
    var main = document.getElementById('main');
    if (!main || document.getElementById('onbCta')) return;
    if (document.querySelector('.onb-cta')) return;
    var isLanding = !location.hash || location.hash === '#/' || location.hash === '#/profile';
    if (!isLanding) return;
    if (!main.querySelector('.pick-card')) return;
    var sec = el('section', 'onb-cta');
    sec.id = 'onbCta';
    sec.innerHTML = '<div><h2>مش عارف تبدأ منين؟</h2>' +
      '<p>احكيلنا بالكلام العادي عن ابنك، وإحنا نجهّز المنصة على مقاسه في خطوات قليلة.</p></div>' +
      '<button class="btn" id="onbOpen" type="button">احكيلنا عن ابنك</button>';
    main.insertBefore(sec, main.firstChild);
    sec.querySelector('#onbOpen').addEventListener('click', openOnb);
  }

  function addFab() {
    var hasProfile = !!document.documentElement.dataset.profile &&
      document.documentElement.dataset.profile !== 'standard';
    var onStudentSide = /#\/(home|lesson)/.test(location.hash || '') || hasProfile;
    var main = document.getElementById('main');
    var bar = document.getElementById('talkBar');
    if (!onStudentSide || !main) { if (bar) bar.remove(); return; }
    if (bar) return;
    bar = el('div', 'talk-bar');
    bar.id = 'talkBar';
    var btn = el('button', 'btn btn-brand', '<span aria-hidden="true">🎙️</span><span>كلّم المساعد</span>');
    btn.id = 'talkFab';
    btn.type = 'button';
    btn.addEventListener('click', openTalk);
    bar.appendChild(btn);
    main.insertBefore(bar, main.firstChild);
  }

  function refresh() { addCta(); addFab(); }

  document.addEventListener('DOMContentLoaded', function () {
    refresh();
    var main = document.getElementById('main');
    if (main) {
      new MutationObserver(function () { setTimeout(refresh, 30); })
        .observe(main, { childList: true, subtree: false });
    }
    window.addEventListener('hashchange', function () { setTimeout(refresh, 60); });
  });
})();
