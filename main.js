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
  }
  addEventListener('resize', () => { fit(); });

  // ---------- 場景裝飾 ----------
  const DECOR = {
    kitchen: [['🪟', 50, 18, 12], ['🍳', 64, 14, 5], ['🥄', 70, 14, 4], ['🧑‍🍳', 88, 52, 12], ['🧂', 42, 52, 4], ['🫖', 58, 50, 5]],
    gas: [['🍲', 30, 50, 8], ['👃', 86, 70, 7], ['🌫️', 40, 40, 10]],
    court: [['🥅', 86, 36, 12], ['☁️', 20, 10, 8], ['☁️', 62, 8, 6], ['🧑‍🏫', 8, 62, 10], ['🙆‍♀️', 28, 66, 7], ['🙆‍♂️', 40, 70, 7], ['🏃‍♂️', 70, 72, 7]],
    clinic: [['🧰', 50, 24, 9], ['🏥', 12, 22, 7], ['🧑‍⚕️', 90, 30, 9], ['🛏️', 88, 80, 9]],
    home: [['🪟', 30, 26, 12], ['🖼️', 70, 22, 7], ['🪴', 90, 54, 9], ['🛋️', 60, 52, 12], ['👦', 26, 72, 10]],
    desk: [['🪟', 50, 16, 11], ['👦', 66, 40, 14], ['🪑', 76, 58, 8], ['📄', 46, 60, 6]],
    living: [['🪟', 32, 20, 11], ['👧', 38, 66, 11], ['🖼️', 62, 18, 7], ['🧸', 56, 80, 5]],
    park: [['☁️', 30, 12, 8], ['☁️', 74, 10, 6], ['👧', 46, 28, 6], ['🌳', 90, 30, 10]],
    shock: [['🔌', 70, 60, 7], ['⚡', 74, 54, 5], ['🧑', 64, 70, 9], ['👩', 30, 36, 9], ['🎛️', 88, 22, 7]],
    street: [['🏢', 10, 16, 12], ['🏬', 34, 14, 12], ['🏫', 60, 16, 12], ['🏠', 86, 18, 11], ['🚕', 80, 56, 9], ['🚌', 10, 74, 10]],
    road: [['🏢', 12, 16, 12], ['🏬', 44, 14, 12], ['🏥', 80, 16, 12], ['🚗', 72, 50, 8], ['🚙', 76, 76, 8], ['🧒', 12, 92, 8]],
    building: [['🧑', 46, 22, 6], ['🪜', 92, 52, 7], ['👩', 50, 80, 6]],
    mall: [['🛍️', 20, 24, 7], ['👗', 44, 24, 7], ['🍦', 70, 24, 7], ['👵', 22, 60, 9], ['🧑‍🔧', 84, 46, 9], ['📦', 76, 52, 6], ['🏃', 52, 60, 9]],
    board: [],
    crowd: [['🎆', 20, 14, 10], ['🎇', 78, 12, 9], ['🏮', 50, 24, 7], ['👨‍👩‍👧', 50, 74, 12]],
    hall: [['🖼️', 60, 50, 9], ['🧑‍🤝‍🧑', 60, 78, 10], ['🧢', 20, 72, 9], ['👧', 30, 74, 9]],
    queue: [['🎆', 20, 12, 8], ['🎇', 80, 12, 8], ['👨‍👩‍👧', 56, 80, 10]],
    phone: [['👮‍♀️', 50, 42, 18], ['🖥️', 74, 56, 10], ['☎️', 26, 60, 9], ['🚓', 10, 82, 8], ['🚒', 90, 82, 8]],
  };
  function sceneHtml(key, dim) {
    const d = (DECOR[key] || []).map(([e, x, y, s]) => `<span class="dec" data-e="${e}" style="left:${x}%;top:${y}%;--s:${s};opacity:${dim ? 0.3 : 1}"></span>`).join('');
    return `<div class="layer a" data-ga-world-surface></div><div class="layer b" data-ga-world-surface></div>${d}`;
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- 繪畫 ----------
  function hud(S) {
    const st = C[Math.min(S.stage, C.length - 1)];
    $('#stageName').textContent = `第${Math.min(S.stage + 1, C.length)}關 ${st.icon} ${st.name}`;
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
    stage.className = 'sc-' + sceneKey + (/crowd|queue/.test(sceneKey) ? ' dark' : '');
    const ts = S.ts;
    let body = '', foot = '';
    const dimScene = !['spot', 'cross'].includes(k.t);
    switch (k.t) {
      case 'mcq': {
        const order = S.mcq[`${S.stage}.${S.task}`];
        body = picBlock(k);
        foot = order.map((oi, i) => btn(`<span class="k">${L[i]}</span><span>${esc(k.opts[oi])}</span>`, `opt-${i}`, 'opt' + fbCls(S, i, oi === k.ans))).join('');
        break;
      }
      case 'fill': case 'pick2': {
        body = k.t === 'fill' ? picBlock(k) : `<div class="center"><div class="pic" data-e="📦🧔"></div></div>`;
        foot = ts.order.map((oi, i) => {
          const o = k.opts[oi];
          const inner = k.t === 'pick2' ? `<span style="font-size:1.8em">${o.e}</span><span><b>${o.n}</b><br><small>${esc(o.d)}</small></span>` : esc(o);
          return btn(inner, `opt-${i}`, (k.t === 'pick2' ? 'opt' : 'opt tile') + fbCls(S, i, oi === k.ans));
        }).join('');
        break;
      }
      case 'tf':
        body = picBlock(k);
        foot = btn('✔ 正確', 'yes', 'tfbtn y') + btn('✘ 不正確', 'no', 'tfbtn n');
        break;
      case 'spot': {
        body = k.items.map((it, i) => {
          const f = ts.found.includes(i);
          return `<button type="button" class="item ${f ? 'found' : ''} ${it.steam ? 'steam' : ''} ${f ? '' : 'idle'}" data-d="${i}" style="left:${it.x}%;top:${it.y}%;--s:${it.s};animation-delay:-${(i * 0.7) % 2.5}s" ${f ? 'disabled' : `data-ga-action="spot-${i}"`} data-ga-world-object="item-${i}" aria-label="${esc(it.name)}"><span class="glyph" data-e="${it.e}" style="${it.rot ? `transform:rotate(${it.rot}deg)` : ''}"></span>${it.label ? `<span class="lbl">${esc(it.label)}</span>` : ''}</button>`;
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
          const ph = k.phone ? '<div class="pic" data-e="👮‍♀️☎️🧒" style="font-size:calc(var(--u)*8)"></div>' : '';
          body = `<div class="center">${ph}<div class="slots">${k.steps.map((_, i) => `<div class="slot ${filled[i] ? 'filled' : ''}"><b>${i + 1}</b><span>${filled[i] ? esc(k.steps[filled[i].s]) : ''}</span></div>`).join('')}</div></div>`;
        }
        foot = ts.cards.map((c, i) => ts.done.includes(i) ? '' : btn(esc(c.s !== undefined ? k.steps[c.s] : k.decoys[c.d]), `card-${i}`, 'opt card' + (k.steps[0].length > 14 ? ' full' : ''))).join('');
        break;
      }
      case 'sort': {
        const ci = ts.order[Math.min(ts.i, ts.order.length - 1)];
        body = `<div class="center"><div style="font-weight:900;font-size:calc(var(--u)*2.4)">第 ${Math.min(ts.i + 1, k.cards.length)} / ${k.cards.length} 張</div><div class="bigcard" key="${ci}">${esc(k.cards[ci][0])}</div></div>`;
        foot = k.bins.map((b, j) => btn(`<span>${b.e}</span>${esc(b.n)}`, `bin-${j}`, 'bin')).join('');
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
        body = `<div class="light"><i class="r ${g ? '' : 'on'}">🧍</i><i class="g ${g ? 'on' : ''}">🚶</i></div><div class="walker ${S.flash && !S.flash.bad && S.flash.n === S.turn - 1 ? 'cross' : ''}">🧒</div><div class="center" style="justify-content:flex-start"><div class="bigcard" style="font-size:calc(var(--u)*3)">成功過馬路：${ts.round} / ${k.rounds}</div></div>`;
        foot = btn('🚶 過馬路！', 'go', 'action');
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
  function picBlock(k) {
    return `<div class="center">${k.pic ? `<div class="pic" data-e="${k.pic}"></div>` : ''}${k.say ? `<div class="say">「${esc(k.say)}」</div>` : ''}</div>`;
  }
  function holdLabel(k) { return { water: '🚰 按住沖水', nose: '🤏 按住鼻子', warm: '🙆 連按做熱身', crawl: '🧎 連按爬行' }[k.kind]; }
  function holdArt(k, ts) {
    const pct = Math.min(100, (100 * ts.m) / k.goal);
    let art = '';
    if (k.kind === 'water') art = `<div class="holdart"><span class="dec" data-e="🚰" style="left:50%;top:22%;--s:12"></span><div class="water ${holdTimer ? 'on' : ''}"></div><span class="dec" data-e="✋" style="left:50%;top:78%;--s:12"></span></div>`;
    if (k.kind === 'nose') art = `<div class="holdart"><span class="dec" data-e="${ts.m ? '😌' : '😣'}" style="left:50%;top:48%;--s:20"></span><span class="dec" data-e="🤏" style="left:62%;top:46%;--s:7"></span><span class="dec" data-e="⏱️" style="left:20%;top:30%;--s:6"></span></div>`;
    if (k.kind === 'warm') art = `<div class="holdart"><span class="dec" data-e="${ts.m % 2 ? '🙆‍♀️' : '🙋‍♀️'}" style="left:30%;top:50%;--s:16"></span><span class="dec" data-e="${ts.m % 2 ? '🙋‍♂️' : '🙆‍♂️'}" style="left:70%;top:50%;--s:16"></span></div>`;
    if (k.kind === 'crawl') art = `<div class="holdart" style="width:calc(var(--u)*80)"><div style="position:absolute;left:0;right:0;top:0;height:45%;background:linear-gradient(#555c,#8886);border-radius:20px"></div><span class="dec" data-e="🌫️" style="left:30%;top:20%;--s:7"></span><span class="dec" data-e="🌫️" style="left:70%;top:18%;--s:7"></span><span class="dec" data-e="🧎" style="left:${8 + pct * 0.78}%;top:76%;--s:10;transition:left .25s"></span><span class="dec" data-e="🪜" style="left:94%;top:62%;--s:10"></span></div>`;
    const shown = k.unit === '分鐘' ? `${ts.m} / ${k.goal} ${k.unit}` : `${ts.m} / ${k.goal} ${k.unit}`;
    return `<div class="center">${art}<div class="meter"><i style="width:${pct}%"></i><span>${shown}</span></div></div>`;
  }
  // 棋盤排法跟課本 p.16 一樣：1–5、10–6、11–15、20–16、21–25
  function cellPos(n) { const r = Math.floor((n - 1) / 5), c = (n - 1) % 5; return { r, c: r % 2 ? 4 - c : c }; }
  const BOARD_PIC = { 3: '🛗', 4: '👩‍👦', 5: '✊', 6: '🛒', 9: '👵', 10: '🚪', 12: '🔔', 15: '🛑', 17: '🔢', 20: '📱', 21: '🏃', 23: '🆘' };
  function boardArt(k, ts) {
    const cells = [];
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
      const n = r % 2 ? r * 5 + (5 - c) : r * 5 + c + 1;
      const color = ['#e7defa', '#e3f4c9', '#ffe1ec', '#fff3c9', '#d9efff'][(n * 3) % 5];
      const done = ts.answered.includes(n);
      cells.push(`<div class="cell" style="background:${color}"><em>${n}</em>${BOARD_PIC[n] ? `<span style="opacity:${done ? 0.35 : 1}">${BOARD_PIC[n]}</span>` : ''}${k.jumps[n] ? `<span class="jump">${k.jumps[n] > n ? '前進至' : '退回至'}${k.jumps[n]}</span>` : ''}${n === 1 ? '<span class="jump" style="color:#2a7">起點</span>' : ''}${n === k.size ? '<span class="jump" style="color:#e65">終點</span>' : ''}</div>`);
    }
    const p = cellPos(ts.pos);
    const tok = `<span class="token" style="left:${(p.c + 0.5) * 20}%;top:${(p.r + 0.5) * 20}%">🧒</span>`;
    let pend = '';
    if (ts.pending !== null) {
      const s = k.stmts[k.qs[ts.pending]];
      pend = `<div class="center" style="background:#2b2a4c55;z-index:5"><div class="bigcard">${BOARD_PIC[ts.pending]} ${esc(s[0])}<div style="font-size:.55em;margin-top:6px;color:#5b5bd6">📖 ${s[2]}｜這句正確嗎？</div></div></div>`;
    }
    return `<div class="board">${cells.join('')}${tok}</div><div class="die ${ts.moves ? 'roll' : ''}" key="${ts.moves}">${ts.die ? '⚀⚁⚂⚃⚄⚅'[ts.die - 1] : '🎲'}</div><div class="legend">🎲 擲骰子前進<br>🖼️ 停在圖畫格<br>要判斷對錯<br>🏁 到達25過關</div>${pend}`;
  }

  // ---------- 覆蓋畫面 ----------
  function showOverlay(html, cls) { document.body.classList.add('ov-open'); $('#mascot').removeAttribute('data-ga-action'); overlay.innerHTML = `<div class="ov ${cls || ''}"><button type="button" class="ovMascot" data-ga-action="wait" aria-label="安安打氣（休息一下）" data-e="🤖"></button>${html}</div>`; overlay.hidden = false; }
  function renderIntro(S, st) {
    stage.className = 'sc-' + st.scene; stage.innerHTML = sceneHtml(st.scene, false); answers.innerHTML = '';
    $('#qtext').textContent = `${st.lesson}｜${st.name}`; $('#src').textContent = st.lesson;
    showOverlay(`<div class="ic">${st.icon}</div><h2>第 ${S.stage + 1} 關：${esc(st.name)}</h2><p>${st.lesson}｜${st.tasks.length} 個任務</p>${btn('🚀 出發！', 'start-stage', 'big go')}`);
    save();
  }
  function renderClear(S, st) {
    answers.innerHTML = '';
    showOverlay(`<div class="ic">🏆</div><h2>第 ${S.stage + 1} 關過關！</h2><p>${st.icon} ${esc(st.name)}</p><p>⭐ ${S.stars}　❤️ 回復 1 顆心</p>${btn(S.stage + 1 >= C.length ? '🎉 看結果' : '➡️ 下一關', 'next', 'big go')}`);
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
    $('#map').innerHTML = C.map((s, i) => `<span>${s.icon} ${i + 1}. ${esc(s.name)}</span>`).join('');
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
