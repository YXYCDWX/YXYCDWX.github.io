/* ============================================================
   背景与氛围
   不把照片当 3D 揉 —— 照片就是照片。
   只做两件真实的事：
     1) 极小幅度相机位移（鼠标 ±6px、滚动缓推），视差交给 body::before
     2) 一层稀薄的浮尘（Canvas 2D），只在桌面端开启
   ============================================================ */
(function () {
  'use strict';

  var body = document.body;
  if (!body || body.dataset.temple3d) return;
  body.dataset.temple3d = '1';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;

  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var root = document.documentElement;

  /* ---------------- 视差 ---------------- */
  var targetX = 0, targetY = 0;   // 归一化 -1..1
  var curX = 0, curY = 0;
  var scrollShift = 0;
  var AMP_X = 7, AMP_Y = 5;       // 像素，再大就假了

  function onMove(e) {
    targetX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetY = (e.clientY / window.innerHeight - 0.5) * 2;
  }
  function onScroll() {
    scrollShift = Math.min(window.scrollY * 0.045, 90);
  }
  function onLeave() { targetX = 0; targetY = 0; }

  if (fine) {
    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------------- 浮尘 ---------------- */
  var canvas = null, ctx = null, motes = [], w = 0, h = 0, dpr = 1, running = true;

  function initMotes() {
    if (!fine || window.innerWidth < 760) return;
    canvas = document.createElement('canvas');
    canvas.id = 'occ-motes';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText =
      'position:fixed;inset:0;z-index:-1;pointer-events:none;opacity:.55;';
    root.appendChild(canvas);
    ctx = canvas.getContext('2d');
    resizeMotes();
  }

  function resizeMotes() {
    if (!canvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 1.6);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var n = Math.round((w * h) / 26000);   // 面积自适应，约 40–90 粒
    motes = [];
    for (var i = 0; i < n; i++) {
      motes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.5 + Math.random() * 1.5,
        vx: (Math.random() - 0.5) * 0.07,
        vy: -0.03 - Math.random() * 0.08,
        a: 0.12 + Math.random() * 0.3,
        ph: Math.random() * Math.PI * 2
      });
    }
  }

  function drawMotes(t) {
    ctx.clearRect(0, 0, w, h);
    for (var i = 0; i < motes.length; i++) {
      var m = motes[i];
      m.x += m.vx + Math.sin(t * 0.0004 + m.ph) * 0.06;
      m.y += m.vy;
      if (m.y < -6) { m.y = h + 6; m.x = Math.random() * w; }
      if (m.x < -6) m.x = w + 6;
      if (m.x > w + 6) m.x = -6;

      var flicker = 0.6 + 0.4 * Math.sin(t * 0.0011 + m.ph);
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 244, 222,' + (m.a * flicker).toFixed(3) + ')';
      ctx.fill();
    }
  }

  /* ---------------- 主循环 ---------------- */
  var last = 0;

  function frame(t) {
    if (!running) return;
    requestAnimationFrame(frame);

    // 帧率节制，视差不需要 120fps
    if (t - last < 33) return;
    last = t;

    curX += (targetX - curX) * 0.08;
    curY += (targetY - curY) * 0.08;

    var dx = (-curX * AMP_X).toFixed(2);
    var dy = (curY * AMP_Y - scrollShift).toFixed(2);
    root.style.setProperty('--px', dx + 'px');
    root.style.setProperty('--py', dy + 'px');

    if (ctx) drawMotes(t);
  }

  document.addEventListener('visibilitychange', function () {
    running = !document.hidden;
    if (running) requestAnimationFrame(frame);
  });

  window.addEventListener('resize', resizeMotes, { passive: true });

  initMotes();
  requestAnimationFrame(frame);
})();
