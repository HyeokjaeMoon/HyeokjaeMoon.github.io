// 다크 모드, 모바일 메뉴, 지금 보는 메뉴 표시, 읽은 만큼 진행 막대
(function () {
  var root = document.documentElement;
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  var saved = store('theme');
  var dark = saved ? saved === 'dark' : (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  function applyTheme() {
    root.setAttribute('data-theme', dark ? 'dark' : 'light');
    document.querySelectorAll('.theme-btn').forEach(function (b) { b.setAttribute('aria-pressed', dark ? 'true' : 'false'); });
  }
  applyTheme();

  document.addEventListener('DOMContentLoaded', function () {
    applyTheme();
    document.querySelectorAll('.theme-btn').forEach(function (b) {
      b.addEventListener('click', function () { dark = !dark; store('theme', dark ? 'dark' : 'light'); applyTheme(); });
    });

    // 모바일 메뉴
    var toggle = document.querySelector('.menu-toggle'), mnav = document.querySelector('.mobile-nav');
    if (toggle && mnav) {
      toggle.addEventListener('click', function () {
        var open = mnav.hidden; mnav.hidden = !open; toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      mnav.addEventListener('click', function (e) { if (e.target.closest('a')) { mnav.hidden = true; toggle.setAttribute('aria-expanded', 'false'); } });
    }

    // 지금 보고 있는 칸을 메뉴에 표시
    var links = Array.prototype.slice.call(document.querySelectorAll('.site-header nav a[href^="#"]'));
    if (links.length && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          links.forEach(function (a) {
            if (a.getAttribute('href') === '#' + en.target.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
          });
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      links.forEach(function (a) { var s = document.querySelector(a.getAttribute('href')); if (s) io.observe(s); });
    }

    // 읽은 만큼 아래쪽 막대가 차요
    var bar = document.querySelector('.reading-progress');
    if (bar) {
      var tick = function () {
        var se = document.scrollingElement || document.documentElement;
        var max = se.scrollHeight - se.clientHeight;
        bar.style.width = (max > 0 ? se.scrollTop / max * 100 : 0) + '%';
      };
      window.addEventListener('scroll', tick, { passive: true }); tick();
    }
  });
})();
