/* ═══════════════════════════════════════════════════════════════
   AI Teacher — طبقة v2: المسرح ثلاثي الأبعاد، صفحة أولياء الأمور،
   الميل بالمؤشر، وظهور الأقسام. كلها بتحترم تقليل الحركة.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = n => (window.fmt ? window.fmt(n) : String(n));
  const root = document.documentElement;
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches || root.dataset.motion === 'none';

  /* ── المسرح ثلاثي الأبعاد: مبني بالكامل بـ CSS، مفيش صور ── */
  function stageHTML() {
    return `
      <div class="stage" aria-hidden="true">
        <div class="stage-beam"></div>
        <div class="stage-stack">
          <div class="slab s-lab">
            <span class="p-tag">أحياء</span>
            <strong>الخلية ومكوّناتها</strong>
            <div class="p-bar"><i style="width:62%"></i></div>
            <span class="p-meta">٤ أجزاء · ١٢ دقيقة</span>
          </div>
          <div class="slab s-quiz">
            <span class="p-tag">اختبار قصير</span>
            <strong>إيه وظيفة الغشاء البلازمي؟</strong>
            <div class="p-opt ok"><span>تنظيم الدخول والخروج</span><span aria-hidden="true">✓</span></div>
            <div class="p-opt"><span>إنتاج الطاقة</span><span aria-hidden="true">•</span></div>
          </div>
          <div class="slab s-aud">
            <div class="p-wave"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
            <span class="p-meta">الدرس بيتقرا بصوت عالي</span>
          </div>
        </div>
      </div>`;
  }

  function heroHTML(o) {
    return `
      <section class="hero3d">
        <div class="hero-copy">
          <span class="kicker">${esc(o.eyebrow)}</span>
          <h1>${esc(o.title)}</h1>
          <p class="hero-lede">${esc(o.lede)}</p>
          <div class="hero-cta">${o.cta}</div>
          <ul class="hero-facts">${o.facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
        </div>
        ${stageHTML()}
      </section>`;
  }

  const platformHref = () => (window.S && window.S.profileId ? '#/home' : '#/profile');

  /* ── ١. شاشة اختيار الملف: مسرح + شبكة الملفات ── */
  window.viewProfilePicker = function () {
    const S = window.S;
    const cards = window.ATA_PROFILES.map(p => `
      <button class="pick-card" type="button" data-profile="${p.id}" aria-pressed="${S.profileId === p.id}">
        <span class="head"><span class="glyph" aria-hidden="true">${p.glyph}</span>
        <span class="name">${esc(p.name)}</span></span>
        <span class="tag">${esc(p.tag)}</span>
        <span class="sum">${esc(p.summary)}</span>
      </button>`).join('');
    const nP = window.ATA_PROFILES.length - 1;
    return `
      ${heroHTML({
        eyebrow: 'منصة تعليمية للطلاب ذوي الإعاقة فقط',
        title: 'منصة تعلّم على\u00A0قد كل طالب',
        lede: 'منصة واحدة مش للكل: الطالب بيختار ملف إعاقته، فالمنصة كلها بتتغيّر — الخط والحجم والتباين، التنقل، الصوت، وشكل الدرس.',
        cta: `<a class="btn btn-primary" href="#pickStart">اختار ملفك</a>
              <a class="btn" href="#/parents">لأولياء الأمور <span aria-hidden="true">←</span></a>`,
        facts: [`${fmt(nP)} ملف إعاقة`, 'دروس واختبارات', 'من غير حساب', 'عربي أولًا']
      })}
      <div id="pickStart" style="scroll-margin-top:6rem">
        <h2 class="sec-title">إيه الإعاقة اللي بتأثر في تعلّمك؟</h2>
        <p class="sec-lede">كل ملف بيغيّر المنصة كلها، مش لونه بس. تقدر تغيّره في أي وقت من فوق.</p>
        <div class="pick" role="group" aria-label="ملفات الإعاقة">${cards}</div>
        <p class="small muted" style="margin-top:1rem">مفيش ملف يناسبك؟ اختار «من غير إعاقة محددة» وكمّل عادي.</p>
      </div>`;
  };

  /* ── ٢. صفحة أولياء الأمور ── */
  function videoCard(v, wide) {
    const caps = (v.captions || []).map(c => `<li>${esc(c)}</li>`).join('');
    return `
      <figure class="vcard${wide ? ' wide' : ''}">
        <video controls preload="none" playsinline poster="videos/${esc(v.id)}-poster.jpg?v=2"
               width="800" height="500" aria-label="${esc(v.title)}">
          <source src="videos/${esc(v.id)}.mp4?v=2" type="video/mp4">
        </video>
        <figcaption class="vbody">
          <h3><span class="vnum" aria-hidden="true">${esc(v.n)}</span>${esc(v.title)}</h3>
          <p>${esc(v.desc)}</p>
          <details>
            <summary>النص الكامل للفيديو</summary>
            <ol>${caps}</ol>
          </details>
        </figcaption>
      </figure>`;
  }

  window.viewParents = function () {
    const S = window.S;
    const lessons = (S && S.lessons) || [];
    const nL = lessons.length;
    const nS = new Set(lessons.map(l => l.subject)).size;
    const vids = window.ATA_VIDEOS || [];
    const nP = window.ATA_PROFILES.length - 1;

    const videos = vids.length
      ? vids.map((v, i) => videoCard(v, i === 0)).join('')
      : `<p class="muted">الفيديوهات بتتجهّز.</p>`;

    return `
      <section class="hero3d">
        <div class="hero-copy">
          <span class="kicker">لأولياء الأمور</span>
          <h1>ابنك أو بنتك يتعلّم بمنصة بتتظبط على قدّهم</h1>
          <p class="hero-lede">المنصة دي للطلاب ذوي الإعاقة بس. الطالب بيختار ملف إعاقته، والمنصة كلها بتتغيّر على اختياره. الصفحة دي بتقولك إيه اللي بيوصله، وإزاي تختار الملف، وإيه اللي المنصة <strong>مش</strong> بتعمله.</p>
          <div class="hero-cta">
            <a class="btn btn-primary" href="${platformHref()}">افتح المنصة وجرّبها</a>
            <a class="btn" href="#videos">الفيديوهات <span aria-hidden="true">↓</span></a>
          </div>
          <ul class="hero-facts">
            <li>${fmt(nP)} ملف إعاقة</li>
            <li>${fmt(nL)} درس في ${fmt(nS)} مواد</li>
            <li>من غير حساب</li>
            <li>البيانات على الجهاز</li>
          </ul>
        </div>
        ${stageHTML()}
      </section>

      <h2 class="sec-title" id="videos" style="scroll-margin-top:6rem">فيديوهات الشرح</h2>
      <p class="sec-lede">تسجيل حقيقي للمنصة وهي شغّالة، والكلام مكتوب جوه الصورة نفسه. تحت كل فيديو النص الكامل مكتوب.</p>
      <div class="videos">${videos}</div>

      <h2 class="sec-title">إيه اللي بيوصل لطفلك؟</h2>
      <div class="grid">
        <article class="card"><h3>درس بيشرح ويبسّط ويختبر</h3>
          <p class="small muted">كل درس مقسّم أجزاء صغيرة، وفيه «اشرحلي» و«بسّط» و«خطوات» واختبار قصير في آخر الدرس.</p></article>
        <article class="card"><h3>تقدّم محفوظ على الجهاز</h3>
          <p class="small muted">المنصة بتسجّل الأجزاء اللي خلصت ونتيجة الاختبار، وتقدّمك بيظهر في كل درس.</p></article>
        <article class="card"><h3>أدوات حسب الملف</h3>
          <p class="small muted">قراءة صوتية، مسطرة قراءة، مفتاح واحد، تكبير، تباين عالي، ردود جاهزة، ونص برايل — كل واحدة بتظهر للملف اللي محتاجها.</p></article>
        <article class="card"><h3>لوحة للمدرّس وولي الأمر</h3>
          <p class="small muted">على نفس الجهاز: تقدّم الطلاب، نتيجة كل درس، وملاحظات المدرّس.</p></article>
      </div>

      <h2 class="sec-title">إزاي تختار الملف المناسب؟</h2>
      <p class="sec-lede">الملف مش تشخيص طبي. هو اختيار بسيط لشكل المنصة وطريقة استخدامها، وبيتغيّر في أي وقت.</p>
      <ol class="steps3">
        <li><span class="n" aria-hidden="true">١</span><div><strong>افتح المنصة</strong>واختار من الملفات الـ${fmt(nP)} اللي على أول صفحة.</div></li>
        <li><span class="n" aria-hidden="true">٢</span><div><strong>شوف الفرق</strong>الملف بيغيّر الخط والحجم والتباين، طريقة التنقل، الصوت، وشكل الدرس والاختبار.</div></li>
        <li><span class="n" aria-hidden="true">٣</span><div><strong>غيّره وقت ما تحب</strong>زر «تغيير الملف» فوق موجود في كل صفحة.</div></li>
        <li><span class="n" aria-hidden="true">٤</span><div><strong>محتار؟</strong>اختار «من غير إعاقة محددة» وكمّل عادي، وارجع غيّره بعدين.</div></li>
      </ol>

      <h2 class="sec-title">الحدود بصراحة</h2>
      <p class="sec-lede">الجزء ده مهم أكتر من أي حاجة في الصفحة. إحنا مش عايزينك تكتشف الحدود دي لوحدك بعدين.</p>
      <ul class="limits">
        <li><span class="ic" aria-hidden="true">!</span><div><strong>مفيش حساب ولا تسجيل دخول.</strong> كل البيانات (التقدّم، الملاحظات، الحسابات التجريبية) محفوظة على الجهاز نفسه. لو مسحت بيانات المتصفح أو غيّرت الجهاز، التقدّم بيروح ومفيش نسخة على سيرفر.</div></li>
        <li><span class="ic" aria-hidden="true">!</span><div><strong>المنصة مش بتشخّص.</strong> اختيار الملف بيغيّر شكل المنصة وطريقة استخدامها، ومش بديل عن تقييم من متخصص ولا عن خطة تعليمية فردية.</div></li>
        <li><span class="ic" aria-hidden="true">!</span><div><strong>مساعد الدرس مش ذكاء اصطناعي سحابي.</strong> بيشتغل على محتوى الدروس المحفوظة في المنصة نفسها، من غير إنترنت، وبيرد بالشرح والتبسيط والخطوات اللي متكتبة للدرس — مش بيفهم أي سؤال برا الدرس.</div></li>
        <li><span class="ic" aria-hidden="true">!</span><div><strong>القراءة الصوتية بتعتمد على الجهاز.</strong> لو مفيش صوت عربي متثبّت على الجهاز، المنصة بتقولك كده والنص مكتوب بدل الصوت.</div></li>
        <li><span class="ic" aria-hidden="true">!</span><div><strong>حسابات المدرّس وولي الأمر تجريبية.</strong> موجودة عشان تجرّب الشكل، وكلها على نفس الجهاز — مفيش مزامنة مع المدرسة ولا بين الأجهزة.</div></li>
        <li><span class="ic" aria-hidden="true">!</span><div><strong>المحتوى الحالي محدود.</strong> ${fmt(nL)} درس في ${fmt(nS)} مواد. دي نسخة شغّالة بتوضّح الفكرة، مش منهج كامل.</div></li>
        <li><span class="ic" aria-hidden="true">!</span><div><strong>مكان لغة الإشارة لسه فاضي.</strong> في الدروس مكان مخصّص لمقطع بلغة الإشارة المصرية، ومكتوب عليه إنه لسه مش متسجّل — مش هنحط فيديو وهمي.</div></li>
        <li><span class="ic" aria-hidden="true">!</span><div><strong>مش معتمدة رسميًا.</strong> المنصة مش تابعة لوزارة التربية والتعليم ولا أي جهة رسمية، ومفيش شهادات بتطلع منها.</div></li>
      </ul>

      <div class="card" style="margin-top:1.6rem">
        <h2 style="margin-top:0">جرّبها بنفسك</h2>
        <p class="muted">أسرع طريقة إنك تفهم المنصة إنك تفتحها وتختار ملف وتشوف الفرق.</p>
        <div class="hero-cta">
          <a class="btn btn-primary" href="${platformHref()}">افتح المنصة</a>
          <a class="btn" href="#/profile">شوف كل الملفات</a>
        </div>
        <p class="small muted" style="margin-top:.9rem">المنصة مشروع طالب: أحمد إبراهيم الرحال — الصف الثاني بكالوريا، القاهرة.</p>
      </div>`;
  };

  /* ── ٣. تنقّل: تحديد الصفحة الحالية ── */
  function syncNav() {
    const v = (window.S && window.S.view) || '';
    $$('.mainnav a').forEach(a => {
      const on = (a.dataset.nav === 'parents' && v === 'parents') ||
                 (a.dataset.nav === 'home' && v !== 'parents');
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }

  /* ── ٤. الميل بالمؤشر + ظهور الأقسام ── */
  let raf = 0;
  function bindTilt() {
    if (reduced() || !window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    const stage = $('.stage');
    if (stage && !stage.dataset.bound) {
      stage.dataset.bound = '1';
      const inner = stage.querySelector('.stage-inner');
      stage.addEventListener('pointermove', e => {
        const r = stage.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - .5;
        const ny = (e.clientY - r.top) / r.height - .5;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          inner.style.setProperty('--tx', (nx * 10).toFixed(2) + 'deg');
          inner.style.setProperty('--ty', (-ny * 8).toFixed(2) + 'deg');
        });
      });
      stage.addEventListener('pointerleave', () => {
        inner.style.setProperty('--tx', '0deg'); inner.style.setProperty('--ty', '0deg');
      });
    }
    $$('.pick-card').forEach(c => {
      if (c.dataset.bound) return; c.dataset.bound = '1';
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - .5;
        const ny = (e.clientY - r.top) / r.height - .5;
        c.style.setProperty('--ry', (nx * 6).toFixed(2) + 'deg');
        c.style.setProperty('--rx', (-ny * 5).toFixed(2) + 'deg');
      });
      c.addEventListener('pointerleave', () => { c.style.setProperty('--ry', '0deg'); c.style.setProperty('--rx', '0deg'); });
    });
  }

  let io = null;
  function bindReveal() {
    if (reduced() || !('IntersectionObserver' in window)) return;
    root.classList.add('js-reveal');
    if (!io) io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('main > *').forEach(el => {
      if (el.classList.contains('hero3d') || el.classList.contains('p-hero')) return;
      el.classList.add('reveal');
      io.observe(el);
    });
  }

  /* ── ٥. شريط الوصول: زرار «المزيد» على الموبايل ── */
  function buildA11yMore() {
    const wrap = $('.a11ybar .wrap');
    if (!wrap || $('#btnA11yMore')) return;
    const extra = document.createElement('span');
    extra.className = 'more'; extra.id = 'a11yMore';
    ['#btnScan', '#btnZoom', '#ttsStatus'].forEach(sel => { const el = $(sel); if (el) extra.appendChild(el); });
    const btn = document.createElement('button');
    btn.className = 'btn btn-sm'; btn.id = 'btnA11yMore'; btn.type = 'button';
    btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'a11yMore');
    btn.innerHTML = '<span aria-hidden="true">⋯</span> المزيد';
    const mobile = window.matchMedia('(max-width:720px)').matches;
    if (mobile) extra.setAttribute('hidden', '');
    btn.addEventListener('click', () => {
      const opening = extra.hasAttribute('hidden');
      if (opening) extra.removeAttribute('hidden'); else extra.setAttribute('hidden', '');
      btn.setAttribute('aria-expanded', String(opening));
      window.announce(opening ? 'ظهرت أدوات إضافية' : 'اتخفت الأدوات الإضافية');
    });
    wrap.appendChild(btn);
    wrap.appendChild(extra);
  }

  /* ── ٦. بعد كل رسم ── */
  const prevAfter = window.afterRender;
  window.afterRender = function () {
    if (typeof prevAfter === 'function') prevAfter();
    syncNav();
    if (window.__glInit) window.__glInit();
    bindTilt();
    bindReveal();
    const main = $('#main');
    if (main && !reduced()) {
      main.classList.remove('page-in');
      void main.offsetWidth;
      main.classList.add('page-in');
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    buildA11yMore();
    syncNav();
  });
})();
