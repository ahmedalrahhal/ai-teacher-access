/* على الموبايل: أزرار الهيدر التلاتة بيدخلوا في قائمة واحدة،
   عشان الهيدر يفضل سطر واحد والهدف يفضل كبير. نفس العناصر،
   فكل الأحداث اللي عليها شغالة زي ما هي. */
(function () {
  'use strict';
  var bar = document.querySelector('header.app .app-bar');
  if (!bar) return;
  var ids = ['btnSwitchUser', 'btnSwitchProfile', 'btnHelp'];

  var box = document.createElement('details');
  box.className = 'hmenu';
  var sum = document.createElement('summary');
  sum.setAttribute('aria-label', 'قائمة الخيارات');
  sum.innerHTML = '<span aria-hidden="true">\u22EF</span>';
  var panel = document.createElement('div');
  panel.className = 'hmenu-panel';
  box.appendChild(sum);
  box.appendChild(panel);
  bar.appendChild(box);

  var mq = window.matchMedia('(max-width:560px)');
  function place() {
    var btns = ids.map(function (i) { return document.getElementById(i); }).filter(Boolean);
    if (mq.matches) {
      btns.forEach(function (b) { panel.appendChild(b); });
      box.hidden = false;
    } else {
      btns.forEach(function (b) { bar.insertBefore(b, box); });
      box.hidden = true;
      box.open = false;
    }
  }
  place();
  if (mq.addEventListener) mq.addEventListener('change', place);
  else if (mq.addListener) mq.addListener(place);

  document.addEventListener('click', function (e) {
    if (box.open && !box.contains(e.target)) box.open = false;
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && box.open) { box.open = false; sum.focus(); }
  });
  window.addEventListener('hashchange', function () { box.open = false; });
})();
