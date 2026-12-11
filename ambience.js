/* 場景動態：每個場景加上持續的環境動畫（蒸氣、火焰、火花、煙霧、煙花、扶手電梯、塵埃光點等）。純視覺，不影響遊戲內容和規則。 */
(function () {
  'use strict';
  const stage = document.getElementById('stage');
  if (!stage) return;

  // ---------- 場景效果表（座標為相片百分比 x, y） ----------
  // steam: 蒸氣  fire: 火焰閃爍  sparks: 火花  smoke: 煙霧  fw: 煙花  esc: 扶手電梯移動  dust: 陽光塵埃  glow: 燈光閃爍  ray: 窗光
  const SCENES = {
    'spot:0.0': [
      { t: 'steam', x: 30.5, y: 41, w: 7, h: 30, n: 9, a: 0.55 },
      { t: 'fire', x: 48.6, y: 52.5, w: 4.2, h: 11 },
    ],
    'bg:kitchen': [
      { t: 'sun', x: 45, y: 20, w: 55, h: 70, n: 3, a: 0.22, size: 0.3 },
      { t: 'dust', x: 60, y: 5, w: 35, h: 60, n: 26 },
    ],
    'spot:1.0': [{ t: 'breathe', rects: [[52, 12, 19, 76], [75, 12, 17, 76]], amp: 0.016, sway: 0.018, speed: 1.8 },
      
      { t: 'dust', x: 20, y: 0, w: 75, h: 55, n: 24, warm: true },
      { t: 'ball', x: 34.2, y: 17.5, r: 2.1 },
    ],
    'bg:court': [
      { t: 'sun', x: 0, y: 40, w: 100, h: 55, n: 3, a: 0.14, size: 0.35 },
      { t: 'dust', x: 30, y: 0, w: 50, h: 60, n: 22 },
    ],
    'spot:2.0': [{ t: 'dust', x: 5, y: 0, w: 50, h: 60, n: 20 }],
    'bg:clinic': [{ t: 'dust', x: 60, y: 0, w: 40, h: 70, n: 22 }],
    'spot:3.0': [{ t: 'breathe', rects: [[12, 6, 50, 60]], amp: 0.012, sway: 0.03, speed: 3.2 }, { t: 'dust', x: 0, y: 0, w: 40, h: 40, n: 18, warm: true }],
    'spot:3.1': [{ t: 'breathe', rects: [[39, 20, 16, 69]], amp: 0.014, sway: 0.02, bob: 0.008, speed: 2.6 }, { t: 'foliage', rect: [0, 32, 24, 66], amp: 0.5 }, { t: 'curtain', rect: [26, 0, 13, 64], amp: 0.9 }, { t: 'sun', x: 20, y: 55, w: 60, h: 40, n: 3, a: 0.2 }, { t: 'dust', x: 0, y: 0, w: 30, h: 70, n: 20 }, { t: 'ray', x: 0, y: 0, w: 45, h: 100 }],
    'spot:3.2': [{ t: 'breathe', rects: [[50, 8, 19, 36]], amp: 0.02, sway: 0.03, bob: 0.03, speed: 2.2 }, { t: 'foliage', rect: [0, 0, 30, 85], amp: 0.5 }, { t: 'leaves', x: 0, y: 0, w: 40, h: 50, n: 7 }, { t: 'dust', x: 0, y: 0, w: 60, h: 60, n: 14 }],
    'bg:home': [{ t: 'sun', x: 40, y: 30, w: 60, h: 60, n: 3, a: 0.16, size: 0.3 }, { t: 'dust', x: 55, y: 0, w: 40, h: 60, n: 22 }],
    'bg:desk': [{ t: 'dust', x: 0, y: 0, w: 45, h: 60, n: 18 }],
    'bg:living': [{ t: 'dust', x: 30, y: 0, w: 40, h: 70, n: 24 }, { t: 'ray', x: 25, y: 0, w: 50, h: 100 }],
    'bg:park': [{ t: 'foliage', rect: [0, 0, 100, 75], amp: 0.45 }, { t: 'leaves', x: 20, y: 0, w: 70, h: 60, n: 9 }],
    'spot:5.1': [{ t: 'breathe', rects: [[10, 38, 8, 24], [26, 40, 9, 22], [57, 46, 9, 18]], amp: 0.02, sway: 0.02, bob: 0.01, speed: 2.4 }, { t: 'dust', x: 0, y: 0, w: 100, h: 50, n: 14 }, { t: 'carlights', pts: [[86, 45], [95, 46]] }],
    'spot:6.0': [{ t: 'breathe', rects: [[38, 40, 26, 46]], amp: 0.015, sway: 0.025, speed: 2.4 },
      
      { t: 'smoke', x: 0, y: 0, w: 100, h: 100, n: 14, a: 0.3, drift: 1.3 },
      { t: 'fire', x: 60.6, y: 72.2, w: 1.6, h: 3.6, small: true },
      { t: 'fire', x: 22.3, y: 48.2, w: 2.2, h: 2.6, blue: true },
    ],
    'spot:6.1': [{ t: 'dust', x: 0, y: 0, w: 40, h: 80, n: 20 }, { t: 'ray', x: 0, y: 0, w: 40, h: 100 }],
    'bg:building': [{ t: 'smoke', x: 0, y: 0, w: 100, h: 100, n: 12, a: 0.26, drift: 1.3 }, { t: 'glow', pts: [[96.5, 7]], color: '80,255,120', r: 2.2 }],
    'spot:7.0': [{ t: 'gas', x: 49, y: 10, w: 2, h: 50 }, { t: 'haze', x: 30, y: 0, w: 40, h: 100 }, { t: 'dust', x: 0, y: 0, w: 25, h: 70, n: 16 }],
    'bg:gas': [
      { t: 'steam', x: 46.5, y: 61, w: 6, h: 24, n: 8, a: 0.5 },
      { t: 'fire', x: 46.5, y: 68.5, w: 3.5, h: 3, blue: true, under: true },
    ],
    'spot:8.0': [
      { t: 'sparks', x: 79.3, y: 62.5, n: 14 },
      { t: 'dust', x: 30, y: 0, w: 40, h: 50, n: 14, warm: true },
    ],
    'bg:shock': [{ t: 'dust', x: 40, y: 0, w: 30, h: 60, n: 16, warm: true }],
    'spot:9.0': [{ t: 'breathe', rects: [[36, 20, 15, 52], [49, 22, 16, 50], [64, 20, 18, 40]], amp: 0.02, sway: 0.03, bob: 0.025, speed: 4.2 }, { t: 'dust', x: 20, y: 0, w: 80, h: 50, n: 16 }, { t: 'glow', pts: [[77, 17], [83.5, 17.5]], color: '255,220,120', r: 1.6 }],
    'bg:mall': [
      { t: 'esc', poly: [[86.5, 28], [100, 8], [100, 31], [93.5, 40]], dir: [1, -1.1], gap: 3.2 },
      { t: 'dust', x: 0, y: 0, w: 100, h: 40, n: 14 },
    ],
    'bg:board': [
      { t: 'esc', poly: [[0, 0], [27, 0], [31, 11], [0, 40]], dir: [1, 1.1], gap: 4 },
      { t: 'esc', poly: [[12, 0], [36, 0], [9, 55], [0, 55], [0, 42]], dir: [1, 1.3], gap: 4 },
      { t: 'dust', x: 30, y: 0, w: 60, h: 50, n: 12 },
    ],
    'spot:11.2': [{ t: 'breathe', rects: [[0.0, 58, 12.6, 42], [11.1, 58, 12.6, 42], [22.2, 58, 12.6, 42], [33.3, 58, 12.6, 42], [44.4, 58, 12.6, 42], [55.6, 58, 12.6, 42], [66.7, 58, 12.6, 42], [77.8, 58, 12.6, 42], [88.9, 58, 12.6, 42]], amp: 0.018, sway: 0.016, speed: 1.5 },
      
      { t: 'lantern', pts: [[3, 22], [74, 19], [78, 20.5], [82.5, 22], [86.5, 23]], r: 2.4 },
      { t: 'balloons', x: 88, y: 30, w: 9, h: 16 },
      { t: 'dust', x: 0, y: 10, w: 100, h: 60, n: 14 },
    ],
    'spot:11.3': [{ t: 'breathe', rects: [[0.0, 50, 10.8, 50], [9.3, 50, 10.8, 50], [18.7, 50, 10.8, 50], [28.0, 50, 10.8, 50], [37.3, 50, 10.8, 50], [46.7, 50, 10.8, 50], [55, 55, 10, 36]], amp: 0.02, sway: 0.016, speed: 1.4 },
      { t: 'dust', x: 0, y: 0, w: 100, h: 40, n: 14 }],
    'bg:crowd': [
      { t: 'fw', pts: [[36, 20], [50, 16], [60, 25], [22, 30]], period: 2.4 },
      { t: 'lantern', pts: [[8, 27], [13, 30], [18, 27]], r: 3 },
    ],
    'bg:queue': [
      { t: 'fw', pts: [[45, 22], [56, 18], [64, 28]], period: 2.6 },
      { t: 'shimmer', x: 35, y: 55, w: 65, h: 45 },
    ],
    'bg:phone': [
      { t: 'monitors', rects: [[77, 3, 22, 20], [70, 26, 12, 14], [83, 25, 8, 15], [92, 25, 8, 15], [66, 42, 12, 13], [79, 41, 10, 14], [90, 41, 10, 14], [60, 52, 8, 10]] },
      { t: 'glow', pts: [[20, 47]], color: '255,60,60', r: 3, slow: true },
    ],
  };

  // 相片卡（題目旁邊的小圖）
  const PICS = {
    p_smoke: [{ t: 'smoke', x: 0, y: 0, w: 100, h: 100, n: 8, a: 0.22, drift: 1 }],
    p_tap: [{ t: 'water', x: 42, y: 30, w: 10, h: 55 }],
  };

  // ---------- 工具 ----------
  const rnd = (a, b) => a + Math.random() * (b - a);
  let puff = null;
  function puffSprite(rgb) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(0.5, `rgba(${rgb},0.45)`); g.addColorStop(1, `rgba(${rgb},0)`);
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    return c;
  }
  const sprites = {};
  const sprite = (rgb) => (sprites[rgb] || (sprites[rgb] = puffSprite(rgb)));


  // ---------- 相片局部：擷取、樹葉飄動、物件輕微擺動 ----------
  const srcCache = {};
  function hostSrc(host) {
    const bg = (host.style && host.style.backgroundImage) || '';
    const m = bg.match(/url\(["']?([^"')]+)["']?\)/);
    if (m) return m[1];
    const im = host.querySelector && host.querySelector('img');
    return im ? im.getAttribute('src') : null;
  }
  function loadSrc(src, cb) {
    let e = srcCache[src];
    if (!e) { e = srcCache[src] = { img: new Image(), cbs: [] }; e.img.onload = () => { e.ok = true; e.cbs.forEach((f) => f()); e.cbs = []; }; e.img.src = src; }
    if (e.ok) cb(e.img); else e.cbs.push(() => cb(e.img));
  }
  // 由相片擷取百分比區域 [x, y, w, h]
  function regionCanvas(img, r, maxW) {
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const sx = iw * r[0] / 100, sy = ih * r[1] / 100, sw = iw * r[2] / 100, sh = ih * r[3] / 100;
    const c = document.createElement('canvas');
    const k = Math.min(1, (maxW || 640) / sw);
    c.width = Math.max(1, Math.round(sw * k)); c.height = Math.max(1, Math.round(sh * k));
    c.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
    return c;
  }
  function maskGreen(c) {
    const x = c.getContext('2d'); const d = x.getImageData(0, 0, c.width, c.height); const p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      const r = p[i], g = p[i + 1], b = p[i + 2];
      const ex = g - Math.max(r, b) - 6;
      let a = Math.max(0, Math.min(1, ex / 16));
      if (g < 40 || (r + g + b) > 600) a = 0;
      p[i + 3] = Math.round(a * 255);
    }
    x.putImageData(d, 0, 0);
    return c;
  }
  function feather(c, px) {
    const x = c.getContext('2d');
    const m = document.createElement('canvas'); m.width = c.width; m.height = c.height;
    const mx = m.getContext('2d');
    mx.fillStyle = '#fff'; mx.filter = `blur(${px}px)`; mx.fillRect(px * 2, px * 2, c.width - px * 4, c.height - px * 4);
    x.globalCompositeOperation = 'destination-in'; x.drawImage(m, 0, 0); x.globalCompositeOperation = 'source-over';
    return c;
  }

  // ---------- 畫布管理 ----------
  const layers = []; // {cv, ctx, host, effects, key, parts}
  function makeLayer(host, key, effects) {
    const cv = document.createElement('canvas');
    cv.className = 'amb'; cv.setAttribute('aria-hidden', 'true');
    host.appendChild(cv);
    const L = { cv, ctx: cv.getContext('2d'), host, key, effects: effects.map((e) => Object.assign({ parts: [], host }, e)), t0: performance.now() };
    layers.push(L);
    return L;
  }
  function clearLayers() { layers.forEach((L) => L.cv.remove()); layers.length = 0; }

  function currentKey() {
    if (document.body.classList.contains('gl-on')) return null;
    const sb = stage.querySelector('.scenebox');
    const bg = (sb ? sb.style.backgroundImage : stage.style.backgroundImage) || '';
    let m = bg.match(/spot\/([\d.]+)\.webp/);
    if (m) return { key: 'spot:' + m[1], host: sb || stage, box: !!sb };
    m = bg.match(/bg\/([\w]+)\.webp/);
    if (m) return { key: 'bg:' + m[1], host: stage, box: false };
    return null;
  }
  let lastSig = '';
  function sync() {
    const info = currentKey();
    const pics = [...stage.querySelectorAll('.photo img')].map((im) => { const m = (im.getAttribute('src') || '').match(/img\/([\w]+)\.webp/); return m ? m[1] : ''; });
    const sig = (info ? info.key : '') + '|' + pics.join(',') + '|' + stage.className;
    if (sig === lastSig && layers.every((L) => L.cv.isConnected)) return;
    lastSig = sig;
    clearLayers();
    if (info && SCENES[info.key]) makeLayer(info.host, info.key, SCENES[info.key]);
    stage.querySelectorAll('.photo img').forEach((im) => {
      const m = (im.getAttribute('src') || '').match(/img\/([\w]+)\.webp/);
      if (m && PICS[m[1]]) { const ph = im.parentElement; ph.classList.add('ambHost'); makeLayer(ph, 'pic:' + m[1], PICS[m[1]]); }
    });
  }

  // 計算相片在 host 內顯示的矩形（cover 置中）
  function imageRect(L) {
    const w = L.host.clientWidth, h = L.host.clientHeight;
    if (L.host !== stage) return { x: 0, y: 0, w, h };
    const s = Math.max(w / 16, h / 9);
    const iw = 16 * s, ih = 9 * s;
    return { x: (w - iw) / 2, y: (h - ih) / 2, w: iw, h: ih };
  }
  function sizeCanvas(L) {
    const w = L.host.clientWidth, h = L.host.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    if (L.cv.width !== Math.round(w * dpr) || L.cv.height !== Math.round(h * dpr)) {
      L.cv.width = Math.round(w * dpr); L.cv.height = Math.round(h * dpr);
      L.cv.style.width = w + 'px'; L.cv.style.height = h + 'px';
    }
    L.dpr = dpr;
  }

  // ---------- 效果繪製（座標系統：相片像素） ----------
  function drawSteam(ctx, e, R, t, dt) {
    const X = (p) => R.x + R.w * p / 100, Y = (p) => R.y + R.h * p / 100;
    const rate = e.n / 2.6;
    e.acc = (e.acc || 0) + dt * rate;
    while (e.acc >= 1) { e.acc -= 1; e.parts.push({ x: rnd(-0.5, 0.5) * e.w, y: 0, age: 0, life: rnd(2.6, 3.8), s: rnd(0.5, 0.9), ph: rnd(0, 6.28), sp: rnd(0.8, 1.2) }); }
    const sp = sprite('255,255,255');
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    e.parts = e.parts.filter((p) => p.age < p.life);
    e.parts.forEach((p) => {
      p.age += dt;
      const u = p.age / p.life;
      const y = p.y - u * e.h * p.sp;
      const x = p.x + Math.sin(p.age * 1.6 + p.ph) * e.w * 0.35 * u + u * e.w * 0.25;
      const size = R.w * (e.w / 100) * (0.45 + u * 1.3) * p.s;
      const a = e.a * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (1 - u * 0.3);
      ctx.globalAlpha = Math.max(0, a);
      ctx.drawImage(sp, X(e.x + x) - size / 2, Y(e.y + y) - size / 2, size, size);
    });
    ctx.restore();
  }
  function drawFire(ctx, e, R, t) {
    const cx = R.x + R.w * e.x / 100, by = R.y + R.h * e.y / 100;
    const w = R.w * e.w / 100, h = R.h * e.h / 100;
    const fl = 0.82 + 0.12 * Math.sin(t * 17) + 0.06 * Math.sin(t * 29 + 1.3) + 0.05 * Math.sin(t * 41 + 0.7);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    // 光暈
    const gl = sprite(e.blue ? '80,150,255' : '255,150,40');
    const gs = Math.max(w, h) * 3.2 * fl;
    ctx.globalAlpha = e.small ? 0.35 : 0.3;
    ctx.drawImage(gl, cx - gs / 2, by - h * 0.5 - gs / 2, gs, gs);
    const tongues = e.small ? 2 : 4;
    for (let i = 0; i < tongues; i++) {
      const off = (i - (tongues - 1) / 2) * w * 0.28;
      const ph = i * 1.7;
      const sway = Math.sin(t * (9 + i * 2.3) + ph) * w * 0.18;
      const hh = h * (0.65 + 0.35 * Math.abs(Math.sin(t * (7 + i * 1.9) + ph))) * (i === Math.floor(tongues / 2) ? 1.15 : 0.85);
      const ww = w * (0.55 - i * 0.05);
      const base = e.under ? by + hh * 0.2 : by;
      const tip = e.under ? base + hh : base - hh;
      const g = ctx.createLinearGradient(0, base, 0, tip);
      if (e.blue) { g.addColorStop(0, 'rgba(190,225,255,0.85)'); g.addColorStop(0.45, 'rgba(60,130,255,0.6)'); g.addColorStop(1, 'rgba(30,60,220,0)'); }
      else { g.addColorStop(0, 'rgba(255,245,190,0.9)'); g.addColorStop(0.4, 'rgba(255,170,40,0.7)'); g.addColorStop(1, 'rgba(255,60,0,0)'); }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(cx + off - ww / 2, base);
      ctx.quadraticCurveTo(cx + off - ww * 0.55, (base + tip) / 2, cx + off + sway, tip);
      ctx.quadraticCurveTo(cx + off + ww * 0.55, (base + tip) / 2, cx + off + ww / 2, base);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  function drawSparks(ctx, e, R, t, dt) {
    const cx = R.x + R.w * e.x / 100, cy = R.y + R.h * e.y / 100;
    // 間歇放電：每 0.35–0.9 秒爆發一次
    e.next = e.next === undefined ? 0.2 : e.next - dt;
    if (e.next <= 0) {
      e.next = rnd(0.25, 0.8);
      const n = Math.round(rnd(4, e.n));
      for (let i = 0; i < n; i++) { const a = rnd(-Math.PI, 0.2); const v = rnd(0.04, 0.16) * R.w; e.parts.push({ x: cx, y: cy, vx: Math.cos(a) * v * rnd(0.5, 1.3), vy: Math.sin(a) * v, age: 0, life: rnd(0.25, 0.6) }); }
      e.flash = 1;
    }
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (e.flash > 0) {
      const s = R.w * 0.06 * (0.6 + e.flash * 0.6);
      ctx.globalAlpha = 0.8 * e.flash;
      ctx.drawImage(sprite('255,240,180'), cx - s / 2, cy - s / 2, s, s);
      e.flash -= dt * 6;
    }
    e.parts = e.parts.filter((p) => p.age < p.life);
    ctx.lineCap = 'round';
    e.parts.forEach((p) => {
      p.age += dt; p.vy += R.h * 0.35 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      const u = p.age / p.life;
      ctx.globalAlpha = 1 - u;
      ctx.strokeStyle = u < 0.4 ? 'rgba(255,255,220,1)' : 'rgba(255,190,60,1)';
      ctx.lineWidth = Math.max(1, R.w * 0.0022 * (1 - u));
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035); ctx.stroke();
    });
    ctx.restore();
  }
  function drawSmoke(ctx, e, R, t, dt) {
    const X = (p) => R.x + R.w * p / 100, Y = (p) => R.y + R.h * p / 100;
    if (!e.init) { e.init = true; for (let i = 0; i < e.n; i++) e.parts.push({ x: rnd(e.x, e.x + e.w), y: rnd(e.y, e.y + e.h), s: rnd(0.25, 0.6), v: rnd(0.6, 1.6) * (e.drift || 1), ph: rnd(0, 6.28), o: rnd(0.5, 1) }); }
    const sp = sprite('150,150,155');
    ctx.save();
    e.parts.forEach((p) => {
      p.x += p.v * dt * 3.2; p.y -= p.v * dt * 0.5;
      if (p.x > e.x + e.w + 30) p.x = e.x - 30;
      if (p.y < e.y - 30) p.y = e.y + e.h + 20;
      const size = R.w * p.s;
      ctx.globalAlpha = e.a * p.o * (0.8 + 0.2 * Math.sin(t * 0.7 + p.ph));
      ctx.drawImage(sp, X(p.x) - size / 2, Y(p.y + Math.sin(t * 0.5 + p.ph) * 2) - size / 2, size, size);
    });
    ctx.restore();
  }
  const FW_COLORS = ['255,80,90', '255,210,80', '120,200,255', '200,120,255', '120,255,170', '255,150,220'];
  function drawFw(ctx, e, R, t, dt) {
    e.next = e.next === undefined ? 0 : e.next - dt;
    if (e.next <= 0) {
      e.next = e.period * rnd(0.6, 1.1);
      const p = e.pts[Math.floor(Math.random() * e.pts.length)];
      const col = FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)];
      const n = 46;
      const ps = [];
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + rnd(-0.05, 0.05); const v = rnd(0.7, 1) * R.w * 0.07; ps.push({ a, v }); }
      e.bursts = e.bursts || [];
      e.bursts.push({ x: R.x + R.w * (p[0] + rnd(-3, 3)) / 100, y: R.y + R.h * (p[1] + rnd(-3, 3)) / 100, age: 0, life: rnd(1.4, 2), ps, col });
    }
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    e.bursts = (e.bursts || []).filter((b) => b.age < b.life);
    e.bursts.forEach((b) => {
      b.age += dt;
      const u = b.age / b.life;
      const ease = 1 - Math.pow(1 - u, 2.2);
      const flick = u > 0.55 ? (Math.sin(b.age * 40) > -0.3 ? 1 : 0.35) : 1;
      const sp = sprite(b.col);
      b.ps.forEach((p) => {
        const d = ease * p.v;
        const x = b.x + Math.cos(p.a) * d, y = b.y + Math.sin(p.a) * d + u * u * R.h * 0.06;
        const s = R.w * 0.012 * (1 - u * 0.5);
        ctx.globalAlpha = (1 - u) * 0.95 * flick;
        ctx.drawImage(sp, x - s / 2, y - s / 2, s, s);
      });
      if (u < 0.15) { const s = R.w * 0.08 * (1 - u / 0.15); ctx.globalAlpha = 0.8; ctx.drawImage(sprite('255,255,240'), b.x - s / 2, b.y - s / 2, s, s); }
    });
    ctx.restore();
  }
  function drawEsc(ctx, e, R, t) {
    const P = e.poly.map(([x, y]) => [R.x + R.w * x / 100, R.y + R.h * y / 100]);
    ctx.save();
    ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.clip();
    // 沿扶手電梯方向移動的梯級光帶
    const dx = e.dir[0], dy = e.dir[1]; const len = Math.hypot(dx, dy); const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux; // 垂直於移動方向
    const gap = R.w * e.gap / 100;
    const off = ((t * gap * 0.55) % gap);
    const D = Math.hypot(R.w, R.h);
    ctx.globalCompositeOperation = 'lighter';
    for (let k = -Math.ceil(D / gap) - 1; k < Math.ceil(D / gap) + 1; k++) {
      const d = k * gap + off;
      const bx = R.x + R.w / 2 + ux * d, by = R.y + R.h / 2 + uy * d;
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = Math.max(1.2, gap * 0.16);
      ctx.beginPath(); ctx.moveTo(bx - nx * D, by - ny * D); ctx.lineTo(bx + nx * D, by + ny * D); ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,0.12)';
      ctx.lineWidth = Math.max(1, gap * 0.08);
      ctx.beginPath(); ctx.moveTo(bx - nx * D + ux * gap * 0.3, by - ny * D + uy * gap * 0.3); ctx.lineTo(bx + nx * D + ux * gap * 0.3, by + ny * D + uy * gap * 0.3); ctx.stroke();
    }
    ctx.restore();
  }
  function drawDust(ctx, e, R, t, dt) {
    if (!e.init) { e.init = true; for (let i = 0; i < e.n; i++) e.parts.push({ x: rnd(e.x, e.x + e.w), y: rnd(e.y, e.y + e.h), s: rnd(0.25, 0.7), ph: rnd(0, 6.28), v: rnd(0.3, 1) }); }
    const sp = sprite(e.warm ? '255,225,160' : '255,250,230');
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    e.parts.forEach((p) => {
      const x = p.x + Math.sin(t * 0.25 * p.v + p.ph) * 3;
      p.y += dt * 0.6 * p.v; if (p.y > e.y + e.h) p.y = e.y;
      const s = R.w * 0.009 * p.s * 3;
      ctx.globalAlpha = 0.5 + 0.35 * Math.sin(t * 1.3 + p.ph);
      ctx.drawImage(sp, R.x + R.w * x / 100 - s / 2, R.y + R.h * p.y / 100 - s / 2, s, s);
    });
    ctx.restore();
  }
  function drawRay(ctx, e, R, t) {
    const x0 = R.x + R.w * e.x / 100, y0 = R.y + R.h * e.y / 100, w = R.w * e.w / 100, h = R.h * e.h / 100;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const a = 0.06 + 0.03 * Math.sin(t * 0.6);
    const g = ctx.createLinearGradient(x0, y0, x0 + w, y0 + h);
    g.addColorStop(0, `rgba(255,240,200,${a * 2})`); g.addColorStop(1, 'rgba(255,240,200,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + w * 0.5, y0); ctx.lineTo(x0 + w, y0 + h); ctx.lineTo(x0 + w * 0.3, y0 + h); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function drawGlow(ctx, e, R, t) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const sp = sprite(e.color);
    e.pts.forEach(([x, y], i) => {
      const per = e.slow ? 2.2 : 1.2;
      const a = 0.35 + 0.35 * Math.sin(t * (Math.PI * 2 / per) + i * 1.3);
      const s = R.w * e.r / 100 * 3;
      ctx.globalAlpha = Math.max(0, a);
      ctx.drawImage(sp, R.x + R.w * x / 100 - s / 2, R.y + R.h * y / 100 - s / 2, s, s);
    });
    ctx.restore();
  }
  function drawLantern(ctx, e, R, t) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const sp = sprite('255,90,50');
    e.pts.forEach(([x, y], i) => {
      const sw = Math.sin(t * 1.4 + i * 0.9) * R.w * 0.004;
      const a = 0.3 + 0.18 * Math.sin(t * 3 + i);
      const s = R.w * e.r / 100 * 2.6;
      ctx.globalAlpha = a;
      ctx.drawImage(sp, R.x + R.w * x / 100 + sw - s / 2, R.y + R.h * y / 100 - s / 2, s, s);
    });
    ctx.restore();
  }
  function drawBalloons(ctx, e, R, t) {
    // 氣球輕微上下飄動：以柔和色光點表示氣球群的律動（不遮蓋原圖）
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const cols = ['255,80,80', '255,220,60', '90,160,255', '120,230,120', '230,120,230'];
    for (let i = 0; i < 5; i++) {
      const x = e.x + (i - 2) * e.w * 0.2 + Math.sin(t * 0.9 + i) * 0.6;
      const y = e.y + Math.sin(t * 1.6 + i * 1.3) * 1.6 + (i % 2) * e.h * 0.3;
      const s = R.w * 0.035;
      ctx.globalAlpha = 0.22;
      ctx.drawImage(sprite(cols[i]), R.x + R.w * x / 100 - s / 2, R.y + R.h * y / 100 - s / 2, s, s);
    }
    ctx.restore();
  }
  function drawShimmer(ctx, e, R, t) {
    // 海面倒影閃爍
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 14; i++) {
      const x = e.x + ((i * 37) % 100) / 100 * e.w;
      const y = e.y + ((i * 53) % 100) / 100 * e.h;
      const a = 0.12 + 0.12 * Math.sin(t * 2.5 + i * 1.7);
      const w = R.w * (0.02 + 0.02 * ((i * 7) % 5) / 5), h = R.h * 0.004;
      ctx.globalAlpha = Math.max(0, a);
      ctx.fillStyle = i % 3 === 0 ? 'rgb(255,120,200)' : i % 3 === 1 ? 'rgb(120,180,255)' : 'rgb(255,230,150)';
      ctx.fillRect(R.x + R.w * x / 100, R.y + R.h * y / 100, w, h);
    }
    ctx.restore();
  }
  function drawMonitors(ctx, e, R, t) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    e.rects.forEach(([x, y, w, h], i) => {
      const scan = ((t * 0.35 + i * 0.17) % 1);
      const X = R.x + R.w * x / 100, Y = R.y + R.h * y / 100, W = R.w * w / 100, H = R.h * h / 100;
      const g = ctx.createLinearGradient(0, Y + H * scan - H * 0.2, 0, Y + H * scan + H * 0.2);
      g.addColorStop(0, 'rgba(120,200,255,0)'); g.addColorStop(0.5, 'rgba(140,210,255,0.28)'); g.addColorStop(1, 'rgba(120,200,255,0)');
      ctx.fillStyle = g; ctx.fillRect(X, Y, W, H);
      const fl = 0.04 + 0.04 * Math.sin(t * 5 + i * 2.1);
      ctx.fillStyle = `rgba(100,180,255,${fl})`; ctx.fillRect(X, Y, W, H);
    });
    ctx.restore();
  }
  function drawWater(ctx, e, R, t) {
    // 水龍頭流水：細長半透明水柱 + 流動高光
    const cx = R.x + R.w * e.x / 100, y0 = R.y + R.h * e.y / 100, w = R.w * e.w / 100, h = R.h * e.h / 100;
    ctx.save();
    ctx.globalAlpha = 0.35;
    const g = ctx.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
    g.addColorStop(0, 'rgba(200,230,255,0.2)'); g.addColorStop(0.5, 'rgba(255,255,255,0.7)'); g.addColorStop(1, 'rgba(200,230,255,0.2)');
    ctx.fillStyle = g; ctx.fillRect(cx - w / 2, y0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      const u = ((t * 1.4 + i / 6) % 1);
      ctx.globalAlpha = 0.6 * (1 - Math.abs(u - 0.5));
      ctx.fillStyle = '#fff';
      ctx.fillRect(cx - w * 0.15, y0 + h * u, w * 0.3, h * 0.08);
    }
    ctx.restore();
  }
  function drawBall(ctx, e, R, t) {
    // 籃球輕微上下彈動的影子／高光：不移動原圖，只加彈跳光影
  }
  function drawGas(ctx, e, R, t, dt) {
    // 氣體喉附近的淡淡氣體波紋（上升）
    const cx = R.x + R.w * e.x / 100;
    ctx.save();
    for (let i = 0; i < 5; i++) {
      const u = ((t * 0.25 + i / 5) % 1);
      const y = R.y + R.h * (e.y + e.h * (1 - u)) / 100;
      const r = R.w * (0.01 + 0.03 * u);
      ctx.globalAlpha = 0.18 * Math.sin(Math.PI * u);
      ctx.strokeStyle = 'rgba(220,240,200,1)'; ctx.lineWidth = Math.max(1, R.w * 0.002);
      ctx.beginPath(); ctx.ellipse(cx + Math.sin(t + i) * R.w * 0.01, y, r, r * 0.45, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }
  function drawCarlights(ctx, e, R, t) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    e.pts.forEach(([x, y], i) => {
      const s = R.w * 0.03;
      ctx.globalAlpha = 0.25 + 0.15 * Math.sin(t * 2 + i);
      ctx.drawImage(sprite('255,240,200'), R.x + R.w * x / 100 - s / 2, R.y + R.h * y / 100 - s / 2, s, s);
    });
    ctx.restore();
  }
  function drawLeaves(ctx, e, R, t, dt) {
    if (!e.init) { e.init = true; for (let i = 0; i < e.n; i++) e.parts.push({ x: rnd(e.x, e.x + e.w), y: rnd(e.y, e.y + e.h), ph: rnd(0, 6.28), v: rnd(2, 5), r: rnd(0, 6.28), s: rnd(0.6, 1.2) }); }
    e.parts.forEach((p) => {
      p.y += dt * p.v; p.x += dt * p.v * 0.6 + Math.sin(t * 2 + p.ph) * dt * 2; p.r += dt * 3;
      if (p.y > 100) { p.y = -3; p.x = rnd(e.x, e.x + e.w); }
      const s = R.w * 0.009 * p.s;
      ctx.save();
      ctx.translate(R.x + R.w * p.x / 100, R.y + R.h * p.y / 100); ctx.rotate(p.r);
      ctx.fillStyle = 'rgba(120,160,60,0.85)';
      ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.45, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });
  }

  function drawFoliage(ctx, e, R, t) {
    if (!e.cv) { if (!e.loading) { e.loading = true; const src = hostSrc(e.host); if (src) loadSrc(src, (img) => { e.cv = maskGreen(regionCanvas(img, e.rect, 700)); }); } return; }
    const X = R.x + R.w * e.rect[0] / 100, Y = R.y + R.h * e.rect[1] / 100, W = R.w * e.rect[2] / 100, H = R.h * e.rect[3] / 100;
    const strips = 28, amp = (e.amp || 0.6) * R.w / 100;
    for (let i = 0; i < strips; i++) {
      const sy = e.cv.height * i / strips, sh = e.cv.height / strips + 1;
      const fy = i / strips; // 0 top
      const sway = Math.sin(t * 1.3 + fy * 2.2) * amp * (0.35 + 0.65 * (1 - fy)) + Math.sin(t * 2.7 + fy * 5) * amp * 0.25;
      ctx.drawImage(e.cv, 0, sy, e.cv.width, sh, X + sway, Y + H * i / strips, W, H / strips + 1);
    }
  }
  function drawSway(ctx, e, R, t) {
    if (!e.cv) { if (!e.loading) { e.loading = true; const src = hostSrc(e.host); if (src) loadSrc(src, (img) => { e.cv = feather(regionCanvas(img, e.rect, 400), 10); }); } return; }
    const X = R.x + R.w * e.rect[0] / 100, Y = R.y + R.h * e.rect[1] / 100, W = R.w * e.rect[2] / 100, H = R.h * e.rect[3] / 100;
    const ang = Math.sin(t * (e.speed || 1.1)) * (e.deg || 3) * Math.PI / 180;
    const px = e.pivot === 'bottom' ? X + W / 2 : X + W / 2, py = e.pivot === 'bottom' ? Y + H : Y;
    ctx.save(); ctx.translate(px, py); ctx.rotate(ang); ctx.translate(-px, -py);
    ctx.drawImage(e.cv, X, Y, W, H);
    ctx.restore();
  }

  function drawCurtain(ctx, e, R, t) {
    if (!e.cv) { if (!e.loading) { e.loading = true; const src = hostSrc(e.host); if (src) loadSrc(src, (img) => { e.cv = feather(regionCanvas(img, e.rect, 500), 6); }); } return; }
    const X = R.x + R.w * e.rect[0] / 100, Y = R.y + R.h * e.rect[1] / 100, W = R.w * e.rect[2] / 100, H = R.h * e.rect[3] / 100;
    const strips = 40, amp = (e.amp || 0.8) * R.w / 100;
    for (let i = 0; i < strips; i++) {
      const sy = e.cv.height * i / strips, sh = e.cv.height / strips + 1;
      const fy = i / strips;
      const sway = Math.sin(t * 1.1 - fy * 3.0) * amp * fy + Math.sin(t * 2.3 - fy * 6) * amp * 0.25 * fy;
      const stretch = 1 + 0.012 * Math.sin(t * 1.1 - fy * 3.0 + 1.5) * fy;
      ctx.drawImage(e.cv, 0, sy, e.cv.width, sh, X + sway - W * (stretch - 1) / 2, Y + H * i / strips, W * stretch, H / strips + 1);
    }
  }
  function drawSunpatch(ctx, e, R, t) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const sp = sprite('255,236,190');
    const n = e.n || 3;
    for (let i = 0; i < n; i++) {
      const u = ((t * 0.03 * (e.speed || 1) + i / n) % 1);
      const x = e.x + e.w * u, y = e.y + e.h * (0.3 + 0.4 * Math.sin(i * 2.1 + t * 0.1));
      const s = R.w * (e.size || 0.22);
      ctx.globalAlpha = (e.a || 0.16) * Math.sin(Math.PI * u);
      ctx.save(); ctx.translate(R.x + R.w * x / 100, R.y + R.h * y / 100); ctx.rotate(-0.5); ctx.scale(1, 0.45);
      ctx.drawImage(sp, -s / 2, -s / 2, s, s); ctx.restore();
    }
    ctx.restore();
  }


  function drawHaze(ctx, e, R, t) {
    // 氣體泄漏：淡淡的半透明氣體從喉管附近飄出、擴散
    ctx.save();
    const sp = sprite('225,240,200');
    for (let i = 0; i < 7; i++) {
      const u = ((t * 0.12 + i / 7) % 1);
      const x = e.x + e.w * (0.5 + 0.35 * Math.sin(i * 1.9 + u * 4));
      const y = e.y + e.h * (0.05 + 0.9 * u);
      const s = R.w * (0.06 + 0.22 * u);
      ctx.globalAlpha = 0.22 * Math.sin(Math.PI * u);
      ctx.drawImage(sp, R.x + R.w * x / 100 - s / 2, R.y + R.h * y / 100 - s / 2, s, s);
    }
    ctx.restore();
  }

  // 相片中的人物：以腳底為支點輕微呼吸／搖擺（每人不同節奏），令相中人「活」起來
  function drawBreathe(ctx, e, R, t) {
    if (!e.cvs) { if (!e.loading) { e.loading = true; const src = hostSrc(e.host); if (src) loadSrc(src, (img) => { e.cvs = e.rects.map((r) => feather(regionCanvas(img, r, 360), 7)); }); } return; }
    e.rects.forEach((r, i) => {
      const cv = e.cvs[i]; const ph = i * 1.7 + (e.ph || 0);
      const X = R.x + R.w * r[0] / 100, Y = R.y + R.h * r[1] / 100, W = R.w * r[2] / 100, H = R.h * r[3] / 100;
      const sp = (e.speed || 1.6) * (0.8 + 0.4 * ((i * 37) % 10) / 10);
      const sy = 1 + (e.amp || 0.012) * Math.sin(t * sp + ph);
      const sk = (e.sway || 0.012) * Math.sin(t * sp * 0.55 + ph * 1.3);
      const bob = (e.bob || 0) * Math.abs(Math.sin(t * sp * 1.5 + ph)) * H;
      ctx.save(); ctx.translate(X + W / 2, Y + H - bob); ctx.transform(1, 0, -sk, sy, 0, 0);
      ctx.drawImage(cv, -W / 2, -H, W, H);
      ctx.restore();
    });
  }
  const DRAW = { steam: drawSteam, fire: drawFire, sparks: drawSparks, smoke: drawSmoke, fw: drawFw, esc: drawEsc, dust: drawDust, ray: drawRay, glow: drawGlow, lantern: drawLantern, balloons: drawBalloons, shimmer: drawShimmer, monitors: drawMonitors, water: drawWater, ball: drawBall, gas: drawGas, haze: drawHaze, carlights: drawCarlights, leaves: drawLeaves, foliage: drawFoliage, curtain: drawCurtain, sway: drawSway, sun: drawSunpatch, breathe: drawBreathe };

  let last = performance.now();
  let syncT = 0;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (now - syncT > 250) { syncT = now; sync(); }
    if (document.hidden) return;
    layers.forEach((L) => {
      if (!L.cv.isConnected) return;
      sizeCanvas(L);
      const ctx = L.ctx;
      ctx.setTransform(L.dpr, 0, 0, L.dpr, 0, 0);
      ctx.clearRect(0, 0, L.cv.width, L.cv.height);
      const R = imageRect(L);
      const t = (now - L.t0) / 1000;
      L.effects.forEach((e) => { const f = DRAW[e.t]; if (f) f(ctx, e, R, t, dt); });
    });
  }
  requestAnimationFrame(frame);
  window.Ambience = { scenes: SCENES, layers: () => layers.map((L) => L.key) };
})();
