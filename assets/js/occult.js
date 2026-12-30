/* 密教 × 神殿交互层：光斑跟随 / 卡片 3D 追踪 / 滚动显现 / 背景视差 */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.matchMedia('(hover: none)').matches) return;

  var root = document.body;
  if (!root || root.dataset.occMounted) return;
  root.dataset.occMounted = '1';

  /* 光斑跟随（惯性插值） */
  var glow = document.createElement('div');
  glow.id = 'occ-glow';
  document.documentElement.appendChild(glow);
  var tx = innerWidth / 2, ty = innerHeight / 3, gx = tx, gy = ty;
  document.addEventListener('mousemove', function (e) {
    tx = e.clientX; ty = e.clientY;
  }, { passive: true });
  (function loop() {
    gx += (tx - gx) * 0.07;
    gy += (ty - gy) * 0.07;
    glow.style.left = gx + 'px';
    glow.style.top = gy + 'px';
    requestAnimationFrame(loop);
  })();

  /* 卡片 3D 追踪 */
  function bindCards(scope) {
    scope.querySelectorAll('.article-link--card:not([data-occ])').forEach(function (card) {
      card.dataset.occ = '1';
      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        card.style.transform =
          'perspective(800px) rotateY(' + ((px - 0.5) * 9).toFixed(2) + 'deg)' +
          ' rotateX(' + ((0.5 - py) * 9).toFixed(2) + 'deg)' +
          ' translateY(-3px)';
        card.style.setProperty('--occ-mx', (px * 100).toFixed(1) + '%');
        card.style.setProperty('--occ-my', (py * 100).toFixed(1) + '%');
        card.style.borderColor = 'rgba(212,160,23,.6)';
      });
      card.addEventListener('mouseleave', function () {
        card.style.transform = '';
        card.style.borderColor = '';
      });
    });
  }
  bindCards(document);

  /* 滚动显现：扭转入场 */
  var revealables = document.querySelectorAll(
    'main article, main section, main .occult, article.article-link--card'
  );
  revealables.forEach(function (el) {
    if (!el.classList.contains('occult-in')) el.classList.add('occult');
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('occult-in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add('occult-in'); });
  }

  /* 背景视差（滚动驱动 CSS 变量） */
  var bgY = 0, targetY = 0, ticking = false;
  function onScroll() {
    targetY = Math.min(scrollY * 0.12, 160);
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(function () {
        bgY += (targetY - bgY) * 0.5;
        document.body.style.setProperty('--occ-bg-y', bgY.toFixed(1) + 'px');
        ticking = false;
      });
    }
  }
  addEventListener('scroll', onScroll, { passive: true });
})();
