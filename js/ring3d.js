/* Nhẫn kim cương 3D (three.js r128) */
window.createRing3D = function (canvas) {
  if (!window.THREE) return null;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: (window.devicePixelRatio || 1) < 1.5, powerPreference: 'high-performance' });
  } catch (e) { return null; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  cam.position.set(0, 0, 9);

  // Môi trường phản chiếu: vẽ "phòng chụp" bằng canvas
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 0, 512);
  bg.addColorStop(0, '#5a1438'); bg.addColorStop(0.5, '#25081a'); bg.addColorStop(1, '#0d0308');
  g.fillStyle = bg; g.fillRect(0, 0, 1024, 512);
  const soft = (x, y, w, h, col) => {
    const gr = g.createRadialGradient(x, y, 0, x, y, Math.max(w, h));
    gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - w * 2, y - h * 2, w * 4, h * 4);
  };
  g.fillStyle = '#ffffff';
  g.fillRect(120, 120, 140, 60); g.fillRect(620, 90, 220, 40); g.fillRect(420, 300, 60, 120);
  soft(190, 150, 120, 60, 'rgba(255,255,255,.9)');
  soft(730, 110, 160, 50, 'rgba(255,240,230,.9)');
  soft(900, 330, 120, 90, 'rgba(255,120,170,.7)');
  soft(300, 400, 160, 60, 'rgba(255,200,150,.5)');
  soft(520, 40, 200, 40, 'rgba(255,255,255,.8)');
  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.encoding = THREE.sRGBEncoding;
  const pm = new THREE.PMREMGenerator(renderer);
  const env = pm.fromEquirectangular(tex).texture;
  scene.environment = env;

  const ring = new THREE.Group();
  const holder = new THREE.Group();
  holder.add(ring);
  scene.add(holder);

  // Đai nhẫn: xoay một mặt cắt bo tròn quanh trục
  const prof = [];
  const rIn = 1.42, rOut = 1.6, hw = 0.2;
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const r = (rIn + rOut) / 2 + Math.cos(a) * (rOut - rIn) / 2 * 1.02;
    const y = Math.sin(a) * hw * (0.85 + 0.15 * Math.abs(Math.cos(a)));
    prof.push(new THREE.Vector2(r, y));
  }
  const metal = new THREE.MeshStandardMaterial({ color: 0xf4f2f6, metalness: 1, roughness: 0.1, envMapIntensity: 1.9 });
  const band = new THREE.Mesh(new THREE.LatheGeometry(prof, 180), metal);
  band.rotation.x = Math.PI / 2;
  ring.add(band);

  // Viên kim cương chính (giác cắt tròn)
  const gemProf = [
    new THREE.Vector2(0.001, -0.62), new THREE.Vector2(0.66, -0.02), new THREE.Vector2(0.68, 0.04),
    new THREE.Vector2(0.46, 0.3), new THREE.Vector2(0.001, 0.32),
  ];
  const gemGeo = new THREE.LatheGeometry(gemProf, 16);
  gemGeo.computeVertexNormals();
  const gemMat = new THREE.MeshPhysicalMaterial({
    color: 0x9fe9ff, metalness: 0.25, roughness: 0, clearcoat: 1, clearcoatRoughness: 0,
    envMapIntensity: 2.4, flatShading: true, emissive: 0x0b4a66, emissiveIntensity: 0.55,
    transparent: true, opacity: 0.94,
  });
  const gem = new THREE.Mesh(gemGeo, gemMat);
  gem.position.set(0, 2.18, 0);
  ring.add(gem);

  // Chấu giữ đá
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.75, 8), metal);
    p.position.set(Math.cos(a) * 0.52, 1.88, Math.sin(a) * 0.52);
    p.lookAt(Math.cos(a) * 0.66, 2.3, Math.sin(a) * 0.66);
    p.rotateX(Math.PI / 2);
    ring.add(p);
  }
  const basket = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 10, 40), metal);
  basket.rotation.x = Math.PI / 2; basket.position.y = 1.7;
  ring.add(basket);

  // Hạt đá nhỏ hai bên vai nhẫn
  const small = new THREE.MeshPhysicalMaterial({ color: 0xeefbff, metalness: 0.2, roughness: 0, envMapIntensity: 3, flatShading: true, clearcoat: 1 });
  const sg = new THREE.OctahedronGeometry(0.075, 0);
  [-1, 1].forEach(side => {
    for (let k = 0; k < 7; k++) {
      const a = Math.PI / 2 + side * (0.2 + k * 0.105);
      const s = new THREE.Mesh(sg, small);
      s.position.set(Math.cos(a) * 1.62, Math.sin(a) * 1.62, 0);
      s.rotation.set(k, k * 2, 0);
      ring.add(s);
    }
  });

  // Đốm lấp lánh
  const spr = document.createElement('canvas'); spr.width = spr.height = 64;
  const sx = spr.getContext('2d');
  const sgr = sx.createRadialGradient(32, 32, 0, 32, 32, 32);
  sgr.addColorStop(0, 'rgba(255,255,255,1)'); sgr.addColorStop(0.25, 'rgba(255,255,255,.6)'); sgr.addColorStop(1, 'rgba(255,255,255,0)');
  sx.fillStyle = sgr; sx.fillRect(0, 0, 64, 64);
  sx.fillStyle = 'rgba(255,255,255,.9)'; sx.fillRect(31, 0, 2, 64); sx.fillRect(0, 31, 64, 2);
  const sparkTex = new THREE.CanvasTexture(spr);
  const sparks = [];
  for (let i = 0; i < 7; i++) {
    const m = new THREE.SpriteMaterial({ map: sparkTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 });
    const s = new THREE.Sprite(m);
    s.position.set((Math.random() - 0.5) * 1.1, 2.0 + Math.random() * 0.5, 0.35 + Math.random() * 0.3);
    s.userData.ph = Math.random() * 10; s.userData.sp = 1 + Math.random() * 2;
    ring.add(s); sparks.push(s);
  }

  const key = new THREE.DirectionalLight(0xffffff, 1.2); key.position.set(3, 4, 6); scene.add(key);
  const rim = new THREE.PointLight(0xff7fb0, 1.4, 20); rim.position.set(-4, -2, 3); scene.add(rim);
  scene.add(new THREE.AmbientLight(0xffffff, 0.15));

  // trạng thái điều khiển từ bên ngoài
  const st = { enter: 0, fx: 0.5, fy: 0.64, diam: 300, tiltX: 0, tiltY: 0, visible: false };
  let W = 1, H = 1;
  function resize() {
    const r = canvas.getBoundingClientRect();
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    renderer.setSize(W, H, false);
    cam.aspect = W / H; cam.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  const viewH = 2 * cam.position.z * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
  const t0 = performance.now();
  let running = true;
  function frame(now) {
    if (!running) return;
    requestAnimationFrame(frame);
    if (!st.visible || document.hidden) return;
    const t = (now - t0) / 1000;
    const e = st.enter;
    const ease = 1 - Math.pow(1 - e, 3);
    const viewW = viewH * cam.aspect;
    const worldPerPx = viewH / H;
    const scale = (st.diam * worldPerPx) / 3.6;
    const x = (st.fx - 0.5) * viewW;
    const y = (0.5 - st.fy) * viewH - 0.35 * scale;
    holder.position.set(x, y - (1 - ease) * viewH * 0.75, 0);
    holder.scale.setScalar(scale * (0.7 + 0.3 * ease));
    ring.rotation.y = t * 0.45 + (1 - ease) * 4 + st.tiltY;
    ring.rotation.x = -0.32 + Math.sin(t * 0.8) * 0.06 + st.tiltX;
    ring.rotation.z = Math.sin(t * 0.5) * 0.05;
    holder.position.y += Math.sin(t * 1.2) * 0.06 * scale;
    sparks.forEach(s => {
      const v = Math.max(0, Math.sin(t * s.userData.sp * 2 + s.userData.ph));
      s.material.opacity = Math.pow(v, 6) * ease;
      s.scale.setScalar(0.25 + 0.55 * Math.pow(v, 4));
    });
    renderer.render(scene, cam);
  }
  requestAnimationFrame(frame);

  // nghiêng theo chuột / điện thoại
  window.addEventListener('pointermove', e => {
    st.tiltY = ((e.clientX / window.innerWidth) - 0.5) * 0.6;
    st.tiltX = ((e.clientY / window.innerHeight) - 0.5) * 0.3;
  });
  window.addEventListener('deviceorientation', e => {
    if (e.gamma == null) return;
    st.tiltY = Math.max(-0.6, Math.min(0.6, e.gamma / 60));
    st.tiltX = Math.max(-0.3, Math.min(0.3, (e.beta - 45) / 120));
  });

  return { state: st, resize, renderOnce: () => {} };
};
