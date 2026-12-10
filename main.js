// 介面：由規則狀態畫出畫面；所有遊戲動作都經 window.__GA__.step()
(function () {
  const C = window.GAME_CONTENT;
  const R = window.GAME_RULES;
  const K = window.GAKernel(R);
  const $ = (s) => document.querySelector(s);
  const params = new URLSearchParams(location.search);
  const FAST = params.has('fast');
  const VERSION = (document.querySelector('meta[name="app-version"]') || {}).content || 'dev';
  const SAVE = 'p5safety-u1-save';
  const stage = $('#stage'), answers = $('#answers'), overlay = $('#overlay'), home = $('#home');
  let onHome = true, pendingUpdate = null, autoTimer = null, tickTimer = null, holdTimer = null, lastFlash = -1, lastHearts = 5;
  const L = 'ABCD';
  const A = window.GAME_ART;
  const S3 = window.Street3D;
  const gl3d = $('#gl3d');
  const IMG = (n, cls, extra) => `<img class="${cls || ''}" src="${A.img(n)}" alt="" draggable="false" ${extra || ''}>`;
  try { fetch('assets/img/sizes.json').then((r) => r.json()).then((j) => { if (S3) S3.sizes(j); }); } catch (_) { /* ignore */ }

  // ---------- 防止縮放（保留快速連按） ----------
  ['gesturestart', 'gesturechange', 'gestureend'].forEach((ev) => document.addEventListener(ev, (e) => e.preventDefault(), { passive: false }));
  document.addEventListener('touchmove', (e) => { if (e.touches.length > 1 || e.scale && e.scale !== 1) e.preventDefault(); }, { passive: false });
  let lastTouch = 0;
  document.addEventListener('touchend', (e) => {
    const now = Date.now();
    if (now - lastTouch < 350) {
      e.preventDefault();
      const el = e.target.closest('button');
      if (el && !el.hasAttribute('data-hold')) el.click();
    }
    lastTouch = now;
  }, { passive: false });
  document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });
  document.addEventListener('contextmenu', (e) => e.preventDefault());

  // ---------- 音效 ----------
  let actx = null;
  function beep(ok) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = ok ? 'triangle' : 'sawtooth';
      const t = actx.currentTime;
      o.frequency.setValueAtTime(ok ? 660 : 220, t);
      o.frequency.exponentialRampToValueAtTime(ok ? 990 : 140, t + 0.18);
      g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 0.32);
    } catch (_) { /* 沒有音效也可以玩 */ }
  }
  function burst(x, y, chars) {
    if (FAST) return;
    const fx = $('#fx');
    for (let i = 0; i < 14; i++) {
      const e = document.createElement('i');
      e.setAttribute('data-e', chars[i % chars.length]);
      const a = (i / 14) * Math.PI * 2, d = 80 + Math.random() * 120;
      e.style.left = x + 'px'; e.style.top = y + 'px';
      e.style.setProperty('--dx', Math.cos(a) * d + 'px'); e.style.setProperty('--dy', Math.sin(a) * d + 'px');
      fx.appendChild(e); setTimeout(() => e.remove(), 1000);
    }
  }
  function toast(msg, bad) {
    const t = $('#toast'); if (!msg) return;
    t.textContent = msg; t.className = 'show ' + (bad ? 'bad' : 'good');
    clearTimeout(toast.h); toast.h = setTimeout(() => { t.className = ''; }, 1300);
  }

  // ---------- 尺寸 ----------
  function fit() {
    const m = $('#main'); const w = m.clientWidth - 16, h = m.clientHeight - 8;
    const u = Math.max(2, Math.min(w / 100, h / 56.25));
    document.documentElement.style.setProperty('--u', u + 'px');
    // 直向（iPad 直放／手機）時讓場景變高，填滿空間
    const tall = h > 56.25 * u * 1.25;
    stage.style.width = (tall ? w : 100 * u) + 'px';
    stage.style.height = (tall ? Math.min(h, w * 1.05) : 56.25 * u) + 'px';
    if (gl3d) { gl3d.style.left = stage.offsetLeft + 'px'; gl3d.style.top = stage.offsetTop + 'px'; gl3d.style.width = stage.offsetWidth + 'px'; gl3d.style.height = stage.offsetHeight + 'px'; if (S3 && S3.active) S3.resize(); }
  }
  addEventListener('resize', () => { fit(); });

  // ---------- 場景裝飾 ----------
  // 場景：真實相片背景；交通場景用 Three.js 3D 街道
  function setScene(key, dim) {
    const is3d = !!(A.THREE_D[key] && S3 && S3.show(gl3d));
    if (!is3d && S3) S3.hide();
    document.body.classList.toggle('gl-on', is3d);
    stage.style.backgroundImage = is3d ? 'none' : `url(${A.bg(key)})`;
    stage.classList.toggle('dim', !!dim);
  }
  function sceneHtml(key, dim) {
    return `<div class="layer a" data-ga-world-surface></div><div class="layer b ${dim ? 'shade' : ''}" data-ga-world-surface></div>`;
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- 繪畫 ----------
  function hud(S) {
    const st = C[Math.min(S.stage, C.length - 1)];
    $('#stageName').innerHTML = `<img class="sthumb" src="${A.thumb(st.scene)}" alt="">第${Math.min(S.stage + 1, C.length)}關 ${esc(st.name)}`;
    $('#barFill').style.width = (100 * S.done / S.total) + '%';
    $('#barTxt').textContent = `${S.done} / ${S.total}`;
    let h = '';
    for (let i = 0; i < S.maxHearts; i++) h += `<span class="${i < S.hearts ? '' : 'lost'} ${i === S.hearts && S.hearts < lastHearts ? 'pop' : ''}">❤️</span>`;
    $('#hearts').innerHTML = h;
    $('#stars').textContent = `⭐ ${S.stars}`;
  }
  function btn(html, action, cls, extra) {
    return `<button type="button" class="${cls}" data-ga-action="${action}" ${extra || ''}>${html}</button>`;
  }

  function render() {
    const S = K.S; if (!S) return;
    fit(); hud(S);
    clearInterval(tickTimer); tickTimer = null;
    const status = K.api.status();
    const st = C[Math.min(S.stage, C.length - 1)];
    const k = st.tasks[S.task];
    if (status !== 'playing') return renderEnd(status, S);
    if (S.phase === 'intro') return renderIntro(S, st);
    if (S.phase === 'clear') return renderClear(S, st);
    overlay.hidden = S.phase !== 'feedback'; if (overlay.hidden) document.body.classList.remove('ov-open');
    if (!k) return;
    const sceneKey = k.scene || st.scene;
    const tkey = S.stage + '.' + S.task;
    if (tkey !== render.key) { render.key = tkey; if (!(S.flash && S.flash.n === S.turn - 1)) $('#toast').className = ''; }
    $('#mascot').setAttribute('data-ga-action', k.t === 'cross' ? 'tick' : 'wait');
    $('#qtext').textContent = k.q;
    $('#src').textContent = k.src;
    const ts = S.ts;
    let body = '', foot = '';
    const dimScene = !['spot', 'cross'].includes(k.t);
    stage.className = 'sc-' + sceneKey + (/crowd|queue/.test(sceneKey) ? ' dark' : '');
    setScene(sceneKey, dimScene);
    if (S3 && S3.active) S3.set({ light: k.t === 'cross' && S.phase === 'task' ? ts.light : null });
    switch (k.t) {
      case 'mcq': {
        const order = S.mcq[`${S.stage}.${S.task}`];
        body = picBlock(k);
        foot = order.map((oi, i) => btn(`<span class="k">${L[i]}</span><span>${esc(k.opts[oi])}</span>`, `opt-${i}`, 'opt' + fbCls(S, i, oi === k.ans))).join('');
        break;
      }
      case 'fill': case 'pick2': {
        body = k.t === 'fill' ? picBlock(k) : `<div class="center"><div class="photo">${IMG('box')}</div></div>`;
        foot = ts.order.map((oi, i) => {
          const o = k.opts[oi];
          const inner = k.t === 'pick2' ? `${A.BIN[o.e] ? IMG(A.BIN[o.e], 'optimg') : `<span style="font-size:1.8em">${o.e}</span>`}<span><b>${o.n}</b><br><small>${esc(o.d)}</small></span>` : esc(o);
          return btn(inner, `opt-${i}`, (k.t === 'pick2' ? 'opt' : 'opt tile') + fbCls(S, i, oi === k.ans));
        }).join('');
        break;
      }
      case 'tf':
        body = picBlock(k);
        foot = btn('✔ 正確', 'yes', 'tfbtn y') + btn('✘ 不正確', 'no', 'tfbtn n');
        break;
      case 'spot': {
        const lay = A.LAYOUT[S.stage + '.' + S.task] || {};
        body = k.items.map((it0, i) => {
          const f = ts.found.includes(i);
          const L2 = lay[it0.name]; const it = L2 ? Object.assign({}, it0, { x: L2[0], y: L2[1], s: L2[2] }) : it0;
          const pic = A.ITEM[it.name];
          return `<button type="button" class="item ${f ? 'found' : ''} ${it.steam ? 'steam' : ''} ${f ? '' : 'idle'}" data-d="${i}" style="left:${it.x}%;top:${it.y}%;--s:${it.s};animation-delay:-${(i * 0.7) % 2.5}s" ${f ? 'disabled' : `data-ga-action="spot-${i}"`} data-ga-world-object="item-${i}" aria-label="${esc(it.name)}">${pic ? IMG(pic, 'glyph sprite') : `<span class="glyph" data-e="${it.e}"></span>`}${it.label ? `<span class="lbl">${esc(it.label)}</span>` : ''}</button>`;
        }).join('');
        const need = k.items.filter((x) => x.target).length;
        foot = `<div class="found-list">🔍 找到 ${ts.found.length} / ${need} ${ts.found.map((i) => `<span class="chip">✔ ${esc(k.items[i].name)}</span>`).join('')}</div>`;
        break;
      }
      case 'order': {
        const filled = ts.done.map((i) => ts.cards[i]).filter((c) => c.s !== undefined);
        if (k.sentence) {
          let j = 0;
          body = `<div class="center"><div class="sentence">${esc(k.sentence).replace(/＿＿/g, () => { const c = filled[j++]; return `<u>${c ? esc(k.steps[c.s]) : '　'}</u>`; })}</div></div>`;
        } else {
          const ph = k.phone ? `<div class="photo small">${IMG('operator')}</div>` : '';
          body = `<div class="center">${ph}<div class="slots">${k.steps.map((_, i) => `<div class="slot ${filled[i] ? 'filled' : ''}"><b>${i + 1}</b><span>${filled[i] ? esc(k.steps[filled[i].s]) : ''}</span></div>`).join('')}</div></div>`;
        }
        foot = ts.cards.map((c, i) => ts.done.includes(i) ? '' : btn(esc(c.s !== undefined ? k.steps[c.s] : k.decoys[c.d]), `card-${i}`, 'opt card' + (k.steps[0].length > 14 ? ' full' : ''))).join('');
        break;
      }
      case 'sort': {
        const ci = ts.order[Math.min(ts.i, ts.order.length - 1)];
        body = `<div class="center"><div style="font-weight:900;font-size:calc(var(--u)*2.4)">第 ${Math.min(ts.i + 1, k.cards.length)} / ${k.cards.length} 張</div><div class="bigcard" key="${ci}">${esc(k.cards[ci][0])}</div></div>`;
        foot = k.bins.map((b, j) => btn(`${A.BIN[b.e] ? IMG(A.BIN[b.e], 'binimg') : `<span>${b.e}</span>`}${esc(b.n)}`, `bin-${j}`, 'bin')).join('');
        break;
      }
      case 'multi':
        body = picBlock(k);
        foot = k.opts.map((o, i) => btn(`<span class="k">${ts.sel.includes(i) ? '✔' : L[i]}</span><span>${esc(o)}</span>`, `tog-${i}`, 'opt' + (ts.sel.includes(i) ? ' sel' : '') + (S.phase === 'feedback' && k.ans.includes(i) ? ' right' : ''))).join('') +
          (ts.sel.length ? btn('✅ 確定', 'confirm', 'action blue') : '');
        break;
      case 'hold': body = holdArt(k, ts); foot = btn(holdLabel(k), 'hold', 'action', 'data-hold="1"'); break;
      case 'cross': {
        const g = ts.light === 'green';
        body = `<div class="light"><i class="r ${g ? '' : 'on'}">${MAN_STAND}</i><i class="g ${g ? 'on' : ''}">${MAN_WALK}</i></div><div class="center" style="justify-content:flex-start"><div class="bigcard glass" style="font-size:calc(var(--u)*3)">成功過馬路：${ts.round} / ${k.rounds}</div></div>`;
        foot = btn('過馬路！', 'go', 'action');
        if (S.flash && !S.flash.bad && S.flash.n === S.turn - 1 && S.flash.n !== render.kidN && S3) { render.kidN = S.flash.n; S3.kidCross(); }
        if (S.phase === 'task') tickTimer = setInterval(() => K.api.step('tick'), FAST ? 60 : 900);
        break;
      }
      case 'board': body = boardArt(k, ts); foot = ts.pending !== null ? btn('✔ 正確', 'yes', 'tfbtn y') + btn('✘ 錯誤', 'no', 'tfbtn n') : btn('🎲 擲骰子', 'roll', 'action blue'); break;
      case 'fix':
        body = `<div class="center"><div class="sentence" style="line-height:1.4">${k.tokens.map((tk, i) => ts.phase === 0 ? btn(esc(tk), `tok-${i}`, 'tok') : `<span class="tok ${i === k.wrong ? 'circled' : ''}">${esc(tk)}</span>`).join('')}</div><div style="font-weight:900;font-size:calc(var(--u)*2.6)">${ts.phase === 0 ? '👆 點出錯誤的部分' : '✏️ 在下面選出正確的字詞'}</div></div>`;
        foot = ts.phase === 0 ? '<div class="found-list">🔍 先在上面圈出錯處</div>' : ts.order.map((oi, i) => btn(esc(k.reps[oi]), `opt-${i}`, 'opt tile' + fbCls(S, i, oi === k.rep))).join('');
        break;
    }
    stage.innerHTML = sceneHtml(sceneKey, dimScene) + body;
    answers.innerHTML = foot;
    fit();
    // flash
    if (S.flash && S.flash.n !== lastFlash && S.flash.n === S.turn - 1) {
      lastFlash = S.flash.n;
      if (S.flash.bad) { beep(false); toast('💔 ' + (S.flash.msg || '再想想！'), true); $('#app').classList.remove('shakeAll'); void $('#app').offsetWidth; $('#app').classList.add('shakeAll'); }
      else { beep(true); toast(S.flash.msg ? '✨ ' + S.flash.msg : '', false); }
    }
    lastHearts = S.hearts;
    if (S.phase === 'feedback') renderFeedback(S, k);
    save();
  }
  function fbCls(S, i, isAns) {
    if (S.phase !== 'feedback') return '';
    if (isAns) return ' right';
    return S.ts.pick === i ? ' wrong' : '';
  }
  const MAN_STAND = '<svg viewBox="0 0 40 80"><circle cx="20" cy="9" r="7"/><path d="M11 20h18v28h-4v28h-4V52h-2v24h-4V48h-4z"/></svg>';
  const MAN_WALK = '<svg viewBox="0 0 40 80"><circle cx="22" cy="9" r="7"/><path d="M16 19l10 1 6 18-4 1-4-11-2 14 8 34-5 1-7-28-7 28-5-1 8-35 1-14-6 9-4-2z"/></svg>';
  function picBlock(k) {
    return `<div class="center">${k.pic ? (A.PIC[k.pic] ? `<div class="photo">${IMG(A.PIC[k.pic])}</div>` : `<div class="pic" data-e="${k.pic}"></div>`) : ''}${k.say ? `<div class="say">「${esc(k.say)}」</div>` : ''}</div>`;
  }
  function holdLabel(k) { return { water: '按住沖水', nose: '按住鼻子', warm: '連按做熱身', crawl: '連按爬行' }[k.kind]; }
  function holdArt(k, ts) {
    const pct = Math.min(100, (100 * ts.m) / k.goal);
    let art = '';
    if (k.kind === 'water') art = `<div class="photo hold ${holdTimer ? 'on' : ''}">${IMG('p_tap')}<div class="water ${holdTimer ? 'on' : ''}"></div></div>`;
    if (k.kind === 'nose') art = `<div class="photo hold ${ts.m ? 'calm' : ''}">${IMG(ts.m ? 'p_nose_pinch' : 'p_nose_boy')}</div>`;
    if (k.kind === 'warm') art = `<div class="photo hold">${IMG('p_warmup', ts.m % 2 ? 'flip' : '')}</div>`;
    if (k.kind === 'crawl') art = `<div class="holdart crawl" style="background-image:url(${A.bg('building')})"><div class="smoke"></div>${IMG('fire_door', 'door')}${IMG('kid_crawl', 'kid', `style="left:${4 + pct * 0.7}%"`)}</div>`;
    const shown = k.unit === '分鐘' ? `${ts.m} / ${k.goal} ${k.unit}` : `${ts.m} / ${k.goal} ${k.unit}`;
    return `<div class="center">${art}<div class="meter"><i style="width:${pct}%"></i><span>${shown}</span></div></div>`;
  }
  // 棋盤排法跟課本 p.16 一樣：1–5、10–6、11–15、20–16、21–25
  function cellPos(n) { const r = Math.floor((n - 1) / 5), c = (n - 1) % 5; return { r, c: r % 2 ? 4 - c : c }; }
  function dieFace(n) { const P = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }[n]; let h = ''; for (let i = 0; i < 9; i++) h += `<b class="${P.includes(i) ? 'on' : ''}"></b>`; return `<span class="pips">${h}</span>`; }
  function boardArt(k, ts) {
    const cells = [];
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
      const n = r % 2 ? r * 5 + (5 - c) : r * 5 + c + 1;
      const color = ['#e7defa', '#e3f4c9', '#ffe1ec', '#fff3c9', '#d9efff'][(n * 3) % 5];
      const done = ts.answered.includes(n);
      cells.push(`<div class="cell ${A.BOARD[n] ? 'picc' : ''} ${done ? 'done' : ''}" style="--c:${color}">${A.BOARD[n] ? IMG(A.BOARD[n], 'cellimg') : ''}<em>${n}</em>${k.jumps[n] ? `<span class="jump">${k.jumps[n] > n ? '前進至' : '退回至'}${k.jumps[n]}</span>` : ''}${n === 1 ? '<span class="jump" style="color:#2a7">起點</span>' : ''}${n === k.size ? '<span class="jump" style="color:#e65">終點</span>' : ''}</div>`);
    }
    const p = cellPos(ts.pos);
    const tok = `<span class="token" style="left:${(p.c + 0.5) * 20}%;top:${(p.r + 0.5) * 20}%">${IMG('boy_stand')}</span>`;
    let pend = '';
    if (ts.pending !== null) {
      const s = k.stmts[k.qs[ts.pending]];
      pend = `<div class="center" style="background:#1b1d2a88;z-index:5"><div class="bigcard">${A.BOARD[ts.pending] ? IMG(A.BOARD[ts.pending], 'stmtimg') : ''}<div>${esc(s[0])}</div><div style="font-size:.55em;margin-top:6px;color:#5b5bd6">📖 ${s[2]}｜這句正確嗎？</div></div></div>`;
    }
    return `<div class="board">${cells.join('')}${tok}</div><div class="die ${ts.moves ? 'roll' : ''}" key="${ts.moves}">${dieFace(ts.die || 5)}</div><div class="legend">擲骰子前進<br>停在相片格<br>要判斷對錯<br>到達 25 過關</div>${pend}`;
  }

  // ---------- 覆蓋畫面 ----------
  function showOverlay(html, cls) { document.body.classList.add('ov-open'); $('#mascot').removeAttribute('data-ga-action'); overlay.innerHTML = `<div class="ov ${cls || ''}"><button type="button" class="ovMascot" data-ga-action="wait" aria-label="安安打氣（休息一下）"></button>${html}</div>`; overlay.hidden = false; }
  function renderIntro(S, st) {
    stage.className = 'sc-' + st.scene; setScene(st.scene, false); if (S3 && S3.active) S3.set({ light: null }); stage.innerHTML = sceneHtml(st.scene, false); answers.innerHTML = '';
    $('#qtext').textContent = `${st.lesson}｜${st.name}`; $('#src').textContent = st.lesson;
    showOverlay(`<div class="icp" style="background-image:url(${A.thumb(st.scene)})"></div><h2>第 ${S.stage + 1} 關：${esc(st.name)}</h2><p>${st.lesson}｜${st.tasks.length} 個任務</p>${btn('🚀 出發！', 'start-stage', 'big go')}`);
    save();
  }
  function renderClear(S, st) {
    answers.innerHTML = '';
    showOverlay(`<div class="icp" style="background-image:url(${A.thumb(st.scene)})"><span>🏆</span></div><h2>第 ${S.stage + 1} 關過關！</h2><p>${esc(st.name)}</p><p>⭐ ${S.stars}　❤️ 回復 1 顆心</p>${btn(S.stage + 1 >= C.length ? '🎉 看結果' : '➡️ 下一關', 'next', 'big go')}`);
    if (!FAST) { const r = $('#stage').getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, ['⭐', '🎉', '✨']); }
    save();
  }
  function renderFeedback(S, k) {
    const ok = S.fb && S.fb.ok;
    const rev = S.fb && S.fb.reveal ? `<p class="reveal">${ok ? '' : '正確答案：'}${esc(S.fb.reveal)}</p>` : '';
    showOverlay(`<div class="ic">${ok ? '🎉' : '💡'}</div><h2>${ok ? '做得好！' : '記住啦！'}</h2>${rev}<p><span class="srcs">📖 ${esc(k.src)}</span></p>${btn(ok ? '➡️ 繼續' : '明白了，繼續', 'next', 'big ' + (ok ? 'go' : 'alt'))}`, ok ? '' : 'bad');
    clearTimeout(autoTimer);
    if (ok) {
      if (!FAST) { const r = $('#stage').getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 3, ['⭐', '✨', '💖']); }
      if (!params.has('noauto')) autoTimer = setTimeout(() => { if (K.S.phase === 'feedback') K.api.step('next'); }, FAST ? 30 : 1400);
    }
  }
  function renderEnd(status, S) {
    answers.innerHTML = '';
    if (status === 'won') {
      showOverlay(`<div class="ic">🏅</div><h2>恭喜完成「平安是福大冒險」！</h2><p>⭐ ${S.stars} / ${S.total}　❤️ ${S.hearts}　得分 ${S.score}</p><p>平安是福，處處小心！</p><button type="button" class="big go" data-restart="1" data-ga-restart data-ga-ui="restart">🔁 再玩一次</button> <button type="button" class="big alt" data-home="1">🏠 主頁</button>`);
    } else {
      showOverlay(`<div class="ic">💔</div><h2>Game Over</h2><p>心心用完了！要由第一關重新開始。</p><p>完成了 ${S.done} / ${S.total} 個任務</p><button type="button" class="big go" data-restart="1" data-ga-restart data-ga-ui="restart">🔁 由第一關重新開始</button>`, 'bad');
    }
    clearSave();
  }

  // ---------- 儲存進度 ----------
  function save() {
    try { if (!onHome && K.api.status() === 'playing') localStorage.setItem(SAVE, JSON.stringify({ v: VERSION, at: Date.now(), snap: K.api.snapshot() })); } catch (_) { /* ignore */ }
  }
  function clearSave() { try { localStorage.removeItem(SAVE); } catch (_) { /* ignore */ } }
  function loadSave() { try { const d = JSON.parse(localStorage.getItem(SAVE) || 'null'); return d && d.snap && d.snap.mcq ? d : null; } catch (_) { return null; } }
  function validSnap(snap) { return snap && snap.stage < C.length && C[snap.stage] && (snap.phase !== 'task' || C[snap.stage].tasks[snap.task]); }

  // ---------- 主頁 ----------
  function showHome() {
    onHome = true; home.hidden = false; overlay.hidden = true;
    if (S3) S3.hide();
    $('#map').innerHTML = C.map((s, i) => `<span><img src="${A.thumb(s.scene)}" alt="">${i + 1}. ${esc(s.name)}</span>`).join('');
    $('#contBtn').hidden = !loadSave();
    maybeUpdateNow();
  }
  function startNew() { onHome = false; home.hidden = true; clearSave(); K.api.reset(newSeed()); }
  function newSeed() { return params.get('seed') ? Number(params.get('seed')) : ((Date.now() ^ (Math.random() * 1e9)) >>> 0) || 1; }
  function resume(snap) { onHome = false; home.hidden = true; let s2 = snap; try { s2 = R.repair(snap); } catch (_) { /* keep */ } K.api.restore(s2); }

  // ---------- 輸入 ----------
  document.body.addEventListener('click', (e) => {
    const el = e.target.closest('button'); if (!el) return;
    if (el.id === 'startBtn') return startNew();
    if (el.id === 'contBtn') { const d = loadSave(); if (d && validSnap(d.snap)) resume(d.snap); else startNew(); return; }
    if (el.id === 'homeBtn') { save(); clearTimeout(autoTimer); return showHome(); }
    if (el.dataset.restart) { clearTimeout(autoTimer); K.api.reset(newSeed()); return; }
    if (el.dataset.home) return showHome();
    if (el.hasAttribute('data-hold')) return;
    const id = el.getAttribute('data-ga-action');
    if (el.id === 'mascot' || el.classList.contains('ovMascot')) { el.classList.remove('wave'); void el.offsetWidth; el.classList.add('wave'); toast(['加油！', '你做得到！', '小心觀察！', '平安是福！'][K.S.turn % 4]); }
    if (id) { if (id === 'next') clearTimeout(autoTimer); K.api.step(id); }
  });
  // 按住類任務：按下即計一次，按住每 0.45 秒再計一次；快速連按亦可。
  function stopHold() { clearInterval(holdTimer); holdTimer = null; document.querySelectorAll('.action.held').forEach((b) => b.classList.remove('held')); const w = document.querySelector('.water'); if (w) w.classList.remove('on'); }
  document.body.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('[data-hold]'); if (!el) return;
    e.preventDefault(); stopHold();
    el.classList.add('held');
    K.api.step('hold');
    const k = C[K.S.stage] && C[K.S.stage].tasks[K.S.task];
    if (k && (k.kind === 'water' || k.kind === 'nose')) {
      holdTimer = setInterval(() => { if (K.S.phase !== 'task' || !K.api.step('hold')) stopHold(); else { const b = document.querySelector('[data-hold]'); if (b) b.classList.add('held'); const w = document.querySelector('.water'); if (w) w.classList.add('on'); } }, FAST ? 20 : 450);
      const w = document.querySelector('.water'); if (w) w.classList.add('on');
    }
  });
  ['pointerup', 'pointercancel', 'pointerleave', 'blur'].forEach((ev) => addEventListener(ev, stopHold));
  addEventListener('keydown', (e) => {
    if (onHome || !K.S) return;
    const keymap = { a: 'opt-0', b: 'opt-1', c: 'opt-2', d: 'opt-3', Enter: 'next', ' ': 'hold' };
    const id = keymap[e.key]; if (id) K.api.step(id);
  });

  // ---------- 自動更新（每 60 秒） ----------
  function safePoint() {
    if (onHome) return 'now';
    const st = K.api.status();
    if (st !== 'playing') return 'now';
    const S = K.S;
    if (S.phase === 'intro' || S.phase === 'clear') return 'now';
    if (S.phase === 'task' && S.ts && S.ts.wrong === 0 && isFresh(S)) return 'now';
    return 'wait';
  }
  function isFresh(S) { const ts = S.ts; return !(ts.found && ts.found.length) && !(ts.done && ts.done.length) && !(ts.i) && !(ts.sel && ts.sel.length) && !(ts.m) && !(ts.round) && !(ts.moves) && !(ts.phase); }
  function doUpdate(v) {
    try {
      if (!onHome && K.api.status() === 'playing') { save(); sessionStorage.setItem('p5safety-resume', '1'); }
    } catch (_) { /* ignore */ }
    const u = new URL(location.href); u.searchParams.set('v', v);
    location.replace(u.toString());
  }
  function maybeUpdateNow() { if (pendingUpdate && safePoint() === 'now') doUpdate(pendingUpdate); }
  async function poll() {
    if (VERSION === 'dev' || VERSION.startsWith('__')) return;
    try {
      const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) return;
      const j = await r.json();
      if (j.version && j.version !== VERSION) {
        pendingUpdate = j.version;
        if (safePoint() === 'now') doUpdate(j.version);
        else $('#updNote').hidden = false;
      }
    } catch (_) { /* 網絡斷了也繼續玩 */ }
  }
  setInterval(poll, 60000);
  setTimeout(poll, 8000);

  K.on((ev, a) => {
    render();
    if (onHome) return;
    // 完成一題後（按「繼續」）才更新，保留關卡、心心等進度
    if (pendingUpdate && ev === 'step' && (a.id === 'next' || a.id === 'start-stage')) { const S = K.S; if (S.phase !== 'feedback') doUpdate(pendingUpdate); }
  });

  // ---------- 開機 ----------
  window.__GA__ = K.api;
  window.__P5__ = { solve: () => R.solve(K.S), version: VERSION };
  fit();
  const saved = loadSave();
  let resumed = false;
  try { resumed = sessionStorage.getItem('p5safety-resume') === '1'; sessionStorage.removeItem('p5safety-resume'); } catch (_) { /* ignore */ }
  K.api.reset(newSeed());
  if (resumed && saved && validSnap(saved.snap)) { resume(saved.snap); }
  else if (params.has('play')) { onHome = false; home.hidden = true; render(); }
  else showHome();
  if (onHome) { overlay.hidden = true; }
})();
