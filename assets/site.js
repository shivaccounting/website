/* Shiv Accounting — interactions & motion */
(function () {
  var doc = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* mobile menu */
  var b = document.querySelector('.menu-btn'), m = document.getElementById('mobile-menu');
  function setMenu(o) {
    m.classList.toggle('open', o);
    b.setAttribute('aria-expanded', o ? 'true' : 'false');
    b.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
  }
  if (b && m) {
    b.addEventListener('click', function () { setMenu(!m.classList.contains('open')); });
    /* links to a section of the current page don't reload it, so close the menu */
    m.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  }

  /* services dropdown: opens on hover with a mouse, on click with touch or keyboard */
  var subs = Array.prototype.slice.call(document.querySelectorAll('.has-sub'));
  function setSub(el, o) {
    clearTimeout(el._t);
    el.classList.toggle('open', o);
    el.querySelector('.sub-toggle').setAttribute('aria-expanded', o ? 'true' : 'false');
    if (!o) el.querySelectorAll('.has-sub.open').forEach(function (c) { setSub(c, false); });
  }
  subs.forEach(function (el) {
    var btn = el.querySelector('.sub-toggle'), desktop = !!el.closest('.nav-links'), mouse = false;
    btn.addEventListener('pointerdown', function (e) { mouse = e.pointerType === 'mouse'; });
    btn.addEventListener('click', function (e) {
      /* with a mouse the hover has already opened it; detail is 0 for a keyboard click */
      setSub(el, desktop && mouse && e.detail > 0 ? true : !el.classList.contains('open'));
    });
    if (!desktop) return;
    el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') setSub(el, true); });
    el.addEventListener('pointerleave', function (e) {
      if (e.pointerType !== 'mouse') return;
      clearTimeout(el._t);
      el._t = setTimeout(function () { setSub(el, false); }, 220);
    });
    el.addEventListener('focusout', function (e) { if (e.relatedTarget && !el.contains(e.relatedTarget)) setSub(el, false); });
    el.addEventListener('click', function (e) { if (e.target.closest('.submenu a')) setSub(el, false); });
  });
  document.addEventListener('click', function (e) {
    subs.forEach(function (el) { if (el.closest('.nav-links') && !el.contains(e.target)) setSub(el, false); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var open = subs.filter(function (el) { return el.closest('.nav-links') && el.classList.contains('open'); }).pop();
    if (!open) return;
    if (open.contains(document.activeElement)) open.querySelector('.sub-toggle').focus();
    setSub(open, false);
  });
  var y = document.getElementById('yr'); if (y) y.textContent = new Date().getFullYear();

  /* software filter tabs */
  document.querySelectorAll('[data-sw]').forEach(function (wrap) {
    var tabs = wrap.querySelectorAll('.sw-tab'), cards = wrap.querySelectorAll('.logo-card'), count = wrap.querySelector('.sw-count');
    function show(cat) {
      var n = 0;
      tabs.forEach(function (t) { t.setAttribute('aria-pressed', t.dataset.cat === cat ? 'true' : 'false'); });
      cards.forEach(function (c, i) {
        var on = cat === 'all' || c.dataset.cat === cat;
        c.hidden = !on;
        if (on) { n++; if (!reduce) { c.classList.remove('pop'); void c.offsetWidth; c.style.animationDelay = (Math.min(n, 12) * 35) + 'ms'; c.classList.add('pop'); } }
      });
      if (count) count.textContent = n + (n === 1 ? ' platform' : ' platforms');
    }
    tabs.forEach(function (t) { t.addEventListener('click', function () { show(t.dataset.cat); }); });
    show('all');
  });

  if (reduce || !('IntersectionObserver' in window)) return;
  doc.classList.add('motion');

  /* scroll reveal with gentle stagger among siblings */
  var sel = '.reveal, .card, .head-row, .ind, .visual, .tl, .trust > div, .ctile, .quote > *, .pills .pill, .split > div, .g > div, .cta-block > *';
  var els = Array.prototype.slice.call(document.querySelectorAll(sel)).filter(function (e) {
    return !e.closest('.hero-copy') && !e.closest('.collage') && !e.closest('.site-header') && !e.closest('[data-sw]') && !e.parentElement.closest('.card');
  });
  els.forEach(function (e) {
    var sibs = Array.prototype.filter.call(e.parentElement.children, function (s) { return els.indexOf(s) > -1; });
    e.style.setProperty('--d', (Math.min(sibs.indexOf(e), 6) * 70) + 'ms');
    e.classList.add('rv');
  });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  els.forEach(function (e) { io.observe(e); });

  /* animated counters: any .stat or [data-count] */
  function countUp(el) {
    var txt = el.textContent.trim(), mt = txt.match(/^(\D*)(\d+)(.*)$/);
    if (!mt) return;
    var pre = mt[1], end = parseInt(mt[2], 10), post = mt[3], t0 = null, dur = 1200;
    if (end > 3000 || /^[–-]/.test(post)) return; /* skip years and ranges */
    function step(t) { if (!t0) t0 = t; var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = pre + Math.round(end * e) + post; if (p < 1) requestAnimationFrame(step); }
    el.textContent = pre + '0' + post; requestAnimationFrame(step);
  }
  var cio = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { countUp(en.target); cio.unobserve(en.target); } });
  }, { threshold: 0.6 });
  document.querySelectorAll('.stat, [data-count]').forEach(function (e) { cio.observe(e); });

  /* timeline bars / AR bars fill when visible */
  var bio = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); bio.unobserve(en.target); } });
  }, { threshold: 0.4 });
  document.querySelectorAll('.timeline-bar, .bar, .draw').forEach(function (e) { e.classList.add('grow'); bio.observe(e); });
})();
