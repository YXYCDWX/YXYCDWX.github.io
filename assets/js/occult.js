/* ============================================================
   前景交互
   1) 金属片：鼠标压在上面时，随指针位置微小偏转 + 镜面高光跟随
   2) 滚动显现
   背景视差在 temple3d.js
   ============================================================ */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------------- 金属片偏转 ---------------- */
  var MAX_X = 4.2;   // 上下俯仰，度
  var MAX_Y = 5.4;   // 左右偏摆，度

  function bindCards(scope) {
    var cards = scope.querySelectorAll(
      '.article-link--card:not([data-metal]), .article-link--related:not([data-metal])'
    );
    Array.prototype.forEach.call(cards, function (card) {
      card.dataset.metal = '1';
      if (!canHover || reduce) return;

      var raf = 0;
      var px = 0.5, py = 0.5;

      function apply() {
        raf = 0;
        var rx = (0.5 - py) * 2 * MAX_X;
        var ry = (px - 0.5) * 2 * MAX_Y;
        card.style.transform =
          'perspective(900px) rotateX(' + rx.toFixed(2) + 'deg)' +
          ' rotateY(' + ry.toFixed(2) + 'deg)' +
          ' translateZ(0) translateY(-2px)';
        card.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
        card.style.setProperty('--my', (py * 100).toFixed(1) + '%');
      }

      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
        py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
        if (!raf) raf = requestAnimationFrame(apply);
      }, { passive: true });

      card.addEventListener('mouseleave', function () {
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
        card.style.transform = '';
        card.style.setProperty('--mx', '50%');
        card.style.setProperty('--my', '50%');
      });
    });
  }

  function mount() {
    var root = document.body;
    if (!root || root.dataset.occMounted) return;
    root.dataset.occMounted = '1';

    bindCards(document);

    /* ---------------- 滚动显现 ----------------
       只对列表卡片做入场；正文永不参与隐藏，
       长文章比视口高时 IntersectionObserver 的比例阈值不可靠 */
    var revealables = document.querySelectorAll('main .article-link--card');
    var list = Array.prototype.filter.call(revealables, function (el) {
      return !el.classList.contains('occult-in');
    });
    list.forEach(function (el) { el.classList.add('occult'); });

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add('occult-in');
            io.unobserve(en.target);
          }
        });
      }, { threshold: 0, rootMargin: '0px 0px -4% 0px' });

      list.forEach(function (el, i) {
        el.style.transitionDelay = (Math.min(i, 4) * 45) + 'ms';
        io.observe(el);
      });

      /* 兜底：动画没触发也要让内容可见 */
      setTimeout(function () {
        Array.prototype.forEach.call(
          document.querySelectorAll('.occult:not(.occult-in)'),
          function (el) { el.classList.add('occult-in'); }
        );
      }, 900);
    } else {
      list.forEach(function (el) { el.classList.add('occult-in'); });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
