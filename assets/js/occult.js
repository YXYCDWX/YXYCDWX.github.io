/* 前景交互：卡片 3D 追踪 + 滚动显现（背景真 3D 由 temple3d.js 负责） */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var root = document.body;
  if (!root || root.dataset.occMounted) return;
  root.dataset.occMounted = '1';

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
        card.style.borderColor = 'rgba(216,205,180,.5)';
      });
      card.addEventListener('mouseleave', function () {
        card.style.transform = '';
        card.style.borderColor = '';
      });
    });
  }
  bindCards(document);

  /* 滚动显现 */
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
    // 兜底：动画未触发时强制显示，保证内容永远可见
    setTimeout(function () {
      document.querySelectorAll('.occult:not(.occult-in)').forEach(function (el) {
        el.classList.add('occult-in');
      });
    }, 800);
  } else {
    revealables.forEach(function (el) { el.classList.add('occult-in'); });
  }
})();
