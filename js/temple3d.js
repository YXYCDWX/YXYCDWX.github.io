/* 超写实神殿背景：AI 摄影图 → 2.5D 深度浮雕 + 尘埃粒子 + 相机环绕 */
(async function () {
  var body = document.body;
  if (!body || body.dataset.temple3d) return;
  body.dataset.temple3d = '1';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (matchMedia('(hover: none) and (pointer: coarse)').matches && innerWidth < 900) return;

  var THREE;
  try {
    THREE = await import('three');
  } catch (e) {
    body.classList.add('occ-3d-fail');
    return;
  }

  var PHOTO = '/img/temple-hero.jpg';

  /* 照片 → 灰度深度图（自适应亮度归一化，暗图也能产生浮雕） */
  function buildDepth(img) {
    var w = 512, h = 288;
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var x = c.getContext('2d');
    x.drawImage(img, 0, 0, w, h);
    var d = x.getImageData(0, 0, w, h);
    var px = d.data;
    var min = 255, max = 0;
    var lums = new Float32Array(w * h);
    for (var i = 0, j = 0; i < px.length; i += 4, j++) {
      var lum = px[i] * 0.299 + px[i + 1] * 0.587 + px[i + 2] * 0.114;
      lums[j] = lum;
      if (lum < min) min = lum;
      if (lum > max) max = lum;
    }
    var range = Math.max(max - min, 1);
    for (var k = 0, n = 0; k < px.length; k += 4, n++) {
      var vy = n / w / h;
      var skyFlat = Math.min(1, Math.max(0, (0.42 - vy) / 0.42));
      var depth = ((lums[n] - min) / range) * (1 - skyFlat * 0.85);
      var v = depth * 255;
      px[k] = px[k + 1] = px[k + 2] = v;
      px[k + 3] = 255;
    }
    x.putImageData(d, 0, 0);
    var t = new THREE.CanvasTexture(c);
    return t;
  }

  var container = document.createElement('div');
  container.id = 'occ-3d';
  document.documentElement.appendChild(container);
  var renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.setSize(innerWidth, innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8f8571);
  var camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 120);
  camera.position.set(0, 0, 22);

  /* 光照：轻补光，保住照片的黑暗低调氛围 */
  scene.add(new THREE.HemisphereLight(0xdfe6f0, 0x1a1712, 1.25));
  var warm = new THREE.DirectionalLight(0xffd9a0, 0.4);
  warm.position.set(4, 6, 8);
  scene.add(warm);

  var loader = new THREE.TextureLoader();
  loader.setCrossOrigin('anonymous');

  var plane, dust, dustGeo, dustN = 500, dustSeed = new Float32Array(dustN);
  loader.load(PHOTO, function (tex) {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    var depthMap = buildDepth(tex.image);
    var geo = new THREE.PlaneGeometry(46, 25.9, 150, 85);
    var mat = new THREE.MeshStandardMaterial({
      map: tex,
      displacementMap: depthMap,
      displacementScale: 3.0,
      displacementBias: -1.5,
      roughness: 0.96,
      metalness: 0
    });
    plane = new THREE.Mesh(geo, mat);
    plane.position.z = -6;
    scene.add(plane);
  });

  /* 尘埃粒子 */
  var pos = new Float32Array(dustN * 3);
  for (var i = 0; i < dustN; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 34;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 15;
    pos[i * 3 + 2] = Math.random() * 10 - 2;
    dustSeed[i] = Math.random() * 6.28;
  }
  dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    color: 0xffedc8, size: 0.075, transparent: true, opacity: 0.6,
    depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
  }));
  scene.add(dust);

  /* 相机：鼠标环绕换角度 + 滚动推进 + 缓慢呼吸漂移 */
  var mx = 0, my = 0;
  document.addEventListener('mousemove', function (e) {
    mx = (e.clientX / innerWidth - 0.5) * 2;
    my = (e.clientY / innerHeight - 0.5) * 2;
  }, { passive: true });

  var scrollT = 0;
  addEventListener('scroll', function () {
    var max = Math.max(document.body.scrollHeight - innerHeight, 1);
    scrollT = Math.min(scrollY / max, 1);
  }, { passive: true });

  addEventListener('resize', function () {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });

  var clock = new THREE.Clock();
  (function frame() {
    requestAnimationFrame(frame);
    var t = clock.getElapsedTime();
    var yaw = -mx * 0.30;
    var pitch = my * 0.14;
    var radius = 22 - scrollT * 7;
    var breathe = Math.sin(t * 0.11) * 0.55;
    camera.position.x = Math.sin(yaw) * radius + breathe;
    camera.position.y = pitch * 3 + Math.cos(t * 0.09) * 0.4;
    camera.position.z = Math.cos(yaw) * radius;
    camera.lookAt(0, 0, -6);
    // 尘埃漂浮
    var p = dustGeo.attributes.position;
    for (var k = 0; k < dustN; k++) {
      p.setY(k, p.getY(k) + Math.sin(t * 0.5 + dustSeed[k]) * 0.0022 - 0.0032);
      p.setX(k, p.getX(k) + Math.cos(t * 0.3 + dustSeed[k]) * 0.0024);
      if (p.getY(k) < -8) p.setY(k, 8);
    }
    p.needsUpdate = true;
    renderer.render(scene, camera);
  })();

  container.style.cssText = 'position:fixed;inset:0;z-index:-1;pointer-events:none;';
  body.classList.add('occ-3d-on');
})();
