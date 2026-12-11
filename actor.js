/* 真人動作角色：每個任務都有一個有關節的人物，手、腳、身體逐格計算擺動（不是相片移動）。
   純視覺層，不影響題目、答案、計分。 */
(function () {
  'use strict';
  const stage = document.getElementById('stage');
  if (!stage) return;
  const FAST = new URLSearchParams(location.search).has('fast');
  const D = Math.PI / 180;
  // 每個任務的動作（關.題）
  const MAP = {
    '0.0': 'point', '0.1': 'wash', '0.2': 'wash', '0.3': 'wash', '0.4': 'wash', '0.5': 'bandage', '0.6': 'bandage', '0.7': 'phone',
    '1.0': 'point', '1.1': 'nose', '1.2': 'nose', '1.3': 'nose', '1.4': 'nose', '1.5': 'nose',
    '2.0': 'gloves', '2.1': 'bandage', '2.2': 'ice', '2.3': 'bandage', '2.4': 'ice', '2.5': 'ice',
    '3.0': 'point', '3.1': 'point', '3.2': 'point', '3.3': 'walk', '3.4': 'run', '3.5': 'run', '3.6': 'pour', '3.7': 'pour', '3.8': 'scissors', '3.9': 'scissors',
    '4.0': 'listen', '4.1': 'warm', '4.2': 'warm', '4.3': 'raise', '4.4': 'listen', '4.5': 'stretch', '4.6': 'stretch', '4.7': 'run',
    '5.0': 'curb', '5.1': 'cross', '5.2': 'rail', '5.3': 'rail', '5.4': 'cross', '5.5': 'cross', '5.6': 'cross', '5.7': 'cross', '5.8': 'seatbelt',
    '6.0': 'point', '6.1': 'point', '6.2': 'point', '6.3': 'towel', '6.4': 'crawl', '6.5': 'crawl', '6.6': 'crawl', '6.7': 'crawl',
    '7.0': 'window', '7.1': 'window', '7.2': 'window', '7.3': 'cover', '7.4': 'point',
    '8.0': 'gloves', '8.1': 'stick', '8.2': 'stick', '8.3': 'phone', '8.4': 'stick',
    '9.0': 'point', '9.1': 'carry', '9.2': 'carry', '9.3': 'carry', '9.4': 'carry',
    '10.0': 'rail', '10.1': 'rail',
    '11.0': 'walk', '11.1': 'walk', '11.2': 'point', '11.3': 'walk', '11.4': 'point', '11.5': 'wave', '11.6': 'walk', '11.7': 'phone', '11.8': 'walk',
    '12.0': 'phone', '12.1': 'call', '12.2': 'sort', '12.3': 'think', '12.4': 'hide', '12.5': 'sos', '12.6': 'shout', '12.7': 'thank',
  };
  const BIG = { wash: 1, nose: 1, warm: 1, crawl: 1 };
  const WALKERS = { walk: 1, cross: 1, run: 1, curb: 1 };
  const CX = { pos: 0.2, from: 0.2, to: 0.2, t0: -99, dir: 1, key: '' };
  let cv = null, ctx = null, act = 'idle', key = '', t0 = performance.now(), react = null, hold = false, raf = 0;

  function ensure() {
    if (!cv) {
      cv = document.createElement('canvas'); cv.className = 'actor'; cv.setAttribute('aria-hidden', 'true');
      ctx = cv.getContext('2d');
    }
    if (cv.parentNode !== stage) stage.appendChild(cv);
  }
  function set(tkey, k) {
    ensure();
    const a = (k && k.t === 'hold') ? ({ water: 'wash', nose: 'nose', warm: 'warm', crawl: 'crawl' }[k.kind]) : (MAP[tkey] || 'listen');
    if (tkey !== key) { key = tkey; t0 = performance.now(); CX.pos = CX.from = CX.to = 0.2; CX.t0 = -99; CX.dir = 1; }
    act = a;
    document.body.classList.toggle('actor-big', !!BIG[a] && k && k.t === 'hold');
    // 角色站在畫面左邊；題目卡、排序格、相片移到右邊，避免遮住
    document.body.classList.toggle('actor-side', !(BIG[a] && k && k.t === 'hold') && !WALKERS[a]);
    document.body.classList.toggle('actor-walk', !!WALKERS[a] && !(BIG[a] && k && k.t === 'hold'));
    document.body.classList.add('actor-on');
    if (!raf) raf = requestAnimationFrame(loop);
  }
  function hide() { document.body.classList.remove('actor-on', 'actor-big', 'actor-side', 'actor-walk'); if (cv) cv.remove(); const c3 = window.Actor3D && !window.Actor3D.failed && window.Actor3D.canvas(); if (c3 && c3.parentNode) c3.remove(); }
  // 角色在畫面中的大小及位置：避開進度條、答案卡
  function layout(big, w, h) {
    const side = document.body.classList.contains('actor-side');
    const o = { frac: big ? 0.68 : (side ? 0.6 : (act === 'curb' ? 0.66 : 0.52)) };
    if (big) {
      // 大動作畫面：角色站在進度條下面，不重疊
      const sr = stage.getBoundingClientRect(); const bar = stage.querySelector('.meter');
      if (bar) { const r = bar.getBoundingClientRect(); if (r.height) o.frac = Math.max(0.35, Math.min(0.72, (sr.bottom - r.bottom - h * 0.07) / h)); }
    }
    return o;
  }
  // ---------- 骨架 ----------
  // 世界角度：0 = 向下，正數 = 向前（面向方向）
  const L = { torso: 0.30, neck: 0.04, head: 0.078, ua: 0.15, fa: 0.14, th: 0.21, sh: 0.21 };
  function pt(o, a, l) { return [o[0] + Math.sin(a * D) * l, o[1] + Math.cos(a * D) * l]; }
  function solve(P) {
    const hip = [0, 0];
    const neck = [Math.sin(P.lean * D) * L.torso, -Math.cos(P.lean * D) * L.torso];
    const sh = [neck[0] * 0.93, neck[1] * 0.93];
    const head = [neck[0] + Math.sin((P.lean + P.head) * D) * (L.neck + L.head), neck[1] - Math.cos((P.lean + P.head) * D) * (L.neck + L.head)];
    const J = { hip, neck, sh, head };
    ['n', 'f'].forEach((s) => {
      const e = pt(sh, P[s + 'ua'], L.ua), h = pt(e, P[s + 'fa'], L.fa);
      const k = pt(hip, P[s + 'th'], L.th), f = pt(k, P[s + 'sh'], L.sh);
      J[s + 'e'] = e; J[s + 'h'] = h; J[s + 'k'] = k; J[s + 'f'] = f;
    });
    return J;
  }
  const base = () => ({ lean: 0, head: 0, nua: 6, nfa: 10, fua: -6, ffa: 2, nth: 2, nsh: 0, fth: -2, fsh: -2, x: 0, ground: 'feet' });
  function walkCycle(P, ph, amp, run) {
    const s = Math.sin(ph), c = Math.cos(ph);
    P.nth = s * amp; P.fth = -s * amp;
    P.nsh = P.nth - Math.max(0, -c) * (run ? 80 : 45) - 4; P.fsh = P.fth - Math.max(0, c) * (run ? 80 : 45) - 4;
    P.nua = -s * amp * 0.9; P.fua = s * amp * 0.9; P.nfa = P.nua + (run ? 80 : 18); P.ffa = P.fua + (run ? 80 : 18);
    P.bob = Math.abs(Math.cos(ph)) * (run ? 0.03 : 0.012);
    P.lean = run ? 12 : 3; P.walk = run ? 2 : 1;
  }
  function pose(a, t) {
    const P = base(); const br = Math.sin(t * 2.2);
    P.nua += br * 2; P.fua -= br * 2;
    P.props = [];
    switch (a) {
      case 'walk': case 'cross': {
        const span = 0.84, sp = 0.055, cyc = span / sp;
        const u = (t % (cyc * 2)) / cyc; const fw = u < 1;
        P.xs = fw ? 0.08 + u * span : 0.92 - (u - 1) * span; P.dir = fw ? 1 : -1;
        walkCycle(P, t * 5.2, 26, false);
        if (a === 'cross') { P.head = Math.sin(t * 0.9) > 0.6 ? 18 : 0; P.turn = Math.sin(t * 0.9) > 0.6 ? 55 * Math.sign(Math.sin(t * 0.45)) : 0; }
        break;
      }
      case 'curb': {   // 等綠燈：企喺路邊左右望；綠燈過馬路時橫過畫面行過去
        const el = (performance.now() - CX.t0) / 1000, DUR = 2.6;
        if (el >= 0 && el < DUR) {
          const u = el / DUR, e = u * u * (3 - 2 * u);
          P.xs = CX.from + (CX.to - CX.from) * e; P.dir = CX.dir; CX.pos = P.xs;
          walkCycle(P, t * 6, 26, false); P.lean = 4;
        } else {
          P.xs = CX.pos = CX.to; P.dir = CX.dir;
          const lk = Math.sin(t * 0.8); P.head = Math.abs(lk) > 0.55 ? 14 : 0; P.turn = Math.abs(lk) > 0.55 ? 55 * Math.sign(lk) : 0;
        }
        break;
      }
      case 'run': {
        const span = 0.84, sp = 0.16, cyc = span / sp; const u = (t % (cyc * 2)) / cyc; const fw = u < 1;
        P.xs = fw ? 0.08 + u * span : 0.92 - (u - 1) * span; P.dir = fw ? 1 : -1;
        walkCycle(P, t * 10, 40, true); break;
      }
      case 'wash': {
        P.lean = 14; P.head = 18;
        const r = Math.sin(t * (hold ? 7 : 4));
        P.nua = 62 + r * 6; P.nfa = 88 + r * 4;           // 受傷的手伸到水龍頭下
        P.fua = 48 + r * -8; P.ffa = 112 + r * 14;       // 另一隻手輕輕捧水沖洗
        P.props.push('sink'); P.flow = true; break;
      }
      case 'nose': {
        P.lean = 16; P.head = 22; const p = Math.sin(t * 3) * 3;
        P.nua = 40 + p; P.nfa = 158 + p;                  // 捏住鼻子
        P.fua = 10; P.ffa = 40;
        P.props.push('chair'); P.sit = true; break;
      }
      case 'warm': {
        const w = t * (hold ? 9 : 5);
        P.nua = (w / D) % 360; P.nfa = P.nua + 8; P.fua = ((w + Math.PI) / D) % 360; P.ffa = P.fua + 8;
        const sq = (Math.sin(w * 0.5) + 1) / 2; P.nth = 10 + sq * 40; P.nsh = P.nth - sq * 80; P.fth = 6 + sq * 40; P.fsh = P.fth - sq * 80; P.lean = sq * 18;
        break;
      }
      case 'crawl': {
        const c = t * 3.4, s = Math.sin(c);
        P.lean = 98; P.head = -46;                       // 背部接近水平，頭抬起望前
        P.nua = 46 + s * 12; P.nfa = 74 + s * 4;         // 前臂貼地、左右交替向前爬
        P.fua = 46 - s * 12; P.ffa = 74 - s * 4;
        P.nth = 68 - s * 6; P.nsh = -86; P.fth = 68 + s * 6; P.fsh = -86;   // 大腿向前折、小腿貼地向後拖
        P.ground = 'all'; P.xs = 0.24 + ((t * 0.03) % 0.6); P.dir = 1; P.props.push('facetowel', 'smoke'); break;
      }
      case 'point': {
        const cyc = t % 8; const fw = Math.floor(t / 8) % 2 === 0;
        if (cyc < 3) { walkCycle(P, t * 5.2, 24, false); P.xs = fw ? 0.1 + cyc * 0.04 : 0.22 - cyc * 0.04; P.dir = fw ? 1 : -1; }
        else { P.xs = fw ? 0.22 : 0.1; P.dir = 1; const sw = Math.sin(t * 1.6) * 12; P.nua = 95 + sw; P.nfa = 95 + sw; P.head = -6 + sw * 0.4; P.fua = 20; P.ffa = 120; P.props.push('glass'); }
        break;
      }
      case 'bandage': {
        P.lean = 8; P.head = 20; const w = t * 5;
        P.fua = 40; P.ffa = 80;                         // 前臂伸出
        P.nua = 35 + Math.sin(w) * 12; P.nfa = 85 + Math.cos(w) * 30; P.props.push('band'); break;
      }
      case 'ice': {
        P.sit = true; P.props.push('chair'); P.lean = 28; P.head = 20;
        P.fth = 75; P.fsh = 75;                          // 受傷的腳伸直
        const p = Math.sin(t * 2.5) * 4; P.nua = 30 + p; P.nfa = 20 + p; P.fua = 26; P.ffa = 40; P.props.push('icepack'); break;
      }
      case 'gloves': {
        const w = Math.sin(t * 3); P.head = 16;
        P.fua = 40; P.ffa = 70; P.nua = 30 + w * 8; P.nfa = 60 + w * 18; P.props.push('glove'); break;
      }
      case 'call': {   // 模擬報警：一手拿電話貼耳、另一手伸指數步驟，邊講邊點頭
        const g = Math.sin(t * 2.4); P.head = 4 + g * 6; P.nua = 18; P.nfa = 170;
        P.fua = 60 + g * 8; P.ffa = 95 + Math.abs(g) * 40; P.props.push('phone'); break;
      }
      case 'phone': {
        const tk = Math.sin(t * 6) > 0; P.head = tk ? 4 : -2;
        P.nua = 18; P.nfa = 170; P.fua = 30 + Math.sin(t * 2) * 25; P.ffa = 70 + Math.sin(t * 2) * 30; P.props.push('phone');
        P.nsh = Math.sin(t * 2) > 0.7 ? -12 : 0; break;
      }
      case 'pour': {
        P.lean = 10; P.head = 26; const p = Math.sin(t * 1.2);
        P.nua = 70; P.nfa = 80 + p * 12; P.fua = 60; P.ffa = 70; P.props.push('kettle', 'cup'); P.tilt = p; break;
      }
      case 'scissors': {
        const p = (Math.sin(t * 1.5) + 1) / 2; P.nua = 20 + p * 60; P.nfa = 40 + p * 50; P.head = 4; P.props.push('scissors'); break;
      }
      case 'raise': {
        const w = Math.sin(t * 6) * 10; P.nua = 170 + w; P.nfa = 175 + w; P.fua = 20; P.ffa = 60; P.fth = 0; P.lean = 6; P.head = -6;
        P.fua = 22; P.ffa = 150;  // 手按肚子（感到不適）
        break;
      }
      case 'listen': {
        P.head = Math.sin(t * 2) * 6 - 4; P.nua = -8; P.nfa = -4; P.fua = 8; P.ffa = 4; break;
      }
      case 'stretch': {
        const p = (Math.sin(t * 1.4) + 1) / 2; P.lean = p * 70; P.head = p * 20; P.nua = P.lean + 0; P.nfa = P.lean + 4; P.fua = P.lean - 6; P.ffa = P.lean;
        P.nth = 0; P.nsh = 0; P.fth = 0; P.fsh = 0; break;
      }
      case 'rail': {
        P.nua = 45; P.nfa = 70; P.fua = 4; P.ffa = 8; P.head = -4 + Math.sin(t) * 5; P.bob = Math.sin(t * 1.5) * 0.004; P.props.push('rail'); break;
      }
      case 'seatbelt': {
        P.sit = true; P.props.push('seat'); const p = (Math.sin(t * 1.3) + 1) / 2;
        P.nua = 140 - p * 110; P.nfa = 110 - p * 60; P.fua = 30; P.ffa = 70; P.head = 10; P.belt = p; break;
      }
      case 'towel': {
        P.lean = 60; P.head = -10; const p = Math.sin(t * 3); P.nua = 70 + p * 8; P.nfa = 60 + p * 8; P.fua = 55; P.ffa = 50; P.nth = 70; P.nsh = -60; P.fth = 50; P.fsh = -70; P.props.push('door', 'wtowel'); break;
      }
      case 'window': {
        const p = (Math.sin(t * 1.2) + 1) / 2; P.lean = 6; P.nua = 150 - p * 40; P.nfa = 160 - p * 50; P.fua = 140 - p * 30; P.ffa = 150 - p * 40; P.head = -10; P.props.push('window'); P.win = p; break;
      }
      case 'cover': {
        P.nua = 30; P.nfa = 165; P.fua = 60 + Math.sin(t * 2) * 20; P.ffa = 60 + Math.sin(t * 2) * 20; P.head = Math.sin(t * 1.2) * 10; P.props.push('nosw'); break;
      }
      case 'stick': {
        const p = (Math.sin(t * 1.6) + 1) / 2; P.lean = 10 + p * 8; P.nua = 60 + p * 25; P.nfa = 70 + p * 25; P.fua = 50 + p * 25; P.ffa = 66 + p * 25; P.nth = 20; P.nsh = 10; P.fth = -14; P.fsh = -20; P.props.push('stick', 'boots'); break;
      }
      case 'carry': {
        const p = (1 - Math.cos(t * 1.3)) / 2;          // 0 蹲下 → 1 站起
        const sq = 1 - p; P.nth = 20 + sq * 70; P.nsh = P.nth - sq * 120; P.fth = 14 + sq * 70; P.fsh = P.fth - sq * 120;
        P.lean = 8 + sq * 10; P.head = 4; P.nua = 10 + sq * 30; P.nfa = 40 + sq * 40; P.fua = P.nua - 4; P.ffa = P.nfa; P.props.push('box'); break;
      }
      case 'sort': {   // 把卡片分類：一手拿卡、另一手指向分類位置，身體左右扭動
        const w = Math.sin(t * 2.2); P.lean = 18; P.head = 26; P.turn = w * 25;
        P.nua = 70 + w * 30; P.nfa = 100 + w * 20; P.fua = 30; P.ffa = 75 - w * 20; P.props.push('card'); break;
      }
      case 'think': {  // 托住下巴、歪頭、另一手食指向上（有主意）＋問號
        const w = Math.sin(t * 1.3); P.head = 12 + w * 6; P.turn = w * 20; P.lean = 4;
        P.nua = 30; P.nfa = 170; P.fua = 20; P.ffa = 100; P.props.push('qmark'); break;
      }
      case 'hide': {   // 閃、避、求：蹲低、縮埋身、雙手護頭
        const p = (1 - Math.cos(t * 1.1)) / 2, sq = 1 - p * 0.35;
        P.nth = 20 + sq * 66; P.nsh = P.nth - sq * 115; P.fth = 14 + sq * 66; P.fsh = P.fth - sq * 115;
        P.lean = 20 + sq * 34; P.head = 30; P.nua = 100; P.nfa = 214; P.fua = 96; P.ffa = 210; P.ground = 'feet'; break;
      }
      case 'sos': {    // 手機一鍵求助：雙手拿手機舉到面前，拇指按，紅色求救圈擴散
        const tap = Math.sin(t * 5) > 0.3 ? 1 : 0; P.head = 14; P.lean = 6;
        P.nua = 52; P.nfa = 118 + tap * 4; P.fua = 58; P.ffa = 124 - tap * 10; P.props.push('phone', 'ring'); break;
      }
      case 'shout': {  // 一手圍嘴大聲叫、一手高舉揮動叫大人
        const w = Math.sin(t * 6) * 18, b = Math.max(0, Math.sin(t * 2.4));
        P.nua = 165; P.nfa = 180 + w; P.fua = 36; P.ffa = 172; P.head = -14 - b * 6; P.lean = -6 + b * 4; P.props.push('exmark'); break;
      }
      case 'thank': {  // 雙手合十放胸前、鞠躬道謝＋心
        const b = Math.max(0, Math.sin(t * 1.5)); P.lean = 14 + b * 26; P.head = 12 + b * 12;
        P.nua = 28; P.nfa = 112; P.fua = 28; P.ffa = 112; P.props.push('heart'); break;
      }
      case 'wave': {
        const w = Math.sin(t * 7) * 18; P.nua = 160; P.nfa = 175 + w; P.head = -6; break;
      }
      default: break;
    }
    if (react && performance.now() - react.t < 1400) {
      const rt = (performance.now() - react.t) / 1000;
      if (react.m === 'oops') { P.nua = 150; P.nfa = 230; P.fua = 150; P.ffa = 230; P.head = -12; P.lean = -4; }
      else { const j = Math.abs(Math.sin(rt * 8)); P.nua = 170; P.nfa = 175; P.fua = 160; P.ffa = 170; P.jump = j * 0.06; P.head = -8; P.props = P.props.filter((x) => /sink|chair|seat|rail|door|window|smoke/.test(x)); }
    }
    return P;
  }

  // ---------- 繪畫 ----------
  const SKIN = '#f1c7a1', SKIN_D = '#d9a17c', SHIRT = '#f7f9ff', SHIRT_D = '#d4dbea', PANTS = '#24345f', PANTS_D = '#18234a', HAIR = '#1f1612', SHOE = '#1b1b22', SOCK = '#ffffff';
  function limb(a, b, w, col) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
  function seg2(a, b, c, w1, w2, c1, c2) { limb(a, b, w1, c1); limb(b, c, w2, c2); }
  function drawProps(P, J, back, t) {
    const S = P.props;
    if (back) {
      if (S.includes('sink')) {
        // 洗手盆＋水龍頭（在手前面的位置）
        const hx = J.nh[0], hy = J.nh[1];
        ctx.fillStyle = '#dfe7ee'; ctx.strokeStyle = '#8d9aa6'; ctx.lineWidth = 0.006;
        ctx.beginPath(); ctx.moveTo(hx - 0.16, hy + 0.06); ctx.lineTo(hx + 0.2, hy + 0.06); ctx.lineTo(hx + 0.16, hy + 0.16); ctx.lineTo(hx - 0.12, hy + 0.16); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#b9c4ce'; ctx.fillRect(hx - 0.02, hy + 0.16, 0.05, 0.6);
        // 水龍頭
        ctx.strokeStyle = '#9aa7b3'; ctx.lineWidth = 0.022; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(hx + 0.14, hy + 0.06); ctx.lineTo(hx + 0.14, hy - 0.16); ctx.quadraticCurveTo(hx + 0.14, hy - 0.2, hx + 0.08, hy - 0.2); ctx.lineTo(hx + 0.02, hy - 0.2); ctx.stroke();
        ctx.fillStyle = '#c8d2db'; ctx.fillRect(hx + 0.12, hy - 0.25, 0.05, 0.025);
      }
      if (S.includes('chair') || S.includes('seat')) {
        ctx.fillStyle = S.includes('seat') ? '#2f5b8a' : '#8a5a34';
        ctx.fillRect(-0.12, 0.0, 0.26, 0.04); ctx.fillRect(-0.12, -0.36, 0.04, 0.4); ctx.fillRect(-0.1, 0.04, 0.03, 0.2); ctx.fillRect(0.11, 0.04, 0.03, 0.2);
      }
      if (S.includes('rail')) { ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.moveTo(-0.3, J.nh[1] + 0.18); ctx.lineTo(0.5, J.nh[1] - 0.1); ctx.stroke(); ctx.fillStyle = 'rgba(160,170,180,.5)'; ctx.beginPath(); ctx.moveTo(-0.3, J.nh[1] + 0.2); ctx.lineTo(0.5, J.nh[1] - 0.08); ctx.lineTo(0.5, 0.5); ctx.lineTo(-0.3, 0.5); ctx.fill(); }
      if (S.includes('window')) { const x = 0.16; ctx.fillStyle = '#bfe3ff'; ctx.fillRect(x, -0.95, 0.34, 0.42); ctx.strokeStyle = '#eee'; ctx.lineWidth = 0.02; ctx.strokeRect(x, -0.95, 0.34, 0.42); ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(x + 0.01 + (P.win || 0) * 0.15, -0.94, 0.16, 0.4); }
      if (S.includes('door')) { ctx.fillStyle = '#7b5232'; ctx.fillRect(0.34, -0.9, 0.26, 0.92); ctx.fillStyle = '#d9b26b'; ctx.beginPath(); ctx.arc(0.38, -0.45, 0.015, 0, 7); ctx.fill(); }
      return;
    }
    if (S.includes('sink') && P.flow) {
      const on = hold || !document.querySelector('.action') ;
      if (on || document.querySelector('.water.on')) {
        const x = J.nh[0] + 0.02, y0 = J.nh[1] - 0.19;
        const g = ctx.createLinearGradient(x, y0, x, J.nh[1]); g.addColorStop(0, 'rgba(170,220,255,.95)'); g.addColorStop(1, 'rgba(120,190,255,.7)');
        ctx.fillStyle = g; ctx.fillRect(x - 0.012, y0, 0.024 + Math.sin(t * 30) * 0.003, J.nh[1] - y0);
        for (let i = 0; i < 9; i++) { const f = ((t * 1.8 + i / 9) % 1); ctx.fillStyle = 'rgba(150,210,255,' + (1 - f) + ')'; ctx.beginPath(); ctx.arc(x + Math.sin(i * 2.3) * 0.05 * f + 0.01, J.nh[1] + f * 0.08, 0.008, 0, 7); ctx.fill(); }
      }
    }
    if (S.includes('phone')) { ctx.fillStyle = '#222'; ctx.save(); ctx.translate(J.nh[0], J.nh[1]); ctx.rotate(-0.3); ctx.fillRect(-0.012, -0.05, 0.03, 0.07); ctx.restore(); }
    if (S.includes('glass')) { ctx.strokeStyle = '#5a3d1f'; ctx.lineWidth = 0.012; limb(J.fh, [J.fh[0] + 0.02, J.fh[1] - 0.06], 0.012, '#5a3d1f'); ctx.strokeStyle = '#333'; ctx.lineWidth = 0.008; ctx.fillStyle = 'rgba(200,230,255,.5)'; ctx.beginPath(); ctx.arc(J.fh[0] + 0.03, J.fh[1] - 0.09, 0.035, 0, 7); ctx.fill(); ctx.stroke(); }
    if (S.includes('band')) { ctx.fillStyle = '#fff'; ctx.strokeStyle = '#ccc'; ctx.lineWidth = 0.004; const m = [(J.fe[0] + J.fh[0]) / 2, (J.fe[1] + J.fh[1]) / 2]; ctx.beginPath(); ctx.ellipse(m[0], m[1], 0.05, 0.03, Math.atan2(J.fh[1] - J.fe[1], J.fh[0] - J.fe[0]), 0, 7); ctx.fill(); ctx.stroke(); }
    if (S.includes('icepack')) { ctx.fillStyle = '#7fc8ff'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 0.006; ctx.beginPath(); ctx.ellipse(J.nh[0] + 0.02, J.nh[1] + 0.02, 0.05, 0.03, 0.3, 0, 7); ctx.fill(); ctx.stroke(); }
    if (S.includes('glove')) { ctx.fillStyle = '#5aa0f0'; [J.nh, J.fh].forEach((h) => { ctx.beginPath(); ctx.arc(h[0], h[1], 0.026, 0, 7); ctx.fill(); }); }
    if (S.includes('kettle')) { ctx.save(); ctx.translate(J.nh[0], J.nh[1]); ctx.rotate(0.3 + (P.tilt || 0) * 0.25); ctx.fillStyle = '#c0392b'; ctx.fillRect(-0.02, 0, 0.1, 0.09); ctx.fillRect(0.08, 0.01, 0.05, 0.015); ctx.restore(); }
    if (S.includes('cup')) { ctx.fillStyle = '#eee'; ctx.fillRect(J.nh[0] + 0.12, J.nh[1] + 0.14, 0.06, 0.07); ctx.fillStyle = '#ddd'; ctx.fillRect(J.nh[0] + 0.06, J.nh[1] + 0.21, 0.2, 0.02); }
    if (S.includes('scissors')) { ctx.save(); ctx.translate(J.nh[0], J.nh[1]); ctx.strokeStyle = '#999'; ctx.lineWidth = 0.01; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-0.08, 0.02); ctx.stroke(); ctx.strokeStyle = '#e74c3c'; ctx.lineWidth = 0.012; ctx.beginPath(); ctx.arc(0.02, -0.01, 0.018, 0, 7); ctx.stroke(); ctx.restore(); }
    if (S.includes('towel')) { ctx.fillStyle = '#7ec4e8'; ctx.beginPath(); ctx.ellipse(J.nh[0] + 0.01, J.nh[1], 0.045, 0.035, 0, 0, 7); ctx.fill(); }
    if (S.includes('wtowel')) { ctx.fillStyle = '#7ec4e8'; ctx.fillRect(J.nh[0], J.nh[1] - 0.01, 0.06, 0.04); }
    if (S.includes('stick')) { const d = [J.nh[0] - J.ne[0], J.nh[1] - J.ne[1]]; const n = Math.hypot(d[0], d[1]); limb([J.fh[0] - d[0] / n * 0.08, J.fh[1] - d[1] / n * 0.08], [J.nh[0] + d[0] / n * 0.32, J.nh[1] + d[1] / n * 0.32], 0.016, '#f0b429'); }
    if (S.includes('boots')) { ctx.fillStyle = '#2a7d3a'; [J.nf, J.ff].forEach((f) => ctx.fillRect(f[0] - 0.02, f[1] - 0.06, 0.06, 0.07)); }
    if (S.includes('box')) { ctx.fillStyle = '#c99a5b'; ctx.strokeStyle = '#8a6532'; ctx.lineWidth = 0.006; const h = J.nh; ctx.fillRect(h[0] - 0.03, h[1] - 0.06, 0.16, 0.12); ctx.strokeRect(h[0] - 0.03, h[1] - 0.06, 0.16, 0.12); ctx.fillStyle = '#e8c88a'; ctx.fillRect(h[0] + 0.03, h[1] - 0.06, 0.02, 0.12); }
    if (S.includes('seat') && P.belt !== undefined) { limb(J.sh, [J.hip[0] + 0.08, J.hip[1] - 0.02], 0.014, '#333'); }
    if (S.includes('nosw')) { ctx.fillStyle = '#fff'; ctx.fillRect(0.3, -0.6, 0.07, 0.1); ctx.strokeStyle = '#e74c3c'; ctx.lineWidth = 0.01; ctx.beginPath(); ctx.arc(0.335, -0.55, 0.07, 0, 7); ctx.moveTo(0.285, -0.6); ctx.lineTo(0.385, -0.5); ctx.stroke(); }
  }
  function drawPerson(P, t) {
    const J = solve(P);
    // 坐下：大腿水平
    if (P.sit) { J.nk = pt(J.hip, 88, L.th); J.fk = pt(J.hip, P.fth > 60 ? P.fth : 84, L.th); J.nf = pt(J.nk, P.fth > 60 ? 4 : 2, L.sh); J.ff = pt(J.fk, P.fth > 60 ? P.fsh : 0, L.sh); }
    // 貼地
    const pts = P.ground === 'all' ? [J.nf, J.ff, J.nk, J.fk, J.fh] : [J.nf, J.ff];
    let gy = P.sit ? L.th * 0 + 0.25 + 0.0 : Math.max(...pts.map((p) => p[1] + (P.ground === 'all' ? 0.02 : 0.03)));
    if (P.sit) gy = Math.max(J.nf[1], J.ff[1]) + 0.03;
    const oy = -gy - (P.jump || 0) - (P.bob || 0);
    ctx.save(); ctx.translate(0, oy);
    // 影子
    ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(J.hip[0] + 0.02, gy, P.ground === 'all' ? 0.32 : 0.16, 0.03, 0, 0, 7); ctx.fill();
    drawProps(P, J, true, t);
    const W = { ua: 0.055, fa: 0.045, th: 0.085, sh: 0.065 };
    // 後面的手腳（較暗）
    seg2(J.hip, J.fk, J.ff, W.th, W.sh, PANTS_D, SKIN_D);
    shoe(J.fk, J.ff, true, P);
    seg2(J.sh, J.fe, J.fh, W.ua, W.fa, SHIRT_D, SKIN_D);
    hand(J.fh, SKIN_D);
    // 身體
    ctx.save(); ctx.translate(J.hip[0], J.hip[1]); ctx.rotate(P.lean * D);
    const g = ctx.createLinearGradient(-0.08, 0, 0.08, 0); g.addColorStop(0, SHIRT_D); g.addColorStop(0.5, SHIRT); g.addColorStop(1, '#e6ebf5');
    ctx.fillStyle = g; rr(-0.075, -L.torso - 0.01, 0.15, L.torso + 0.02, 0.05); ctx.fill();
    ctx.fillStyle = PANTS; rr(-0.08, -0.06, 0.16, 0.12, 0.03); ctx.fill();
    ctx.fillStyle = '#c0392b'; ctx.fillRect(0.02, -L.torso + 0.01, 0.012, 0.09); // 校服領呔
    ctx.restore();
    // 前面的腿
    seg2(J.hip, J.nk, J.nf, W.th, W.sh, PANTS, SKIN);
    shoe(J.nk, J.nf, false, P);
    // 頭
    drawHead(J, P);
    drawProps(P, J, false, t);
    // 前面的手
    seg2(J.sh, J.ne, J.nh, W.ua, W.fa, SHIRT, SKIN);
    // 短袖：上臂下半露出皮膚
    const mid = [J.sh[0] * 0.4 + J.ne[0] * 0.6, J.sh[1] * 0.4 + J.ne[1] * 0.6]; limb(mid, J.ne, W.ua * 0.8, SKIN);
    const mid2 = [J.sh[0] * 0.4 + J.fe[0] * 0.6, J.sh[1] * 0.4 + J.fe[1] * 0.6];
    hand(J.nh, SKIN);
    if (P.props.includes('phone')) { ctx.fillStyle = '#222'; ctx.save(); ctx.translate(J.nh[0], J.nh[1]); ctx.rotate(-0.3); ctx.fillRect(-0.012, -0.05, 0.03, 0.07); ctx.restore(); }
    if (P.props.includes('towel')) { ctx.fillStyle = '#7ec4e8'; ctx.beginPath(); ctx.ellipse(J.nh[0] + 0.015, J.nh[1] + 0.005, 0.05, 0.04, 0, 0, 7); ctx.fill(); }
    void mid2;
    ctx.restore();
  }
  function shoe(k, f, back, P) {
    const dir = Math.atan2(f[1] - k[1], f[0] - k[0]);
    ctx.save(); ctx.translate(f[0], f[1]); ctx.rotate(dir - Math.PI / 2);
    ctx.fillStyle = SOCK; ctx.fillRect(-0.03, -0.035, 0.06, 0.03);
    ctx.fillStyle = back ? '#111' : SHOE; rr(-0.035, -0.01, 0.1, 0.04, 0.018); ctx.fill();
    ctx.restore();
  }
  function hand(h, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(h[0], h[1], 0.026, 0, 7); ctx.fill(); }
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function drawHead(J, P) {
    limb(J.neck, [J.neck[0] + Math.sin((P.lean + P.head) * D) * 0.04, J.neck[1] - Math.cos((P.lean + P.head) * D) * 0.04], 0.04, SKIN_D);
    ctx.save(); ctx.translate(J.head[0], J.head[1]); ctx.rotate((P.lean + P.head) * D);
    const r = L.head;
    const g = ctx.createRadialGradient(r * 0.3, -r * 0.2, r * 0.2, 0, 0, r * 1.1); g.addColorStop(0, '#f8d6b5'); g.addColorStop(1, SKIN_D);
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.92, r, 0, 0, 7); ctx.fill();
    // 頭髮
    ctx.fillStyle = HAIR; ctx.beginPath(); ctx.ellipse(-r * 0.12, -r * 0.3, r * 0.98, r * 0.78, -0.15, Math.PI * 0.95, Math.PI * 2.15); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-r * 0.5, -r * 0.05, r * 0.5, r * 0.65, 0, 0, 7); ctx.fill();
    // 耳
    ctx.fillStyle = SKIN_D; ctx.beginPath(); ctx.ellipse(-r * 0.1, r * 0.05, r * 0.16, r * 0.22, 0, 0, 7); ctx.fill();
    // 眼、眉、鼻、嘴
    const blink = (performance.now() % 3800) < 140;
    ctx.fillStyle = '#1a1a1a'; ctx.beginPath(); ctx.ellipse(r * 0.52, -r * 0.08, r * 0.09, blink ? r * 0.02 : r * 0.13, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(r * 0.55, -r * 0.13, r * 0.035, 0, 7); ctx.fill();
    ctx.strokeStyle = HAIR; ctx.lineWidth = r * 0.08; ctx.beginPath(); ctx.moveTo(r * 0.38, -r * 0.32); ctx.lineTo(r * 0.68, -r * 0.3); ctx.stroke();
    ctx.fillStyle = SKIN_D; ctx.beginPath(); ctx.moveTo(r * 0.86, -r * 0.02); ctx.lineTo(r * 1.0, r * 0.16); ctx.lineTo(r * 0.84, r * 0.2); ctx.fill();
    ctx.strokeStyle = '#a34b3b'; ctx.lineWidth = r * 0.07; ctx.beginPath();
    if (react && react.m === 'oops' && performance.now() - react.t < 1400) ctx.arc(r * 0.6, r * 0.5, r * 0.14, Math.PI * 1.1, Math.PI * 1.9); else ctx.arc(r * 0.6, r * 0.32, r * 0.16, 0.2, 1.4);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,120,120,.25)'; ctx.beginPath(); ctx.arc(r * 0.45, r * 0.25, r * 0.14, 0, 7); ctx.fill();
    ctx.restore();
  }
  function drawSmoke(w, h, t) {
    for (let i = 0; i < 7; i++) {
      const x = ((i * 0.18 + t * 0.02) % 1.2 - 0.1) * w, y = h * (0.08 + 0.05 * Math.sin(t * 0.7 + i));
      const g = ctx.createRadialGradient(x, y, 0, x, y, h * 0.35); g.addColorStop(0, 'rgba(70,70,75,.55)'); g.addColorStop(1, 'rgba(70,70,75,0)');
      ctx.fillStyle = g; ctx.fillRect(x - h * 0.4, y - h * 0.4, h * 0.8, h * 0.8);
    }
  }
  function loop(now) {
    raf = 0;
    if (!cv || !document.body.classList.contains('actor-on')) return;
    if (cv.parentNode !== stage) stage.appendChild(cv);
    raf = requestAnimationFrame(loop);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = stage.clientWidth, h = stage.clientHeight;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    hold = !!document.querySelector('.action.held, .water.on');
    const t = (now - t0) / 1000;
    const P = pose(act, FAST ? 0.6 : t);
    const big = document.body.classList.contains('actor-big');
    if (P.props.includes('smoke')) drawSmoke(w, h, t);
    const sc = h * (big ? 0.78 : 0.6);
    let x = P.xs !== undefined ? P.xs * w : (big ? w * 0.5 - sc * 0.05 : w * 0.13);
    if (big && P.xs !== undefined) x = w * 0.12 + (P.xs - 0.08) * w * 0.9;
    // 寫實 3D 角色（已綁骨架的真人模型）；載入完成前／不支援 WebGL 時才用平面備用畫法
    const A3 = window.Actor3D;
    if (A3 && !A3.failed) {
      const c3 = A3.canvas();
      if (c3) {
        if (c3.parentNode !== stage) stage.appendChild(c3);
        const lay = layout(big, w, h);
        const ok = A3.frame(P, t, { w, h, big, frac: lay.frac, xf: (lay.x !== undefined ? lay.x : x / w), act, gender: (window.Wardrobe && window.Wardrobe.gender()) || 'boy', lift: act === 'crawl' ? 0.04 : 0, outfit: (window.Wardrobe && window.Wardrobe.outfit3d && window.Wardrobe.outfit3d()) || null, flowOn: hold || !document.querySelector('.action') || !!document.querySelector('.water.on') });
        c3.style.visibility = ok ? '' : 'hidden';
        if (ok) { cv.style.visibility = 'hidden'; return; }
      }
    }
    cv.style.visibility = '';
    const y = h * 0.985;
    ctx.save(); ctx.translate(x, y); ctx.scale(sc * (P.dir === -1 ? -1 : 1), sc);
    drawPerson(P, t);
    ctx.restore();
  }
  // 開始畫面時先載入 3D 角色
  setTimeout(() => { try { if (window.Actor3D) window.Actor3D.preload((window.Wardrobe && window.Wardrobe.gender()) || 'boy'); } catch (_) { /* ignore */ } }, 800);
  window.Actor = {
    set, hide, MAP,
    crossGo() { CX.from = CX.pos; CX.to = CX.pos < 0.5 ? 0.8 : 0.2; CX.dir = CX.to > CX.from ? 1 : -1; CX.t0 = performance.now(); },
    react(m) { react = { m, t: performance.now() }; },
    act: () => act,
  };
})();
