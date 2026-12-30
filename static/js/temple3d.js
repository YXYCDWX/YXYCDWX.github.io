/* 真 3D 神殿废墟：Three.js 程序化建模
   石柱（凹槽/断裂/青苔）· 尘埃 · 自然光 · 鼠标与滚动换角度 */
(async function () {
  var body = document.body;
  if (!body || body.dataset.temple3d) return;
  body.dataset.temple3d = '1';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (matchMedia('(hover: none) and (pointer: coarse)').matches && innerWidth < 900) return; // 小屏移动端降级

  var THREE, OrbitControls;
  try {
    THREE = await import('three');
    ({ OrbitControls } = await import('three/addons/controls/OrbitControls.js'));
  } catch (e) {
    body.classList.add('occ-3d-fail');
    return;
  }

  var kind = (body.dataset.pagekind || 'home').toLowerCase();
  var isProjects = kind.indexOf('-projects') >= 0;
  var isDocs = kind.indexOf('-docs') >= 0 || kind.indexOf('-videos') >= 0;

  /* ---------- 程序纹理 ---------- */
  function makeCanvas(w, h) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }
  function noise(ctx, w, h, n, alpha) {
    for (var i = 0; i < n; i++) {
      var x = Math.random() * w, y = Math.random() * h, r = Math.random() * 2.2 + 0.4;
      var v = Math.random() < 0.5 ? 0 : 255;
      ctx.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',' + alpha + ')';
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.284); ctx.fill();
    }
  }
  // 石纹 + 裂缝 + 青苔（下部多）
  function stoneTexture(moss) {
    var c = makeCanvas(512, 512), x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 512, 512);
    g.addColorStop(0, '#cdc4b1'); g.addColorStop(0.5, '#c2b8a2'); g.addColorStop(1, '#b3a892');
    x.fillStyle = g; x.fillRect(0, 0, 512, 512);
    noise(x, 512, 512, 2600, 0.05);
    // 斑驳块
    for (var i = 0; i < 26; i++) {
      x.fillStyle = 'rgba(' + (Math.random() < 0.5 ? '90,82,66' : '236,230,216') + ',' + (Math.random() * 0.10 + 0.04).toFixed(3) + ')';
      x.beginPath();
      x.ellipse(Math.random() * 512, Math.random() * 512, Math.random() * 60 + 8, Math.random() * 30 + 6, Math.random() * 3.14, 0, 6.284);
      x.fill();
    }
    // 裂缝
    x.strokeStyle = 'rgba(74,66,52,0.35)'; x.lineWidth = 1;
    for (var j = 0; j < 7; j++) {
      x.beginPath();
      var px = Math.random() * 512, py = 0;
      x.moveTo(px, py);
      while (py < 512) { py += 20 + Math.random() * 40; px += (Math.random() - 0.5) * 46; x.lineTo(px, py); }
      x.stroke();
    }
    // 青苔：底部密集
    if (moss) {
      for (var m = 0; m < 240; m++) {
        var yy = 512 - Math.pow(Math.random(), 0.55) * 300;
        x.fillStyle = 'rgba(' + (Math.random() < 0.5 ? '94,111,78' : '72,88,58') + ',' + (Math.random() * 0.30 + 0.08).toFixed(3) + ')';
        x.beginPath(); x.arc(Math.random() * 512, yy, Math.random() * 9 + 1.5, 0, 6.284); x.fill();
      }
    }
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  // 凹槽 bump：竖向明暗条
  function fluteBump() {
    var c = makeCanvas(256, 256), x = c.getContext('2d');
    x.fillStyle = '#808080'; x.fillRect(0, 0, 256, 256);
    var slots = 8, w = 256 / slots;
    for (var i = 0; i < slots; i++) {
      var gg = x.createLinearGradient(i * w, 0, i * w + w, 0);
      gg.addColorStop(0, '#5c5c5c'); gg.addColorStop(0.35, '#9a9a9a');
      gg.addColorStop(0.5, '#c8c8c8'); gg.addColorStop(0.65, '#9a9a9a'); gg.addColorStop(1, '#5c5c5c');
      x.fillStyle = gg; x.fillRect(i * w, 0, w, 256);
    }
    noise(x, 256, 256, 700, 0.06);
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }
  // 石板地面
  function groundTexture() {
    var c = makeCanvas(512, 512), x = c.getContext('2d');
    x.fillStyle = '#b0a691'; x.fillRect(0, 0, 512, 512);
    noise(x, 512, 512, 3000, 0.06);
    x.strokeStyle = 'rgba(58,52,40,0.5)'; x.lineWidth = 2.4;
    var step = 128;
    for (var i = 0; i <= 4; i++) {
      x.beginPath(); x.moveTo(0, i * step); x.lineTo(512, i * step); x.stroke();
      x.beginPath(); x.moveTo(i * step, 0); x.lineTo(i * step, 512); x.stroke();
    }
    for (var d = 0; d < 40; d++) {
      x.strokeStyle = 'rgba(70,62,48,' + (Math.random() * 0.3 + 0.1).toFixed(2) + ')';
      x.lineWidth = 0.8;
      x.beginPath();
      var px = Math.random() * 512, py = Math.random() * 512;
      x.moveTo(px, py);
      for (var k = 0; k < 4; k++) { px += (Math.random() - 0.5) * 40; py += (Math.random() - 0.5) * 40; x.lineTo(px, py); }
      x.stroke();
    }
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(6, 6);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  // 天空穹顶渐变
  function skyTexture() {
    var c = makeCanvas(16, 256), x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#6f8698');
    g.addColorStop(0.45, '#a9b4b8');
    g.addColorStop(0.72, '#d8cdb4');
    g.addColorStop(1, '#8f8571');
    x.fillStyle = g; x.fillRect(0, 0, 16, 256);
    var t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  /* ---------- 材质 ---------- */
  var stoneMap = stoneTexture(true);
  var stonePlain = stoneTexture(false);
  var bump = fluteBump();
  function stoneMat(moss, uvRepeat) {
    var m = new THREE.MeshStandardMaterial({
      map: moss ? stoneMap : stonePlain,
      bumpMap: bump, bumpScale: 0.5,
      roughness: 0.94, metalness: 0.0,
      color: 0xffffff
    });
    if (uvRepeat) { m.map = (moss ? stoneMap : stonePlain).clone(); m.map.needsUpdate = true; m.map.repeat.set(uvRepeat, 1); }
    return m;
  }

  /* ---------- 场景基础 ---------- */
  var container = document.createElement('div');
  container.id = 'occ-3d';
  document.documentElement.appendChild(container);
  var renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  container.appendChild(renderer.domElement);

  var scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xb0a691, 0.016);
  var sky = new THREE.Mesh(
    new THREE.SphereGeometry(240, 24, 16),
    new THREE.MeshBasicMaterial({ map: skyTexture(), side: THREE.BackSide, fog: false })
  );
  scene.add(sky);

  var camera = new THREE.PerspectiveCamera(46, innerWidth / innerHeight, 0.1, 500);
  var target = new THREE.Vector3(0, 6, -10);

  /* ---------- 光：暖阳 + 天光 + 逆光 ---------- */
  var sun = new THREE.DirectionalLight(0xffe2b0, 2.6);
  sun.position.set(34, 44, 18);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -45; sun.shadow.camera.right = 45;
  sun.shadow.camera.top = 45; sun.shadow.camera.bottom = -45;
  sun.shadow.camera.far = 140;
  sun.shadow.bias = -0.0004;
  scene.add(sun);
  scene.add(new THREE.HemisphereLight(0xa8bccb, 0x6e6250, 0.85));
  var rim = new THREE.DirectionalLight(0xc4d6e4, 0.6);
  rim.position.set(-24, 18, -40);
  scene.add(rim);

  /* ---------- 地面 ---------- */
  var ground = new THREE.Mesh(
    new THREE.PlaneGeometry(160, 160),
    new THREE.MeshStandardMaterial({ map: groundTexture(), bumpMap: groundTexture(), bumpScale: 0.35, roughness: 0.96 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  /* ---------- 石柱 ---------- */
  function brokenCap(r) {
    // 断口：顶点扰动的不规则圆面
    var g = new THREE.CircleGeometry(r, 18);
    var pos = g.attributes.position;
    for (var i = 1; i < pos.count; i++) {
      pos.setZ(i, (Math.random() - 0.5) * r * 0.55);
    }
    g.computeVertexNormals();
    var mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xb5ab97, roughness: 0.95 }));
    mesh.rotation.x = Math.PI / 2;
    return mesh;
  }
  function column(x, z, h, broken, tilt) {
    var grp = new THREE.Group();
    var r = 1.15;
    // 基座两级
    var b1 = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.7, 3.6), stoneMat(true));
    b1.position.y = 0.35;
    var b2 = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.5, 3.0), stoneMat(false));
    b2.position.y = 0.95;
    grp.add(b1, b2);
    // 柱身
    var shaftH = broken ? h : h;
    var geo = new THREE.CylinderGeometry(r * 0.86, r, shaftH, 36, 1, broken);
    var mat = stoneMat(true, 1);
    mat.bumpMap.repeat.set(9, 3);
    var shaft = new THREE.Mesh(geo, mat);
    shaft.position.y = 1.2 + shaftH / 2;
    shaft.castShadow = true; shaft.receiveShadow = true;
    grp.add(shaft);
    if (broken) {
      var cap = brokenCap(r * 0.86);
      cap.position.y = 1.2 + shaftH;
      cap.rotation.z = Math.random() * 0.8;
      grp.add(cap);
    } else {
      // 柱头：echinus + 顶板
      var ech = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.12, r * 0.86, 0.5, 24), stoneMat(false));
      ech.position.y = 1.2 + shaftH + 0.25;
      var aba = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.45, 3.0), stoneMat(false));
      aba.position.y = 1.2 + shaftH + 0.72;
      ech.castShadow = aba.castShadow = true;
      grp.add(ech, aba);
    }
    if (tilt) grp.rotation.z = tilt;
    grp.position.x = x; grp.position.z = z;
    grp.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    return grp;
  }

  // 布局：按页面种类
  if (isProjects) {
    // 铸·柱廊：两排巨柱夹道，部分断裂倾斜
    [-7.5, 7.5].forEach(function (zx) {
      column(zx, -4, 13, false, 0);
      column(zx, -14, 12.4, true, 0);
      column(zx, -24, 11.6, false, (zx < 0 ? -0.02 : 0.02));
    });
    column(0, -9, 4.2, true, 0.05);          // 中央断柱残段
    column(2.2, -30, 10.5, true, -0.045);
    column(-3.4, -32, 8.6, true, 0.06);
  } else if (isDocs) {
    // 启·门拱：中央门框 + 两侧残柱
    var doorL = column(-4.6, -20, 12, false, 0);
    var doorR = column(4.6, -20, 12, false, 0);
    var lintel = new THREE.Mesh(new THREE.BoxGeometry(14.5, 1.5, 3.0), stoneMat(false));
    lintel.position.set(0, 13.6, -20);
    lintel.castShadow = true;
    scene.add(doorL, doorR, lintel);
    column(-10, -6, 6.5, true, -0.05);
    column(9.5, -30, 9.2, true, 0.04);
    column(12, -8, 11, false, 0);
  } else {
    // 灯·全景：山墙 + 柱阵
    var ped = new THREE.Group();
    var tri = new THREE.Shape();
    tri.moveTo(-9, 0); tri.lineTo(0, 4.6); tri.lineTo(9, 0); tri.lineTo(9, -1.6); tri.lineTo(-9, -1.6); tri.closePath();
    var pedGeo = new THREE.ExtrudeGeometry(tri, { depth: 2.4, bevelEnabled: false });
    var pediment = new THREE.Mesh(pedGeo, stoneMat(false));
    pediment.position.set(0, 12.4, -34);
    var arch = new THREE.Mesh(new THREE.BoxGeometry(20.5, 1.7, 2.6), stoneMat(false));
    arch.position.set(0, 11.2, -33.8);
    var frieze = new THREE.Mesh(new THREE.BoxGeometry(20.5, 1.0, 2.6), stoneMat(false));
    frieze.position.set(0, 10.2, -33.8);
    ped.add(pediment, arch, frieze);
    ped.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    scene.add(ped);
    var xs = [-12, -6, 6, 12];
    xs.forEach(function (xx, i) {
      column(xx, -26, 9.4, i === 2, i === 3 ? 0.03 : 0);
    });
    column(-16, -12, 7.2, true, -0.05);
    column(15.5, -10, 5.6, true, 0.06);
    column(-4, 2, 3.4, true, 0.08);
  }

  /* ---------- 尘埃 ---------- */
  var dustN = 700;
  var dustPos = new Float32Array(dustN * 3);
  var dustSeed = new Float32Array(dustN);
  for (var di = 0; di < dustN; di++) {
    dustPos[di * 3] = (Math.random() - 0.5) * 60;
    dustPos[di * 3 + 1] = Math.random() * 16 + 0.5;
    dustPos[di * 3 + 2] = (Math.random() - 0.5) * 60 - 8;
    dustSeed[di] = Math.random() * 6.28;
  }
  var dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  var dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    color: 0xfff0d6, size: 0.09, transparent: true, opacity: 0.55, depthWrite: false,
    blending: THREE.AdditiveBlending, sizeAttenuation: true
  }));
  scene.add(dust);

  /* ---------- 相机控制：鼠标换角度 + 滚动推进 ---------- */
  var mx = 0, my = 0;
  document.addEventListener('mousemove', function (e) {
    mx = (e.clientX / innerWidth - 0.5) * 2;
    my = (e.clientY / innerHeight - 0.5) * 2;
  }, { passive: true });

  var basePos, baseYaw;
  if (isProjects) { basePos = new THREE.Vector3(0, 5.2, 9); baseYaw = 0; }
  else if (isDocs) { basePos = new THREE.Vector3(0, 4.6, 6); baseYaw = 0; }
  else { basePos = new THREE.Vector3(14, 6.5, 20); baseYaw = 0.55; }

  var yaw = baseYaw, scrollT = 0;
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
    // 换角度：鼠标水平→环绕，垂直→仰角；滚动→下降前推
    var yawT = baseYaw - mx * 0.55;
    yaw += (yawT - yaw) * 0.045;
    var radius = 22 - scrollT * 9;
    var height = basePos.y - scrollT * 3.4 + my * 1.6;
    camera.position.set(
      Math.sin(yaw) * radius,
      Math.max(height, 1.6),
      Math.cos(yaw) * radius + (isProjects || isDocs ? -6 : 2)
    );
    target.set(mx * 2.2, 5.6 - scrollT * 2.6 - my * 1.2, -12);
    camera.lookAt(target);
    // 尘埃漂浮
    var p = dustGeo.attributes.position;
    for (var i = 0; i < dustN; i++) {
      p.setY(i, p.getY(i) + Math.sin(t * 0.4 + dustSeed[i]) * 0.0022 - 0.0035);
      p.setX(i, p.getX(i) + Math.cos(t * 0.25 + dustSeed[i]) * 0.0026);
      if (p.getY(i) < 0.3) p.setY(i, 15.5);
    }
    p.needsUpdate = true;
    renderer.render(scene, camera);
  })();

  container.style.cssText = 'position:fixed;inset:0;z-index:-1;pointer-events:none;';
  body.classList.add('occ-3d-on');
})();
