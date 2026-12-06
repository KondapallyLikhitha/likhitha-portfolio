(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // nav background + mobile menu
  var nav = document.querySelector('.nav');
  function onScroll() { if (nav) nav.classList.toggle('scrolled', window.scrollY > 20); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  var tgl = document.querySelector('.nav-toggle'), links = document.querySelector('.nav-links');
  if (tgl && links) {
    tgl.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      tgl.setAttribute('aria-expanded', open);
      tgl.querySelector('.ms').textContent = open ? 'close' : 'menu';
    });
    links.addEventListener('click', function (e) {
      if (e.target.closest('a')) { links.classList.remove('open'); tgl.querySelector('.ms').textContent = 'menu'; }
    });
  }

  // highlight current section in nav
  var secLinks = [].slice.call(document.querySelectorAll('.nav-links a[href^="#"]'));
  if (secLinks.length && 'IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) secLinks.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secLinks.forEach(function (a) { var s = document.querySelector(a.getAttribute('href')); if (s) so.observe(s); });
  }

  // gentle fade-in (no movement or scaling)
  var rv = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.1 });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add('in'); }); }

  // typing line in hero
  var rot = document.querySelector('.rotator .word');
  if (rot && !reduce) {
    var words = JSON.parse(rot.getAttribute('data-words')), wi = 0, ci = words[0].length, del = true;
    setTimeout(function tick() {
      if (del) { ci--; if (ci <= 0) { del = false; wi = (wi + 1) % words.length; } }
      else { ci++; if (ci >= words[wi].length) { del = true; rot.textContent = words[wi]; return setTimeout(tick, 2200); } }
      rot.textContent = words[wi].slice(0, Math.max(ci, 0)) || ' ';
      setTimeout(tick, del ? 35 : 70);
    }, 2400);
  }

  // copy email address (for visitors without an email app set up)
  document.querySelectorAll('.copy').forEach(function (b) {
    b.addEventListener('click', function () {
      var txt = b.getAttribute('data-copy'), done = function () { b.innerHTML = '<span class="ms">check</span>Copied'; setTimeout(function () { b.innerHTML = '<span class="ms">content_copy</span>Copy'; }, 2000); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, function () { window.prompt('Copy this email address:', txt); });
      else window.prompt('Copy this email address:', txt);
    });
  });

  // architecture diagram player
  var arch = document.querySelector('.arch');
  if (arch) {
    var diagrams = arch.querySelectorAll('.diagram'), detail = arch.querySelector('.detail');
    var playBtn = arch.querySelector('.play'), tabs = arch.querySelectorAll('.tabs button');
    var cur = 0, si = 0, timer = null;
    function nodes() { return diagrams[cur].querySelectorAll('.dnode'); }
    function select(i) {
      si = i;
      var ns = nodes(), cs = diagrams[cur].querySelectorAll('.conn');
      ns.forEach(function (n, k) { n.classList.toggle('on', k === i); n.classList.toggle('done', k < i); n.setAttribute('aria-pressed', k === i); });
      cs.forEach(function (c, k) { c.classList.toggle('lit', k < i); });
      var t = ns[i].querySelector('template');
      detail.innerHTML = t ? t.innerHTML : '';
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } playBtn.innerHTML = '<span class="ms">play_circle</span>Play data flow'; }
    function play() {
      if (timer) return stop();
      playBtn.innerHTML = '<span class="ms">pause_circle</span>Pause';
      if (si >= nodes().length - 1) select(0);
      timer = setInterval(function () { if (si >= nodes().length - 1) return stop(); select(si + 1); }, 1800);
    }
    diagrams.forEach(function (d) {
      d.querySelectorAll('.dnode').forEach(function (n, k) { n.addEventListener('click', function () { stop(); select(k); }); });
    });
    playBtn.addEventListener('click', play);
    tabs.forEach(function (b, k) {
      b.addEventListener('click', function () {
        stop(); cur = k;
        tabs.forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); });
        diagrams.forEach(function (d, j) { d.hidden = j !== k; });
        select(0);
      });
    });
    select(0);
    if (!reduce && 'IntersectionObserver' in window) {
      var po = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { play(); po.disconnect(); } }, { threshold: 0.45 });
      po.observe(arch);
    }
  }
})();
