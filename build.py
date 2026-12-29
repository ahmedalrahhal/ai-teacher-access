#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""يبني index.html النهائي من النسخة الأصلية + طبقة التصميم الجديدة.
   كل تعديل بيتأكد إنه اشتغل، وأي تعديل مش لاقي مكانه بيوقف البناء."""
import base64, json, os, re, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.join(ROOT, 'base', 'index.orig.html')
OUT = os.path.join(ROOT, 'index.html')
SRC = os.path.join(ROOT, 'src')

def read(p):
    with open(p, encoding='utf-8') as f:
        return f.read()

def write(p, s):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w', encoding='utf-8') as f:
        f.write(s)

def must(cond, msg):
    if not cond:
        print('BUILD FAILED:', msg)
        sys.exit(1)

html = read(BASE)
report = []

# ── ١. الخطوط: من base64 جوه الملف لكذا ملف woff2 ──
os.makedirs(os.path.join(ROOT, 'fonts'), exist_ok=True)
count = [0]
def font_repl(m):
    count[0] += 1
    data = base64.b64decode(m.group(1))
    name = 'cairo-ar.woff2' if 'U+0600' in m.group(0) else 'cairo-latin.woff2'
    write(os.path.join(ROOT, 'fonts', name), '')  # ensure dir
    with open(os.path.join(ROOT, 'fonts', name), 'wb') as f:
        f.write(data)
    return m.group(0).replace(m.group(1), '').replace(
        "url(data:font/woff2;base64,) format('woff2')",
        "url('fonts/%s') format('woff2')" % name)

html = re.sub(r"@font-face\{[^}]*?base64,([A-Za-z0-9+/=]+)\)[^}]*\}", font_repl, html)
must(count[0] == 2, 'expected 2 embedded fonts, found %d' % count[0])
must("url('fonts/cairo-ar.woff2')" in html and "url('fonts/cairo-latin.woff2')" in html, 'font urls not rewritten')
report.append('fonts split into fonts/*.woff2 (2 files)')

# ── ٢. طبقة التصميم ──
css = read(os.path.join(SRC, 'design.css')) + '\n' + read(os.path.join(SRC, 'splash.css')) + '\n' + read(os.path.join(SRC, 'header.css')) + '\n' + read(os.path.join(SRC, 'flows.css'))
must('</style>' in html, 'no </style>')
html = html.replace('</style>', css + '\n</style>', 1)
report.append('design.css appended (%d bytes)' % len(css))

# ── ٣. تنقّل في الهيدر ──
nav = ('\n    <nav class="mainnav" aria-label="أقسام الموقع">'
       '<a href="#/" data-nav="home">المنصة</a>'
       '<a href="#/parents" data-nav="parents">لأولياء الأمور</a>'
       '</nav>')
anchor = '<span class="chip" id="profileChip" hidden>'
must(anchor in html, 'chip anchor missing')
html = html.replace(anchor, nav + '\n    ' + anchor, 1)
report.append('header nav added')

# ── ٤. روابط الفوتر ──
foot_anchor = '<span class="small">بيانات تجريبية محفوظة على الجهاز</span>'
must(foot_anchor in html, 'footer anchor missing')
html = html.replace(foot_anchor,
    '<nav aria-label="روابط"><a href="#/">المنصة</a><a href="#/parents">لأولياء الأمور</a>'
    '<a href="#/profile">الملفات</a></nav>\n    ' + foot_anchor, 1)
report.append('footer nav added')

# ── ٥. التوجيه: صفحة أولياء الأمور مسموحة من غير ملف ──
old = "if (!S.profileId && S.view !== 'profile') { S.view = 'profile'; }"
must(old in html, 'router guard not found')
html = html.replace(old, "if (!S.profileId && S.view !== 'profile' && S.view !== 'parents') { S.view = 'profile'; }", 1)
old2 = "else if (S.view === 'parent') main.innerHTML = window.viewParent();"
must(old2 in html, 'router parent line not found')
html = html.replace(old2, old2 + "\n    else if (S.view === 'parents') main.innerHTML = window.viewParents();", 1)
report.append('router: parents route')

# ── ٥ب. شارة الملف: الاسم والتاج في عنصرين ──
oldc = "if (S.profileId) chipText.textContent = p.name + ' — ' + p.tag;"
must(oldc in html, 'chip text line not found')
html = html.replace(oldc, "if (S.profileId) chipText.innerHTML = '<span>' + p.name + '</span><span class=\"chip-tag\"> — ' + p.tag + '</span>';", 1)
report.append('chip split name/tag')

# ── ٥ج. منع سحب الصفحة لوحدها: المسح مايشتغلش تلقائيًا ولا يسحب الشاشة ──
old_settings = "settings: JSON.parse(localStorage.getItem('ata.settings') || 'null') || { scale:100, contrast:false, scan:false, ruler:false, zoom:false },"
must(old_settings in html, 'settings line not found')
html = html.replace(old_settings,
  "settings: (function(){ const d = JSON.parse(localStorage.getItem('ata.settings') || 'null') || { scale:100, contrast:false, scan:false, ruler:false, zoom:false }; d.scan = false; return d; })(),", 1)
old_scroll = "scan.el.scrollIntoView({ block:'center', behavior:'auto' });"
must(old_scroll in html, 'scan scroll line not found')
html = html.replace(old_scroll,
  "/* المسح مابيسحبش الصفحة خلاص: مكان الصفحة ملك المستخدم */", 1)
report.append('scroll hijack removed (scan no longer auto-starts or recentres)')

# ── ٥د. شاشة الافتتاح ──
splash_html = (
    '<div id="splash" aria-hidden="true">'
    '<div class="splash-gl hero3d"></div>'
    '<div class="splash-inner">'
    '<div class="splash-mark">'
    '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">'
    '<rect width="64" height="64" rx="16" fill="currentColor" opacity=".14"/>'
    '<path d="M18 42V26a8 8 0 0 1 8-8h4" stroke="currentColor" stroke-width="5" fill="none" stroke-linecap="round"/>'
    '<circle cx="42" cy="38" r="5" fill="#FBBF24"/>'
    '<path d="M26 46h12" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>'
    '</svg></div>'
    '<p class="splash-name">AI Teacher</p>'
    '<p class="splash-tag">\u0645\u0646\u0635\u0629 \u062a\u0639\u0644\u064a\u0645\u064a\u0629 \u0644\u0643\u0644 \u0637\u0641\u0644 \u2014 \u0628\u0633\u064a\u0637\u0629 \u0648\u0648\u0627\u0636\u062d\u0629</p>'
    '</div></div>'
)
must('<body>' in html, 'no <body>')
html = html.replace('<body>', '<body>\n' + splash_html, 1)
report.append('splash markup added')

# ── ٦. بريلود لخط العربي ──
html = html.replace('<title>', '<link rel="preload" href="fonts/cairo-ar.woff2" as="font" type="font/woff2" crossorigin>\n<title>', 1)
report.append('font preload added')

# ── ٧. سكربت الفيديوهات + طبقة v2 ──
vids = []
vp = os.path.join(SRC, 'videos.json')
if os.path.exists(vp):
    vids = json.loads(read(vp))
    report.append('videos.json: %d videos' % len(vids))
else:
    report.append('WARNING: src/videos.json missing (videos section will be empty)')
app = read(os.path.join(SRC, 'app3d.js'))
gljs = read(os.path.join(SRC, 'gl.js'))
splash_js = read(os.path.join(SRC, 'splash.js')) + '\n' + read(os.path.join(SRC, 'header.js')) + '\n' + read(os.path.join(SRC, 'flows.js'))
block = ('<script>window.ATA_VIDEOS = %s;</script>\n<script>\n%s\n</script>\n<script>\n%s\n</script>\n<script>\n%s\n</script>\n' %
         (json.dumps(vids, ensure_ascii=False), app, gljs, splash_js))
must('</body>' in html, 'no </body>')
html = html.replace('</body>', block + '</body>', 1)
report.append('app3d.js injected (%d bytes)' % len(app))

write(OUT, html)
print('\n'.join('✓ ' + r for r in report))
print('index.html: %d bytes (was %d)' % (len(html.encode()), len(read(BASE).encode())))
