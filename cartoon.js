/* 卡通動畫層：場景中的行人、汽車、玩家角色（會呼吸、跳、揮手、慶祝）、閃星等。
   全部以 requestAnimationFrame + transform 計算，畫面重畫也不會中斷；純視覺，不影響遊戲內容和規則。 */
(function () {
  'use strict';
  const stage = document.getElementById('stage');
  if (!stage) return;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FAST = new URLSearchParams(location.search).has('fast');
  const IMGD = 'assets/img/';
  // 行人／車輛：y = 腳底位置（相片高度 %），h = 身高（相片高度 %），v = 速度（相片闊度 %／秒），dir 1 = 向右
  // 圖片本身面向左；向右行時會左右反轉
  const WALK = {
    kitchen: [{ src: 'w_woman', y: 112, h: 82, v: 5, dir: 1, gap: 8 }],
    court: [{ src: 'p_jog', y: 66, h: 24, v: 9, dir: -1, run: true, gap: 3 }, { src: 'boys_chase', y: 80, h: 25, v: 11, dir: 1, run: true, gap: 7, flip: true }],
    clinic: [{ src: 'w_woman', y: 104, h: 74, v: 5.5, dir: -1, gap: 6 }],
    home: [{ src: 'w_mum_girl', y: 101, h: 62, v: 4.5, dir: 1, gap: 6 }],
    building: [{ src: 'w_man', y: 99, h: 62, v: 7, dir: 1, gap: 4 }, { src: 'w_woman', y: 74, h: 26, v: 4, dir: -1, gap: 3 }],
    gas: [{ src: 'w_woman', y: 112, h: 82, v: 5, dir: -1, gap: 8 }],
    shock: [{ src: 'w_elder', y: 100, h: 60, v: 3.5, dir: 1, gap: 7 }],
    mall: [{ src: 'w_mum_girl', y: 90, h: 44, v: 5, dir: 1, gap: 2 }, { src: 'w_man', y: 76, h: 30, v: 6, dir: -1, gap: 1 }, { src: 'w_courier', y: 99, h: 52, v: 6.5, dir: -1, gap: 8 }],
    board: [{ src: 'w_woman', y: 99, h: 56, v: 5.5, dir: -1, gap: 3, x0: 38 }, { src: 'w_elder', y: 88, h: 38, v: 3, dir: 1, gap: 6, x0: 38 }],
    crowd: [{ src: 'w_mum_girl', y: 104, h: 48, v: 4, dir: 1, gap: 5, dark: 0.45 }],
    phone: [{ src: 'w_man', y: 103, h: 62, v: 5, dir: -1, gap: 6, dark: 0.6 }],
    hall: [{ src: 'w_man', y: 96, h: 46, v: 5, dir: 1, gap: 3 }],
    queue: [{ src: 'w_woman', y: 104, h: 50, v: 4, dir: -1, gap: 4, dark: 0.6 }],
  };
  const USE_CUTOUT_WALKERS = false; // 用戶要求：不要用相片剪影滑動扮行路
  let life = null, walkers = [], walkKey = '', buddy = null, buddyCv = null, bubble = null;
  const B = { mode: 'idle', t0: 0, hide: false };

  function ensureLife() {
    if (!life) {
      life = document.createElement('div'); life.className = 'life'; life.setAttribute('aria-hidden', 'true');
      buddy = document.createElement('div'); buddy.className = 'buddy';
      buddyCv = document.createElement('canvas'); buddyCv.className = 'wdChar';
      bubble = document.createElement('div'); bubble.className = 'bbl';
      buddy.appendChild(buddyCv); buddy.appendChild(bubble);
      life.appendChild(buddy);
      if (window.Wardrobe) Wardrobe.mountChar(buddyCv, { keep: true });
    }
    if (life.parentNode !== stage || life.previousElementSibling !== stage.querySelector('.layer.b')) {
      const lb = stage.querySelector('.layer.b');
      if (lb) lb.after(life); else stage.prepend(life);
    }
  }
  function sceneKey() {
    const m = (stage.style.backgroundImage || '').match(/bg\/(\w+)\.webp/);
    return m ? m[1] : '';
  }
  function rebuildWalkers(key) {
    walkers.forEach((w) => w.el.remove()); walkers = [];
    (USE_CUTOUT_WALKERS ? (WALK[key] || []) : []).forEach((c, i) => {
      const el = document.createElement('div'); el.className = 'walker2';
      el.innerHTML = `<i class="wshadow"></i><img src="${IMGD + c.src}.webp" alt="" draggable="false">`;
      if (c.dark) el.style.filter = `brightness(${c.dark})`;
      life.insertBefore(el, buddy);
      walkers.push({ c, el, img: el.querySelector('img'), ph: Math.random() * 6, off: (i * 0.37 + Math.random() * 0.2) });
    });
  }
  // 相片在舞台內的顯示矩形（cover 置中，16:9）
  function rect() {
    const w = stage.clientWidth, h = stage.clientHeight;
    const s = Math.max(w / 16, h / 9);
    return { x: (w - 16 * s) / 2, y: (h - 9 * s) / 2, w: 16 * s, h: 9 * s, sw: w, sh: h };
  }

  // ---------- 角色反應 ----------
  const SAY = { cheer: ['做得好！', '太棒了！', '我做到了！', '好厲害！'], oops: ['記住啦！', '下次會更好！', '小心一點！'], wave: ['出發！', '一起加油！', '我準備好了！'], dance: ['過關啦！', '耶！', '好開心！'] };
  let sayN = 0;
  function react(mode) {
    if (reduce) return;
    B.mode = mode; B.t0 = performance.now();
    const list = SAY[mode];
    if (list && bubble) { bubble.textContent = list[sayN++ % list.length]; bubble.classList.remove('show'); void bubble.offsetWidth; bubble.classList.add('show'); }
    if (mode === 'cheer' || mode === 'dance') sparkle(mode === 'dance' ? 14 : 8);
    const m = document.getElementById('mascot');
    if (m) { m.classList.remove('hop', 'sad', 'wave'); void m.offsetWidth; m.classList.add(mode === 'oops' ? 'sad' : 'hop'); }
  }
  function sparkle(n) {
    if (!life || FAST) return;
    const r = buddy.getBoundingClientRect(), s = stage.getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      const e = document.createElement('i'); e.className = 'spark';
      e.style.left = (r.left - s.left + r.width * (0.2 + Math.random() * 0.6)) + 'px';
      e.style.top = (r.top - s.top + r.height * (0.05 + Math.random() * 0.4)) + 'px';
      e.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px'); e.style.setProperty('--dy', (-60 - Math.random() * 90) + 'px');
      e.style.setProperty('--c', ['#ffd23f', '#ff7aa2', '#5bd1ff', '#7dff9b', '#fff'][i % 5]);
      e.style.animationDelay = (Math.random() * 0.25) + 's';
      life.appendChild(e); setTimeout(() => e.remove(), 1400);
    }
  }
  function buddyTransform(now) {
    const t = now / 1000, u = (now - B.t0) / 1000;
    let x = 0, y = 0, r = 0, sx = 1, sy = 1;
    // 待機：呼吸、輕微左右擺動、偶爾跳一下
    sy = 1 + 0.022 * Math.sin(t * 3.1); sx = 1 - 0.01 * Math.sin(t * 3.1); r = 2.6 * Math.sin(t * 1.3);
    // 待機小動作：每 6 秒輪流「跳兩下」、「左右張望」、「原地轉身」
    const cyc = t % 6, act = Math.floor(t / 6) % 3;
    if (cyc < 0.9) {
      const k = cyc / 0.9;
      if (act === 0) { const kk = (k * 2) % 1; y = -Math.sin(Math.PI * kk) * 9; sy = kk < 0.15 ? 0.94 : 1.03; }
      else if (act === 1) r = 9 * Math.sin(k * Math.PI * 2);
      else { sx = Math.cos(2 * Math.PI * k); y = -Math.sin(Math.PI * k) * 6; }
    }
    if (B.mode === 'cheer' && u < 1.5) {
      const k = (u % 0.6) / 0.6, n = Math.floor(u / 0.6);
      y = -Math.sin(Math.PI * k) * 26; sy = k < 0.12 || k > 0.9 ? 0.9 : 1.05; sx = 2 - sy;
      if (n === 1) sx *= Math.cos(2 * Math.PI * k); // 第二跳：原地轉一個圈（卡通式翻身）
      r = n === 1 ? 0 : -6 * Math.sin(Math.PI * k);
    } else if (B.mode === 'oops' && u < 1.2) {
      const d = 1 - u / 1.2; r = 9 * Math.sin(u * 22) * d; x = 6 * Math.sin(u * 30) * d; sy = 0.97;
    } else if (B.mode === 'wave' && u < 2.2) {
      r = 10 * Math.sin(u * 7); y = -Math.abs(Math.sin(u * 7)) * 10;
    } else if (B.mode === 'dance') {
      const k = (u % 0.5) / 0.5; y = -Math.sin(Math.PI * k) * 18; r = (Math.floor(u / 0.5) % 2 ? 1 : -1) * 12 * Math.sin(Math.PI * k); sx = 1 + 0.05 * Math.sin(u * 12.5);
    } else if (B.mode !== 'idle') B.mode = 'idle';
    return `translate(${x.toFixed(1)}%,${y.toFixed(1)}%) rotate(${r.toFixed(1)}deg) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
  }

  // 「找一找」相片：角色只站在不會遮住任何熱點的角落
  let sideCache = { sig: '', side: 'l' };
  function spotSide(h) {
    const hots = [...stage.querySelectorAll('.scenebox .hot')];
    const sig = hots.map((b) => b.style.left + b.style.top).join('|') + '|' + Math.round(h) + '|' + stage.clientWidth;
    if (sig === sideCache.sig) return sideCache.side;
    const sr = stage.getBoundingClientRect(); const w = h * 720 / 1370;
    const boxes = hots.map((b) => b.getBoundingClientRect());
    const cand = { l: { x0: sr.left + sr.width * 0.012, x1: sr.left + sr.width * 0.012 + w * 0.8 }, r: { x0: sr.right - sr.width * 0.012 - w * 0.8, x1: sr.right - sr.width * 0.012 } };
    const y0 = sr.bottom - h * 0.95;
    const hit = (c) => boxes.some((r) => r.left < c.x1 && r.right > c.x0 && r.bottom > y0 && r.top < sr.bottom);
    const side = !hit(cand.l) ? 'l' : !hit(cand.r) ? 'r' : null;
    sideCache = { sig, side };
    return side;
  }
  function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden || reduce) return;
    ensureLife();
    const key = document.body.classList.contains('gl-on') ? '3d' : sceneKey();
    if (key !== walkKey) { walkKey = key; rebuildWalkers(key); }
    const R = rect(), t = now / 1000;
    const spot = stage.classList.contains('spotmode');
    life.classList.toggle('dimmed', stage.classList.contains('dim'));
    walkers.forEach((w) => {
      const c = w.c, x0 = c.x0 || -18, span = 136 - x0;
      const cycle = span / c.v + (c.gap || 0);
      const p = ((t / cycle + w.off) % 1) * cycle;
      const vis = p < span / c.v;
      w.el.style.display = vis && !spot ? '' : 'none';
      if (!vis || spot) return;
      const xp = c.dir > 0 ? x0 + p * c.v : 118 - p * c.v;
      const step = t * (c.run ? 9 : 5.2) + w.ph;
      const bob = Math.abs(Math.sin(step)) * (c.run ? 3.2 : 1.6) * (c.still ? 0.6 : 1);
      const hpx = R.h * c.h / 100;
      const X = R.x + R.w * xp / 100, Y = R.y + R.h * c.y / 100;
      const flip = (c.dir > 0) !== !!c.flip ? -1 : 1;
      w.el.style.height = hpx + 'px';
      w.el.style.transform = `translate(${X.toFixed(1)}px,${(Y - hpx).toFixed(1)}px)`;
      w.img.style.transform = `translate(-50%,${(-bob * hpx / 100).toFixed(1)}px) scaleX(${flip}) rotate(${(Math.sin(step) * (c.run ? 3 : 1.4)).toFixed(2)}deg)`;
    });
    // 玩家角色
    let showBuddy = !B.hide && !!window.Wardrobe;
    if (showBuddy) {
      const h = Math.min(R.sh * (spot ? 0.36 : 0.42), R.sw * 0.22 * 1.9);
      let side = 'l';
      if (spot) {
        side = spotSide(h);
        if (!side) showBuddy = false;
        if (buddy.parentNode !== stage || buddy.nextElementSibling) stage.appendChild(buddy);
      } else if (buddy.parentNode !== life) life.appendChild(buddy);
      buddy.classList.toggle('onR', side === 'r');
      buddy.style.height = h + 'px';
      buddyCv.style.transform = buddyTransform(now);
    }
    buddy.style.display = showBuddy ? '' : 'none';
  }
  if (!reduce) requestAnimationFrame(frame);
  // 換造型後重畫角色
  document.addEventListener('wardrobe-change', () => { if (buddyCv && window.Wardrobe) Wardrobe.mountChar(buddyCv, { keep: true }); });

  // ---------- 覆蓋畫面上的角色（介紹、答題回饋、過關） ----------
  function charCanvas(cls) {
    if (!window.Wardrobe) return '';
    const id = 'cc' + Math.random().toString(36).slice(2, 8);
    setTimeout(() => { const cv = document.getElementById(id); if (cv) Wardrobe.mountChar(cv); }, 0);
    return `<canvas id="${id}" class="wdChar ${cls || ''}"></canvas>`;
  }
  // 逐字彈出的標題
  function popTitle(text, delay) {
    return [...String(text)].map((ch, i) => `<span class="lt" style="--i:${(delay || 0) + i * 0.05}s">${ch === ' ' ? '&nbsp;' : ch.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))}</span>`).join('');
  }
  function confetti(host, n) {
    if (FAST || reduce || !host) return;
    const cols = ['#ffd23f', '#3bceac', '#ee4266', '#5b8def', '#ff9f1c', '#b26cff'];
    let h = '';
    for (let i = 0; i < n; i++) h += `<i style="left:${(Math.random() * 100).toFixed(1)}%;--c:${cols[i % cols.length]};--d:${(Math.random() * 1.6).toFixed(2)}s;--t:${(2.2 + Math.random() * 1.8).toFixed(2)}s;--r:${(Math.random() * 720 - 360).toFixed(0)}deg;--w:${(Math.random() * 60 - 30).toFixed(0)}px"></i>`;
    const c = document.createElement('div'); c.className = 'confetti'; c.innerHTML = h; host.appendChild(c);
  }
  window.Cartoon = { react, charCanvas, popTitle, confetti, hideBuddy: (v) => { B.hide = !!v; }, walkers: () => walkers.map((w) => w.c.src), mode: () => B.mode };
})();
