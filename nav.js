/* Builders Toolbox menu. One list for every page: edit MENU to add, move, or rename pages.
   A group with "items" opens a small menu; a group with "href" is a plain link. */
(function () {
  var MENU = [
    { label: 'Home', href: 'index.html' },
    { label: 'My Progress', items: [
      { label: 'Look up a builder', href: 'tracker.html#lookup', note: 'Your rank, points and submissions' },
      { label: 'Rankings', href: 'tracker.html#rankings', note: 'Every builder this era' },
      { label: 'Guild Stats', href: 'stats.html', note: 'Totals, races and achievements' },
      { label: 'Ranks & Rewards', href: 'ranks.html', note: 'What each rank takes and earns' }
    ] },
    { label: 'Earn Points', items: [
      { label: 'Builds & Commissions', href: 'quests.html#builds' },
      { label: 'Events & Classes', href: 'quests.html#events' },
      { label: 'Builder Activities', href: 'quests.html#activities' },
      { label: "Odin's Quests", href: 'quests.html#quests' },
      { label: 'Comfy Collabs', href: 'quests.html#collabs', note: 'Building with other guilds' },
      { label: 'Server Commissions', href: 'quests.html#server', note: 'Best West boards and Boss Huts' },
      { label: 'Specialties', href: 'quests.html#specialties', note: 'Every specialty you can pick' }
    ] },
    { label: 'Sign-ups', items: [
      { label: 'Bootcamp assignments', href: 'quests.html#bootcamp' },
      { label: 'Plots, boards & huts', href: 'tracker.html#signups', note: "Who's signed up for what" }
    ] },
    { label: 'Builder Shoppe', href: 'shoppe.html' },
    { label: 'Build Tools', items: [
      { label: 'Projects', href: 'projects.html', note: 'Timer, materials, instances, comfort' },
      { label: 'Sign Studio', href: 'signs.html', note: 'Sign text colors and styles' },
      { label: 'Colorful Pieces', href: 'colors.html', note: 'Piece colors and color commands' },
      { label: 'Item Stands', href: 'itemstands.html', note: 'Resize, move and turn displayed items' },
      { label: 'Inspiration Station', href: 'blueprints.html', note: 'Roll a build idea' }
    ] },
    { label: 'Links & Guides', href: 'links.html' }
  ];

  var nav = document.getElementById('sitenav');
  if (!nav) return;
  var wrap = nav.querySelector('.wrap') || nav;
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  function file(h) { return h.split('#')[0].toLowerCase(); }
  function hashOf(h) { return (h.split('#')[1] || '').split('=')[0]; }
  function isHere(h) {
    if (file(h) !== page) return false;
    var want = hashOf(h); if (!want) return true;
    var now = location.hash.slice(1).split('=')[0];
    return now === want || (!now && h === firstFor(page));
  }
  function firstFor(p) { // the item that matches a page opened with no #section
    for (var i = 0; i < MENU.length; i++) for (var j = 0; j < (MENU[i].items || []).length; j++) if (file(MENU[i].items[j].href) === p) return MENU[i].items[j].href;
    return '';
  }

  var panel = document.createElement('div');
  panel.className = 'navpanel'; panel.hidden = true; panel.setAttribute('role', 'menu');
  document.body.appendChild(panel);
  var openBtn = null;

  function close() { panel.hidden = true; if (openBtn) openBtn.setAttribute('aria-expanded', 'false'); openBtn = null; }
  function open(btn, g) {
    if (openBtn === btn) { close(); return; }
    close(); openBtn = btn; btn.setAttribute('aria-expanded', 'true');
    panel.innerHTML = g.items.map(function (it) {
      return '<a role="menuitem" href="' + it.href + '"' + (isHere(it.href) ? ' aria-current="page"' : '') + '><span>' + it.label + '</span>' + (it.note ? '<small>' + it.note + '</small>' : '') + '</a>';
    }).join('');
    panel.hidden = false;
    var r = btn.getBoundingClientRect(), w = panel.offsetWidth;
    panel.style.top = (r.bottom + 4) + 'px';
    panel.style.left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8)) + 'px';
    var first = panel.querySelector('a'); if (first && btn.dataset.keys) first.focus();
  }

  wrap.innerHTML = '';
  MENU.forEach(function (g) {
    var here = g.href ? isHere(g.href) : g.items.some(function (it) { return file(it.href) === page && (isHere(it.href)); });
    if (g.href) {
      var a = document.createElement('a'); a.href = g.href; a.textContent = g.label;
      if (here) a.setAttribute('aria-current', 'page');
      wrap.appendChild(a);
    } else {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'navgroup';
      b.innerHTML = g.label + ' <span aria-hidden="true">▾</span>';
      b.setAttribute('aria-haspopup', 'true'); b.setAttribute('aria-expanded', 'false');
      if (here) b.setAttribute('aria-current', 'page');
      b.addEventListener('click', function (e) { e.stopPropagation(); b.dataset.keys = e.detail === 0 ? '1' : ''; open(b, g); });
      wrap.appendChild(b);
    }
  });

  document.addEventListener('click', function (e) { if (!panel.contains(e.target)) close(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && openBtn) { var b = openBtn; close(); b.focus(); }
    if (!openBtn || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
    var links = [].slice.call(panel.querySelectorAll('a')), i = links.indexOf(document.activeElement);
    e.preventDefault(); links[(i + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length].focus();
  });
  panel.addEventListener('click', function (e) { if (e.target.closest('a')) setTimeout(close, 0); });
  window.addEventListener('resize', close);
  wrap.addEventListener('scroll', close);
  function mark() { // keep the highlight right when a section changes on the same page
    [].forEach.call(wrap.children, function (el, i) {
      var g = MENU[i], here = g.href ? isHere(g.href) : g.items.some(function (it) { return isHere(it.href); });
      if (here) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current');
    });
  }
  window.addEventListener('hashchange', mark);
  mark();
})();
