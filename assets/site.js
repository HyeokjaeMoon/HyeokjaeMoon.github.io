// 다크 모드, 스포트라이트, 결정 보드, 전구, 갈림길 도장과 영수증, 타임라인 이동
(function () {
  var root = document.documentElement;
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  // 다크 모드: 저장값 → 시스템 설정 순서
  var saved = store('theme');
  var dark = saved ? saved === 'dark' : (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  function applyTheme() {
    root.setAttribute('data-theme', dark ? 'dark' : 'light');
    document.querySelectorAll('.switch').forEach(function (b) { b.setAttribute('aria-checked', dark ? 'true' : 'false'); });
  }
  applyTheme();
  document.addEventListener('DOMContentLoaded', function () {
    applyTheme();
    document.querySelectorAll('.switch').forEach(function (b) {
      b.addEventListener('click', function () { dark = !dark; store('theme', dark ? 'dark' : 'light'); applyTheme(); });
    });

    // 히어로 스포트라이트
    var hero = document.querySelector('.hero');
    if (hero) hero.addEventListener('mousemove', function (e) {
      var r = hero.getBoundingClientRect();
      hero.style.setProperty('--sx', Math.round((e.clientX - r.left) / r.width * 100) + '%');
      hero.style.setProperty('--sy', Math.round((e.clientY - r.top) / r.height * 100) + '%');
    });

    // 결정 보드: 누를 때마다 없음 → 고름 → 버림
    var board = document.querySelector('.board');
    if (board) {
      var opts = Array.prototype.slice.call(board.querySelectorAll('.opt'));
      var countEl = board.querySelector('[data-count]');
      var revealBtn = board.querySelector('[data-reveal]');
      var verdict = board.querySelector('[data-verdict]');
      var mine = opts.map(function () { return 0; });
      var revealed = false;
      var names = ['', '고름', '버림'];
      function render() {
        var keep = 0, drop = 0, match = 0, touched = false;
        opts.forEach(function (o, i) {
          var real = o.getAttribute('data-real') === '1' ? 1 : 2;
          var st = revealed ? real : mine[i];
          if (mine[i]) touched = true;
          if (mine[i] === real) match++;
          o.setAttribute('data-state', st === 1 ? 'keep' : st === 2 ? 'drop' : 'none');
          o.classList.toggle('miss', revealed && mine[i] !== 0 && mine[i] !== real);
          o.setAttribute('aria-label', o.getAttribute('data-name') + (st ? ' (' + names[st] + ')' : ''));
          if (st === 1) keep++; if (st === 2) drop++;
        });
        board.classList.toggle('revealed', revealed);
        countEl.textContent = '고름 ' + keep + ' · 버림 ' + drop;
        revealBtn.textContent = revealed ? '내 선택 다시 보기' : '내가 실제로 고른 것';
        if (revealed && touched) {
          verdict.hidden = false;
          verdict.innerHTML = (match === opts.length ? '완전 같은 생각! ' : '나와 ') + match + '/' + opts.length + (match === opts.length ? '' : ' 같아요') +
            (match === opts.length ? ' <svg class="pop" width="44" height="22" viewBox="0 0 44 22" aria-hidden="true"><path class="twinkle" d="M6 2 L7.5 8 L13 9.5 L7.5 11 L6 17 L4.5 11 L-1 9.5 L4.5 8 Z" fill="var(--green)"/><path class="twinkle" d="M24 6 L25 10 L29 11 L25 12 L24 16 L23 12 L19 11 L23 10 Z" fill="var(--green)"/><path class="twinkle" d="M38 1 L39.5 7 L45 8.5 L39.5 10 L38 16 L36.5 10 L31 8.5 L36.5 7 Z" fill="var(--green)"/></svg>' : '');
        } else { verdict.hidden = true; }
      }
      opts.forEach(function (o, i) { o.addEventListener('click', function () { revealed = false; mine[i] = (mine[i] + 1) % 3; render(); }); });
      revealBtn.addEventListener('click', function () { revealed = !revealed; render(); });
      render();
    }

    // 전구
    var bulb = document.querySelector('.bulb');
    var footLine = document.querySelector('[data-foot]');
    if (bulb) bulb.addEventListener('click', function () {
      var on = bulb.classList.toggle('on');
      bulb.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (footLine) footLine.textContent = on ? '좋은 생각이 났다면, 위 주소로 보내 주세요.' : footLine.getAttribute('data-foot');
    });

    // 갈림길 도장 → 영수증 출력
    var picks = Array.prototype.slice.call(document.querySelectorAll('.pick'));
    var paper = document.querySelector('.paper');
    if (picks.length && paper) {
      var lines = paper.querySelector('[data-lines]');
      var cnt = paper.querySelector('[data-stamps]');
      var empty = paper.querySelector('[data-empty]');
      var decided = paper.querySelector('.decided');
      var stamped = picks.map(function () { return false; });
      function renderReceipt() {
        var n = stamped.filter(Boolean).length;
        lines.innerHTML = '';
        picks.forEach(function (p, i) {
          p.setAttribute('aria-pressed', stamped[i] ? 'true' : 'false');
          if (!stamped[i]) return;
          var a = document.createElement('a');
          a.href = '#' + p.closest('.xr').id;
          var t = document.createElement('span'); t.textContent = p.querySelector('strong').textContent;
          var m = document.createElement('span'); m.textContent = '✓';
          a.appendChild(t); a.appendChild(m); lines.appendChild(a);
        });
        cnt.textContent = n + ' / ' + picks.length;
        empty.hidden = n > 0;
        decided.hidden = n < picks.length;
        paper.style.maxHeight = (n === 0 ? 210 : n >= picks.length ? 700 : 160 + 38 * n) + 'px';
        if (n === picks.length) { paper.classList.remove('tear'); void paper.offsetWidth; paper.classList.add('tear'); }
      }
      picks.forEach(function (p, i) { p.addEventListener('click', function () { stamped[i] = !stamped[i]; renderReceipt(); }); });
      renderReceipt();
    }

    // 타임라인 → 갈림길 카드 깜빡임
    document.querySelectorAll('a.node').forEach(function (a) {
      a.addEventListener('click', function () {
        var t = document.querySelector(a.getAttribute('href'));
        if (!t) return;
        t.classList.remove('flash'); void t.offsetWidth; t.classList.add('flash');
      });
    });
  });
})();
