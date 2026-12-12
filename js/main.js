(function () {
  const ND = window.NOI_DUNG || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- nạp nội dung ---------- */
  $('#coverImg').src = ND.anhBia;
  $('#meImg').src = ND.anhMe;
  $('#nhaImg').src = ND.anhNha;
  const bgm = $('#bgm');
  bgm.src = ND.nhac;

  // tên cô dâu chú rể: tách từng chữ cái
  $$('.names .nm').forEach(el => {
    Array.from(el.dataset.text).forEach(ch => {
      const s = document.createElement('span');
      s.className = 'ch';
      s.textContent = ch === ' ' ? ' ' : ch;
      el.appendChild(s);
    });
  });

  // tiêu đề hiện theo từng chữ
  $$('.words').forEach(el => {
    let k = 0;
    el.dataset.words.split('|').forEach((line, li) => {
      if (li) el.appendChild(document.createElement('br'));
      line.split(' ').forEach((w, wi) => {
        if (wi) el.appendChild(document.createTextNode(' '));
        const o = document.createElement('span'); o.className = 'w';
        const i = document.createElement('span'); i.textContent = w;
        i.style.transitionDelay = (k++ * 0.09) + 's';
        o.appendChild(i); el.appendChild(o);
      });
    });
  });

  /* ---------- hiện dần khi cuộn ---------- */
  const io = new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
  $$('.rv, .rv-photo, .words').forEach(el => io.observe(el));

  /* ---------- nền sao ---------- */
  const sc = $('#stars'), sx = sc.getContext('2d');
  let stars = [];
  function sizeStars() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    sc.width = innerWidth * dpr; sc.height = innerHeight * dpr;
    sx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(110, Math.round(innerWidth * innerHeight / 12000));
    stars = Array.from({ length: n }, () => ({
      x: Math.random() * innerWidth, y: Math.random() * innerHeight,
      r: Math.random() * 1.3 + 0.2, p: Math.random() * 6.28, s: 0.6 + Math.random() * 1.6,
      v: 0.02 + Math.random() * 0.06,
    }));
  }
  sizeStars(); addEventListener('resize', () => { if (Math.abs(innerWidth - sc.width / Math.min(devicePixelRatio || 1, 1.5)) > 2) sizeStars(); });
  let lastStar = 0;
  (function drawStars(t) {
    requestAnimationFrame(drawStars);
    if (document.hidden || t - lastStar < 42) return;
    lastStar = t;
    sx.clearRect(0, 0, innerWidth, innerHeight);
    for (const s of stars) {
      s.y -= s.v; if (s.y < -2) s.y = innerHeight + 2;
      const a = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(t / 1000 * s.s + s.p)), 3);
      sx.globalAlpha = a; sx.fillStyle = '#fff4e6';
      sx.beginPath(); sx.arc(s.x, s.y, s.r, 0, 6.283); sx.fill();
      if (s.r > 1.3 && a > 0.9) { sx.fillRect(s.x - 5, s.y - 0.3, 10, 0.6); sx.fillRect(s.x - 0.3, s.y - 5, 0.6, 10); }
    }
    sx.globalAlpha = 1;
  })(0);

  /* ---------- vẽ nét chỉ sáng ---------- */
  function lenOf(el) {
    try { return el.getTotalLength(); } catch (e) {
      const a = +el.getAttribute('rx'), b = +el.getAttribute('ry');
      return Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b)));
    }
  }
  function prep(els) { els.forEach(el => { const L = lenOf(el); el._L = L; el.style.strokeDasharray = L; el.style.strokeDashoffset = L; el.style.opacity = 0; }); }
  function drawOne(el, dur, pen) {
    return new Promise(res => {
      el.style.opacity = 1;
      const L = el._L, t0 = performance.now();
      let m = null;
      try { const tb = el.transform && el.transform.baseVal.consolidate(); m = tb ? tb.matrix : null; } catch (e) {}
      (function step(now) {
        const k = clamp((now - t0) / dur);
        const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        el.style.strokeDashoffset = L * (1 - e);
        if (pen) {
          try {
            let p = el.getPointAtLength(L * e);
            if (m) p = p.matrixTransform(m);
            pen.setAttribute('cx', p.x); pen.setAttribute('cy', p.y); pen.setAttribute('opacity', 1);
          } catch (err) {}
        }
        k < 1 ? requestAnimationFrame(step) : res();
      })(t0);
    });
  }
  async function drawSeq(els, durs, pen) {
    for (let i = 0; i < els.length; i++) await drawOne(els[i], reduce ? 1 : durs[i], pen);
    if (pen) pen.setAttribute('opacity', 0);
  }

  /* ---------- BÌA ---------- */
  const stage = $('#stage'), cover = $('#bia');
  const ring = window.createRing3D ? window.createRing3D($('#ring3d')) : null;
  const title = $('#coverTitle'), arch = $('#archWrap'), hint = $('#scrollHint');
  let introDone = false;

  function ringLayout(q) {
    if (!ring) return;
    const W = stage.clientWidth, H = stage.clientHeight, mob = W < 760;
    const A = { fx: 0.5, fy: mob ? 0.68 : 0.67, d: Math.min(W * (mob ? 0.62 : 0.42), H * 0.36) };
    const B = { fx: mob ? 0.84 : 0.78, fy: mob ? 0.88 : 0.82, d: Math.min(W * (mob ? 0.24 : 0.18), H * 0.15) };
    ring.state.fx = lerp(A.fx, B.fx, q);
    ring.state.fy = lerp(A.fy, B.fy, q);
    ring.state.diam = lerp(A.d, B.d, q);
  }

  function onScroll() {
    const H = innerHeight, y = scrollY;
    const doc = document.documentElement;
    $('#progress').style.width = (100 * y / Math.max(1, doc.scrollHeight - H)) + '%';

    const span = cover.offsetHeight - H;
    const p = clamp((y - cover.offsetTop) / span);
    const q = p * p * (3 - 2 * p);
    if (introDone) {
      const mob = innerWidth < 760;
      title.style.transform = `translateY(${-q * H * (mob ? 0.11 : 0.15)}px) scale(${lerp(1, mob ? 0.8 : 0.72, q)})`;
      const a = clamp((p - 0.12) / 0.5);
      const ae = a * a * (3 - 2 * a);
      arch.style.opacity = ae;
      arch.style.transform = `translateX(-50%) translateY(${(1 - ae) * 70}px) scale(${0.88 + 0.12 * ae})`;
      hint.style.opacity = 1 - clamp(p * 4);
      ringLayout(q);
    }
    if (ring) ring.state.visible = y < cover.offsetTop + cover.offsetHeight + 50;
  }
  let ticking = false;
  const reqScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; onScroll(); }); } };
  addEventListener('scroll', reqScroll, { passive: true });
  addEventListener('resize', reqScroll);

  function resetCover() {
    introDone = false;
    $('#lineArt').classList.remove('out', 'gone');
    $('#glow').classList.remove('on');
    $('#spark').classList.remove('on');
    $('#flash').classList.remove('go');
    $$('.names .ch, #amp, #eyebrowLine, #dateLine, #scrollHint').forEach(e => e.classList.remove('on'));
    title.style.transform = ''; arch.style.opacity = 0; arch.style.transform = ''; hint.style.opacity = '';
    if (ring) { ring.state.enter = 0; ringLayout(0); }
  }

  async function intro() {
    resetCover();
    const drawEls = $$('#lineArt .draw');
    prep(drawEls);
    await sleep(300);
    $('#spark').classList.add('on');
    await sleep(500);
    await drawSeq(drawEls, [900, 560, 420, 560, 420, 800], $('#pen'));
    await sleep(250);
    $('#flash').classList.add('go');
    await sleep(140);
    $('#glow').classList.add('on');
    $('#lineArt').classList.add('out');
    setTimeout(() => $('#lineArt').classList.add('gone'), 1700);
    // nhẫn 3D bay lên
    if (ring) {
      ringLayout(0);
      const t0 = performance.now();
      (function up(now) {
        const k = clamp((now - t0) / (reduce ? 1 : 1900));
        ring.state.enter = k;
        if (k < 1) requestAnimationFrame(up);
      })(t0);
    }
    await sleep(800);
    $('#eyebrowLine').classList.add('on');
    await sleep(350);
    const nms = $$('.names .nm');
    for (const ch of nms[0].querySelectorAll('.ch')) { ch.classList.add('on'); await sleep(reduce ? 0 : 60); }
    $('#amp').classList.add('on'); await sleep(260);
    for (const ch of nms[1].querySelectorAll('.ch')) { ch.classList.add('on'); await sleep(reduce ? 0 : 60); }
    await sleep(350);
    $('#dateLine').classList.add('on');
    await sleep(700);
    introDone = true;
    document.body.classList.remove('locked');
    $('#scrollHint').classList.add('on');
    onScroll();
  }

  /* ---------- nhạc ---------- */
  const mBtn = $('#musicBtn');
  let wantMusic = true;
  function fadeTo(v, ms = 1500) {
    const s = bgm.volume, t0 = performance.now();
    (function f(now) { const k = clamp((now - t0) / ms); bgm.volume = s + (v - s) * k; if (k < 1) requestAnimationFrame(f); })(t0);
  }
  function playMusic() {
    bgm.volume = 0;
    const pr = bgm.play();
    if (pr && pr.catch) pr.catch(() => mBtn.classList.remove('on'));
    mBtn.classList.add('on'); fadeTo(0.55);
  }
  mBtn.addEventListener('click', () => {
    if (bgm.paused) { wantMusic = true; playMusic(); }
    else { wantMusic = false; bgm.pause(); mBtn.classList.remove('on'); }
  });

  /* ---------- mở quà ---------- */
  $('#openBtn').addEventListener('click', () => {
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') {
      DeviceOrientationEvent.requestPermission().catch(() => {});
    }
    playMusic();
    document.body.classList.add('opened');
    $('#gate').classList.add('gone');
    scrollTo(0, 0);
    intro();
  });

  /* ---------- cẩm nang ---------- */
  const items = $$('#checklist li');
  items.forEach(li => li.querySelector('button').addEventListener('click', () => {
    li.classList.toggle('done');
    const all = items.every(x => x.classList.contains('done'));
    $('#passMsg').classList.toggle('on', all);
    if (all) burst(li.querySelector('.box'), ['💍', '♥', '✨'], 18);
  }));

  /* ---------- lịch ---------- */
  (function calendar() {
    const el = $('#calendar');
    ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].forEach(w => el.insertAdjacentHTML('beforeend', `<div class="wd">${w}</div>`));
    const first = new Date(2026, 11, 1).getDay(); // 0 = CN
    const lead = (first + 6) % 7;
    for (let i = 0; i < lead; i++) el.insertAdjacentHTML('beforeend', '<div></div>');
    for (let d = 1; d <= 31; d++) el.insertAdjacentHTML('beforeend', `<div class="d${d === 12 ? ' hl' : ''}">${d}</div>`);
  })();

  /* ---------- bộ đếm ---------- */
  const start = new Date(ND.ngayCuoi || '2026-12-12T17:30:00+07:00').getTime();
  const cn = $$('#counter b');
  function tick() {
    let s = Math.max(0, Math.floor((Date.now() - start) / 1000));
    const d = Math.floor(s / 86400); s -= d * 86400;
    const h = Math.floor(s / 3600); s -= h * 3600;
    const m = Math.floor(s / 60); s -= m * 60;
    [d, h, m, s].forEach((v, i) => { cn[i].textContent = i ? String(v).padStart(2, '0') : v; });
  }
  tick(); setInterval(tick, 1000);

  /* ---------- album xòe ---------- */
  const fan = $('#fan');
  const album = ND.album || [];
  const cards = album.map((a, i) => {
    const f = document.createElement('figure');
    f.className = 'polaroid';
    f.innerHTML = `<img src="${a.anh}" alt="" loading="lazy"><figcaption>${a.chu || ''}</figcaption>`;
    f.style.transform = `translate(-50%,-50%) rotate(${(i % 2 ? 4 : -4) + i}deg)`;
    f.addEventListener('click', () => openModal(`<img src="${a.anh}" alt="">`));
    fan.appendChild(f);
    return f;
  });
  function spreadFan() {
    const n = cards.length, mid = (n - 1) / 2, mob = innerWidth < 760;
    const off = Math.min(innerWidth * (mob ? 0.17 : 0.17), n > 3 ? 120 : 190);
    cards.forEach((c, i) => {
      const k = i - mid;
      c.style.zIndex = 100 - Math.round(Math.abs(k) * 10);
      c.style.transitionDelay = (i * 0.12) + 's';
      c.style.transform = `translate(calc(-50% + ${k * off}px), calc(-50% + ${Math.abs(k) * 18}px)) rotate(${k * (mob ? 9 : 11)}deg)`;
    });
  }
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { spreadFan(); o.disconnect(); fan.dataset.spread = 1; } }, { threshold: 0.35 }).observe(fan);
  addEventListener('resize', () => { if (fan.dataset.spread) spreadFan(); });

  /* ---------- modal ---------- */
  const modal = $('#modal');
  function openModal(html) { $('#modalBody').innerHTML = html; modal.classList.add('on'); modal.setAttribute('aria-hidden', 'false'); }
  function closeModal() { modal.classList.remove('on'); modal.setAttribute('aria-hidden', 'true'); }
  $$('[data-close]', modal).forEach(b => b.addEventListener('click', closeModal));
  addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  /* ---------- phong bì ---------- */
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  (ND.thu || []).forEach((t, i) => {
    const e = document.createElement('button');
    e.type = 'button'; e.className = 'env rv'; e.style.setProperty('--d', (0.1 + i * 0.12) + 's');
    e.innerHTML = `<div class="env-back"></div><div class="env-letter">${esc(t.ten)}</div><div class="env-front"></div>
      <div class="env-flap"></div><div class="env-seal">♥</div><div class="env-label">${esc(t.nhan)}</div>`;
    e.addEventListener('click', async () => {
      e.classList.add('open');
      await sleep(reduce ? 0 : 1000);
      const paras = t.noiDung.trim().split(/\n\s*\n/).map(p => `<p>${esc(p)}</p>`).join('');
      openModal(`<article class="letter"><p class="l-from">${esc(t.nhan)}</p>${paras}<p class="l-sign">${esc(t.ten)}</p></article>`);
    });
    $('#envelopes').appendChild(e);
    io.observe(e);
  });

  /* ---------- ôm từ xa ---------- */
  const hugLines = [
    'Đã gửi 1 cái ôm từ xa 🤗',
    'Thêm cái nữa! Cái này kèm một cái thơm má 😚',
    'Ôm thứ ba: cái này là của bé Huyền Trân nha!',
    'Ôm thứ tư: siết chặt hơn một chút, vì con nhớ mẹ.',
    'Ôm nhiều quá rồi đó mẹ… phần còn lại con về ôm bù nha ❤️',
  ];
  let hugs = 0;
  $('#hugBtn').addEventListener('click', e => {
    $('#hugMsg').textContent = hugLines[Math.min(hugs, hugLines.length - 1)];
    hugs++;
    burst(e.currentTarget, ['♥', '❤', '🤗', '♡'], 26);
  });

  function burst(el, chars, n) {
    if (reduce) return;
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span');
      s.className = 'fly';
      s.textContent = chars[i % chars.length];
      s.style.left = cx + 'px'; s.style.top = cy + 'px';
      s.style.color = ['#c2185b', '#e0306f', '#8e1b2e', '#f2a7c0'][i % 4];
      s.style.fontSize = (16 + Math.random() * 18) + 'px';
      document.body.appendChild(s);
      const a = Math.random() * Math.PI * 2, d = 80 + Math.random() * 160;
      const dx = Math.cos(a) * d, dy = Math.sin(a) * d - 120;
      s.animate([
        { transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1) rotate(${(Math.random() - .5) * 60}deg)`, opacity: 1, offset: .6 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy - 80}px)) scale(.8)`, opacity: 0 },
      ], { duration: 1400 + Math.random() * 600, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => s.remove();
    }
  }

  /* ---------- video ---------- */
  const vid = $('#wishVideo'), screen = vid.parentElement;
  let musicBeforeVideo = false;
  if (!ND.video) screen.classList.add('waiting');
  else {
    vid.addEventListener('error', () => screen.classList.add('waiting'));
    vid.addEventListener('loadedmetadata', () => screen.classList.remove('waiting'));
    vid.src = ND.video;
  }
  vid.addEventListener('play', () => { musicBeforeVideo = !bgm.paused; if (musicBeforeVideo) { bgm.pause(); mBtn.classList.remove('on'); } });
  const resume = () => { if (musicBeforeVideo && wantMusic) playMusic(); musicBeforeVideo = false; };
  vid.addEventListener('pause', resume);
  vid.addEventListener('ended', resume);

  /* ---------- kết ---------- */
  const endEls = $$('.end-rings .draw2');
  let petalTimer = null;
  new IntersectionObserver(es => {
    const vis = es[0].isIntersecting;
    if (vis) {
      prep(endEls);
      drawSeq(endEls, [600, 450, 600, 450]);
      if (!petalTimer && !reduce) petalTimer = setInterval(petal, 380);
    } else if (petalTimer) { clearInterval(petalTimer); petalTimer = null; }
  }, { threshold: 0.35 }).observe($('#ket'));
  function petal() {
    const s = document.createElement('span');
    s.className = 'petal';
    s.textContent = Math.random() < 0.6 ? '♥' : '❀';
    s.style.left = Math.random() * 100 + 'vw';
    s.style.fontSize = (10 + Math.random() * 16) + 'px';
    s.style.opacity = 0.5 + Math.random() * 0.5;
    document.body.appendChild(s);
    const drift = (Math.random() - 0.5) * 160;
    s.animate([
      { transform: 'translate(0,0) rotate(0)' },
      { transform: `translate(${drift}px, ${innerHeight + 60}px) rotate(${(Math.random() - .5) * 720}deg)` },
    ], { duration: 6000 + Math.random() * 4000, easing: 'linear' }).onfinish = () => s.remove();
  }

  $('#replayBtn').addEventListener('click', () => {
    document.documentElement.style.scrollBehavior = 'auto';
    scrollTo(0, 0);
    document.documentElement.style.scrollBehavior = '';
    document.body.classList.add('locked');
    intro();
  });

  onScroll();
})();
