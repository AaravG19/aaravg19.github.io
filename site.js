// Small script for the whole site. Plain script on purpose (no modules), so the pages also work
// when index.html is opened by double-click. Every block checks that its elements exist first.

(function () {
  var toggle = document.querySelector('.menu-toggle');
  var menu = document.getElementById('main-nav');
  if (!toggle || !menu) return;

  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close' : 'Menu';
  }

  toggle.addEventListener('click', function () {
    setOpen(toggle.getAttribute('aria-expanded') !== 'true');
  });
  document.addEventListener('click', function (event) {
    if (toggle.getAttribute('aria-expanded') === 'true' && !toggle.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });
  var mobile = window.matchMedia('(max-width: 699px)');
  if (mobile.addEventListener) mobile.addEventListener('change', function () { setOpen(false); });
})();

document.querySelectorAll('table.comparison').forEach(function (table) {
  var headings = table.tHead.rows[0].cells;
  table.querySelectorAll('td').forEach(function (cell) {
    cell.dataset.label = headings[cell.cellIndex].textContent;
  });
  table.classList.add('labeled');
});

// 1. Show parts of a section once, when they scroll into view. Never leaves content hidden.
(function () {
  var targets = document.querySelectorAll('[data-reveal]');
  if (!targets.length) return;
  if (!('IntersectionObserver' in window)) { targets.forEach(function (el) { el.classList.add('is-in'); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      io.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 });
  targets.forEach(function (el) { io.observe(el); });
  window.addEventListener('load', function () {
    setTimeout(function () {
      targets.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < innerHeight && r.bottom > 0) el.classList.add('is-in');
      });
    }, 2500);
  });
})();

// 2. Projects: pick one kind of proof and the other frames step back.
(function () {
  var runs = document.querySelector('.runs');
  var buttons = document.querySelectorAll('.filter');
  var count = document.querySelector('.count');
  if (!runs || !buttons.length) return;
  var frames = runs.querySelectorAll('.frame');
  console.assert(frames.length > 0, 'projects: no frames found');
  function show(kind) {
    runs.setAttribute('data-show', kind);
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-kind') === kind)); });
    if (!count) return;
    var n = kind === 'all' ? frames.length : runs.querySelectorAll('.frame.k-' + kind).length;
    count.textContent = kind === 'all' ? frames.length + ' pictures' : n + ' of ' + frames.length + ' pictures';
  }
  buttons.forEach(function (b) {
    b.addEventListener('click', function () { show(b.getAttribute('data-kind')); });
  });
})();

// 3. Video loops play only while they are on screen, and not at all under reduced motion.
(function () {
  var clips = Array.prototype.slice.call(document.querySelectorAll('video[autoplay], video[data-loop]:not([controls])'));
  if (!clips.length || !('IntersectionObserver' in window)) return;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var inView = [];
  function sync(v) {
    if (calm.matches) return;
    if (inView.indexOf(v) > -1) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else { v.pause(); }
  }
  function settle() {
    clips.forEach(function (v) {
      if (calm.matches) { v.removeAttribute('autoplay'); v.pause(); v.load(); } else { sync(v); }
    });
  }
  var watch = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var i = inView.indexOf(e.target);
      if (e.isIntersecting && i === -1) inView.push(e.target);
      if (!e.isIntersecting && i > -1) inView.splice(i, 1);
      sync(e.target);
    });
  }, { threshold: 0.2 });
  clips.forEach(function (v) { watch.observe(v); });
  settle();
  if (calm.addEventListener) calm.addEventListener('change', settle);
  document.addEventListener('visibilitychange', function () {
    clips.forEach(function (v) { if (document.hidden) v.pause(); else sync(v); });
  });
})();

// 4. A video the visitor started with its own play button stops when it leaves the screen.
(function () {
  var own = document.querySelectorAll('video[controls]');
  if (!own.length || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (!e.isIntersecting) e.target.pause(); });
  });
  own.forEach(function (v) { io.observe(v); });
})();
