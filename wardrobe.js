/* 角色造型／背包：89 個任務獎勵（每完成一個任務得到一件）。純裝飾，不影響遊戲內容和規則。資料存 localStorage，自動更新後保留。 */
(function () {
  const KEY = 'p5safety-u1-wardrobe';
  const DIR = 'assets/char/';
  const CW = 720, CH = 1370, PAD = 90;
  const CATS = [
    { id: 'hair', name: '髮型' }, { id: 'hat', name: '帽子' }, { id: 'necklace', name: '頸鏈' }, { id: 'earrings', name: '耳環' },
    { id: 'top', name: '上衣' }, { id: 'bottom', name: '下衣' }, { id: 'shoes', name: '鞋' }, { id: 'acc', name: '配飾' }, { id: 'card', name: '收集冊' },
  ];
  // 原本 13 件過關造型（現在是每關最後一個任務的獎勵，舊玩家已擁有的會保留）
  const BASE = [
    { id: 'cap_navy', cat: 'hat', name: '海軍藍棒球帽', icon: 'icon_cap_navy', wear: 'wear_cap_navy', pos: { boy: [366, 70, 170], girl: [364, 80, 165] } },
    { id: 'necklace_star', cat: 'necklace', name: '星星頸鏈', icon: 'icon_necklace_star', layer: '{g}_necklace' },
    { id: 'earrings_pink', cat: 'earrings', name: '粉紅寶石耳環', icon: 'icon_earrings_pink', earFiles: ['earring_l', 'earring_r'], ears: { boy: [303, 432, 172, 20], girl: [304, 423, 176, 20] } },
    { id: 'top_red', cat: 'top', name: '紅色 Polo 上衣', icon: 'icon_top_red', tint: [206, 38, 40] },
    { id: 'bottom_khaki', cat: 'bottom', name: '卡其色短褲', gname: { boy: '卡其色短褲', girl: '卡其色背心裙' }, icon: 'icon_bottom_khaki', tint: [196, 170, 120] },
    { id: 'shoes_blue', cat: 'shoes', name: '藍色帆布鞋', icon: 'icon_shoes_blue', tint: [38, 70, 150] },
    { id: 'hat_sun', cat: 'hat', name: '米色太陽帽', icon: 'icon_hat_sun', wear: 'wear_hat_sun', pos: { boy: [366, 70, 250], girl: [364, 95, 245] } },
    { id: 'top_yellow', cat: 'top', name: '黃色 Polo 上衣', icon: 'icon_top_yellow', tint: [240, 196, 36] },
    { id: 'backpack', cat: 'acc', name: '海軍藍書包', icon: 'icon_backpack', layer: '{g}_backpack' },
    { id: 'scarf_red', cat: 'acc', name: '紅色頸巾', icon: 'icon_scarf_red', wear: 'wear_scarf_red', pos: { boy: [366, 372, 120], girl: [364, 380, 120] } },
    { id: 'glasses', cat: 'acc', name: '圓框眼鏡', icon: 'icon_glasses', wear: 'wear_glasses', glasses: true, pos: { boy: [367, 222, 150], girl: [365, 252, 150] } },
    { id: 'top_stripe', cat: 'top', name: '紅白間條上衣', icon: 'icon_top_stripe', pat: { k: 'stripes', a: [205, 35, 40], b: [245, 243, 240] } },
    { id: 'hair2', cat: 'hair', name: '新髮型', gname: { boy: '型格短髮', girl: '雙馬尾' }, iconG: 'icon_hair2_{g}', iconHair: true, layer: '{g}_hair2', hair: true },
  ];
  const RD = window.REWARD_DATA || { plan: [], items: [] };
  const ITEMS = BASE.concat(RD.items);
  const byId = Object.fromEntries(ITEMS.map((x) => [x.id, x]));
  ITEMS.forEach((it) => { if (it.posOf && byId[it.posOf]) { const b = byId[it.posOf]; if (b.pos) it.pos = b.pos; if (b.ears) it.ears = b.ears; } });
  // 任務 → 獎勵（按遊玩次序）
  const PLAN = RD.plan.map(([s, t, id]) => ({ s, t, id }));
  const planByKey = Object.fromEntries(PLAN.map((p) => [p.s + '.' + p.t, p]));
  const planById = Object.fromEntries(PLAN.map((p) => [p.id, p]));
  const TOTAL = PLAN.length || ITEMS.length;
  const catName = (c) => (CATS.find((x) => x.id === c) || {}).name || c;
  function itemName(it, g) { return it.gname ? it.gname[g || gender()] : it.name; }

  // ---------- 儲存 ----------
  let D = { v: 2, gender: null, owned: [], equip: {}, rewarded: [], tasks: [] };
  function load() {
    try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d && typeof d === 'object') D = Object.assign(D, d); } catch (_) { /* ignore */ }
    D.owned = Array.isArray(D.owned) ? [...new Set(D.owned.filter((x) => byId[x]))] : [];
    D.rewarded = Array.isArray(D.rewarded) ? D.rewarded : [];
    D.tasks = Array.isArray(D.tasks) ? D.tasks : [];
    D.equip = D.equip && typeof D.equip === 'object' ? D.equip : {};
    D.v = 2;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (_) { /* ignore */ } }
  load();
  const gender = () => D.gender || 'boy';

  // ---------- 圖片 ----------
  const imgs = {};
  function img(name) {
    if (!imgs[name]) {
      const i = new Image(); i.decoding = 'async';
      i.addEventListener('load', () => { clearTimeout(img.h); img.h = setTimeout(redrawAll, 30); }, { once: true });
      i.src = DIR + name + '.webp'; imgs[name] = i;
    }
    return imgs[name];
  }
  function ready(i) { return i.complete && i.naturalWidth > 0; }
  const G = (s, g) => s.replace('{g}', g);
  function preload() {
    ['boy', 'girl'].forEach((x) => ['', '_top', '_bottom', '_shoes'].forEach((s) => img(x + s)));
  }

  // 以遮罩為範圍，按原本明暗為衣服上色（可加間條／格仔／波點圖案）
  function patColor(pat, x, y, color) {
    if (!pat) return color;
    const p = pat.p || 26;
    if (pat.k === 'stripes') return (y % p) < p * 0.46 ? pat.a : pat.b;
    if (pat.k === 'checks') { const a = (y % p) < p / 2, b = (x % p) < p / 2; return a && b ? pat.b : (a || b) ? pat.mid || (pat.mid = pat.a.map((v, i) => (v + pat.b[i]) / 2)) : pat.a; }
    if (pat.k === 'dots') { const row = Math.floor(y / p); const cx = ((x + (row % 2) * p / 2) % p) - p / 2, cy = (y % p) - p / 2; return cx * cx + cy * cy > (p * 0.22) * (p * 0.22) ? pat.a : pat.b; }
    return color;
  }
  function tint(cv, maskImg, color, pat) {
    if (!ready(maskImg)) return;
    const ctx = cv.getContext('2d');
    const mc = document.createElement('canvas'); mc.width = CW; mc.height = CH;
    const mx = mc.getContext('2d'); mx.drawImage(maskImg, 0, 0, CW, CH);
    const md = mx.getImageData(0, 0, CW, CH).data;
    const bd = ctx.getImageData(0, 0, CW, CH);
    const d = bd.data;
    const lums = [];
    for (let i = 0; i < d.length; i += 16) if (md[i + 3] > 128) lums.push((d[i] + d[i + 1] + d[i + 2]) / 3);
    lums.sort((a, b) => a - b);
    const ref = lums.length ? lums[Math.floor(lums.length * 0.75)] : 230;
    for (let i = 0; i < d.length; i += 4) {
      const m = (md[i + 3] / 255) * (d[i + 3] / 255); if (m < 0.01) continue;
      const lum = (d[i] + d[i + 1] + d[i + 2]) / 3;
      const sh = Math.pow(Math.min(1.3, lum / ref), 0.9);
      const px = (i / 4) % CW, py = (i / 4 / CW) | 0;
      const col = patColor(pat, px, py, color);
      for (let k = 0; k < 3; k++) d[i + k] = d[i + k] * (1 - m) + Math.min(255, col[k] * sh) * m;
    }
    ctx.putImageData(bd, 0, 0);
  }

  function drawLayer(cv, im) { if (ready(im)) cv.getContext('2d').drawImage(im, 0, 0, CW, CH); }
  function place(cv, im, p) {
    if (!ready(im) || !p) return;
    const w = p[2], h = im.naturalHeight * w / im.naturalWidth;
    cv.getContext('2d').drawImage(im, p[0] - w / 2, p[1], w, h);
  }

  // 畫角色到 canvas（outfit 可指定預覽用的裝備）
  function drawChar(cv, outfit, g) {
    g = g || gender();
    outfit = outfit || D.equip;
    if (cv.width !== CW) { cv.width = CW; cv.height = CH; }
    const ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, CW, CH);
    const base = img(g);
    if (!ready(base)) return;
    ctx.drawImage(base, 0, 0, CW, CH);
    const eq = (cat) => (outfit[cat] && byId[outfit[cat]] && D.owned.includes(outfit[cat]) ? byId[outfit[cat]] : null);
    const hair = eq('hair');
    if (hair) {
      if (g === 'girl') {
        const er = img('girl_hair2_erase');
        if (ready(er)) { ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.drawImage(er, 0, 0, CW, CH); ctx.restore(); }
      }
      drawLayer(cv, img(G(hair.layer, g)));
    }
    const top = eq('top'); if (top) tint(cv, img(g + '_top'), top.tint, top.pat);
    const bot = eq('bottom'); if (bot) tint(cv, img(g + '_bottom'), bot.tint, bot.pat);
    const sh = eq('shoes'); if (sh) tint(cv, img(g + '_shoes'), sh.tint, sh.pat);
    const acc = eq('acc');
    if (acc && acc.layer) drawLayer(cv, img(G(acc.layer, g)));
    const nk = eq('necklace'); if (nk) drawLayer(cv, img(G(nk.layer, g)));
    if (acc && acc.wear && !acc.glasses) place(cv, img(acc.wear), acc.pos[g]);
    const ear = eq('earrings');
    if (ear) {
      const e = ear.ears[g];
      ear.earFiles.map(img).forEach((p, j) => {
        if (!ready(p)) return;
        const s = e[3] / Math.max(p.naturalWidth, p.naturalHeight);
        const w = p.naturalWidth * s, h = p.naturalHeight * s;
        ctx.drawImage(p, e[j] - w / 2, PAD + e[2], w, h);
      });
    }
    if (acc && acc.glasses) place(cv, img(acc.wear), acc.pos[g]);
    const hat = eq('hat'); if (hat) place(cv, img(hat.wear), hat.pos[g]);
  }
  const views = new Set();
  function redrawAll() { views.forEach((v) => { if (v.cv.isConnected || v.keep) drawChar(v.cv, v.outfit, v.g); else views.delete(v); }); }
  function mountChar(cv, opts) {
    views.forEach((v) => { if (v.cv === cv) views.delete(v); });
    const v = { cv, outfit: opts && opts.outfit, g: opts && opts.g, keep: !!(opts && opts.keep) }; views.add(v); drawChar(cv, v.outfit, v.g); return v;
  }

  // ---------- 獎勵 ----------
  function rewardForTask(s, t) { const p = planByKey[s + '.' + t]; return p ? byId[p.id] : null; }
  // 完成任務（不論是一次答對，還是答錯後完成）即得到該任務的獎勵；重玩不會重複
  function grantTask(s, t) {
    const it = rewardForTask(s, t);
    if (!it) return null;
    const isNew = !D.owned.includes(it.id);
    if (isNew) D.owned.push(it.id);
    const k = s + '.' + t;
    if (!D.tasks.includes(k)) D.tasks.push(k);
    save(); updateBadge();
    return { item: it, isNew, key: k };
  }
  function grantStage(stageIdx) {
    const last = PLAN.filter((p) => p.s === stageIdx).pop();
    if (!last) return null;
    if (!D.rewarded.includes(stageIdx)) { D.rewarded.push(stageIdx); save(); }
    return grantTask(last.s, last.t);
  }
  function wearable(it) { return it && it.cat !== 'card'; }

  // ---------- 介面 ----------
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let panel = null, curCat = 'all', previewOutfit = null;
  function iconSrc(it, g) {
    g = g || gender();
    if (it.card) return it.card;
    if (it.iconG) return DIR + G(it.iconG, g) + '.webp';
    return DIR + it.icon + '.webp';
  }
  function iconHtml(it, g) {
    const cls = it.card ? 'wdIcon cardimg' : it.iconHair ? 'wdIcon hair' : 'wdIcon';
    const im = `<img class="${cls}" src="${iconSrc(it, g)}" alt="" draggable="false">`;
    return it.card ? `<span class="cardframe">${im}<b>${esc(it.name.replace('收藏卡', ''))}</b></span>` : im;
  }
  function genderPicker(compact) {
    return `<div class="wdGender ${compact ? 'compact' : ''}"><span>選擇角色：</span>
      <button type="button" class="gbtn ${gender() === 'boy' ? 'on' : ''}" data-wd-gender="boy">男生</button>
      <button type="button" class="gbtn ${gender() === 'girl' ? 'on' : ''}" data-wd-gender="girl">女生</button></div>`;
  }
  function openPanel(cat) {
    if (cat) curCat = cat;
    if (!panel) {
      panel = document.createElement('div'); panel.id = 'wardrobe'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', '背包');
      document.body.appendChild(panel);
      panel.addEventListener('click', onPanelClick);
    }
    previewOutfit = null;
    renderPanel();
    panel.hidden = false;
    requestAnimationFrame(() => panel.classList.add('show'));
  }
  function closePanel() { if (panel) { panel.classList.remove('show'); setTimeout(() => { panel.hidden = true; }, 180); } }
  const LOCK = '<span class="wdLock"><svg class="ico" viewBox="0 0 24 24"><path fill="currentColor" d="M7 10V7a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h1zm2 0h6V7a3 3 0 0 0-6 0v3z"/></svg></span>';
  function ordered() { return PLAN.map((p) => byId[p.id]).filter(Boolean); }
  function renderPanel() {
    const g = gender();
    const outfit = previewOutfit || D.equip;
    const all = ordered();
    const own = all.filter((it) => D.owned.includes(it.id)).length;
    const tabs = [{ id: 'all', name: '全部' }].concat(CATS).map((c) => {
      const list = c.id === 'all' ? all : all.filter((it) => it.cat === c.id);
      const n = list.filter((it) => D.owned.includes(it.id)).length;
      return `<button type="button" class="wdTab ${c.id === curCat ? 'on' : ''}" data-wd-cat="${c.id}">${c.name}<i>${n}/${list.length}</i></button>`;
    }).join('');
    const items = curCat === 'all' ? all : all.filter((it) => it.cat === curCat);
    const grid = items.map((it) => {
      const owned = D.owned.includes(it.id);
      const on = wearable(it) && outfit[it.cat] === it.id;
      const p = planById[it.id];
      const where = p ? `第 ${p.s + 1} 關・任務 ${p.t + 1}` : '';
      return `<button type="button" class="wdItem ${owned ? '' : 'locked'} ${on ? 'on' : ''} ${it.card ? 'isCard' : ''}" data-wd-item="${it.id}" ${owned ? '' : 'disabled'}>
        <span class="wdThumb">${owned ? iconHtml(it, g) : LOCK}</span>
        <span class="wdName">${owned ? esc(itemName(it, g)) : `${where}<br><small>完成後解鎖</small>`}</span>
        ${owned ? `<span class="wdCat">${catName(it.cat)}</span>` : ''}
        ${on ? '<span class="wdOn">已穿戴</span>' : ''}</button>`;
    }).join('');
    panel.innerHTML = `<div class="wdBox">
      <div class="wdHead"><h2><svg class="ico" viewBox="0 0 24 24"><path fill="currentColor" d="M9 5V4a3 3 0 0 1 6 0v1h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h3zm2 0h2V4a1 1 0 0 0-2 0v1zM7 11v2h10v-2H7z"/></svg> 我的背包</h2>
        <span class="wdCount">已收集 ${own} / ${TOTAL}<i class="wdProg"><b style="width:${(100 * own / TOTAL).toFixed(1)}%"></b></i></span>
        <button type="button" class="wdClose" data-wd-close aria-label="關閉">✕</button></div>
      <div class="wdBody">
        <div class="wdPreview"><div class="wdStageBg"></div><canvas class="wdChar"></canvas>${genderPicker(true)}</div>
        <div class="wdRight"><div class="wdTabs">${tabs}</div><div class="wdGrid">${grid}</div>
          <div class="wdHint">每完成一個任務就得到一件獎勵，共 ${TOTAL} 件！點選已擁有的造型即可穿戴；再點一次可脫下。收藏卡放在「收集冊」。</div></div>
      </div></div>`;
    mountChar(panel.querySelector('canvas.wdChar'));
  }
  function onPanelClick(e) {
    const t = e.target.closest('button');
    if (!t) { if (e.target === panel) closePanel(); return; }
    if (t.hasAttribute('data-wd-close')) return closePanel();
    if (t.dataset.wdGender) { D.gender = t.dataset.wdGender; save(); renderPanel(); syncHomeGender(); return; }
    if (t.dataset.wdCat) { curCat = t.dataset.wdCat; renderPanel(); return; }
    if (t.dataset.wdItem) {
      const it = byId[t.dataset.wdItem];
      if (!it || !D.owned.includes(it.id)) return;
      if (!wearable(it)) { t.classList.remove('flip'); void t.offsetWidth; t.classList.add('flip'); return; }
      if (D.equip[it.cat] === it.id) delete D.equip[it.cat]; else D.equip[it.cat] = it.id;
      save(); renderPanel(); redrawAll();
    }
  }

  // 任務完成獎勵（在答題回饋視窗內彈出；不阻礙遊戲）
  function taskRewardHtml(s, t) {
    const r = grantTask(s, t);
    if (!r) return '';
    const it = r.item; const g = gender();
    const n = D.owned.length;
    return `<div class="tReward ${r.isNew ? 'isNew' : 'old'}" data-rw="${it.id}">
      <span class="trRays" aria-hidden="true"></span>
      <span class="trIcon">${iconHtml(it, g)}</span>
      <span class="trTxt"><em>${r.isNew ? '任務獎勵！' : '已擁有'}</em><b>${esc(itemName(it, g))}</b><small>${catName(it.cat)}｜已收集 ${Math.min(n, TOTAL)} / ${TOTAL}</small></span>
      ${r.isNew && wearable(it) ? `<button type="button" class="trWear" data-wd-wear="${it.id}">穿上</button>` : ''}</div>`;
  }
  // 由回饋視窗把獎勵飛入背包
  function flyToBag(el) {
    const bag = document.getElementById('bagBtn');
    if (!el || !bag || !el.animate) return;
    const a = el.getBoundingClientRect(), b = bag.getBoundingClientRect();
    if (!a.width) return;
    const c = el.cloneNode(true); c.className = 'flyItem';
    Object.assign(c.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
    document.body.appendChild(c);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    c.animate([
      { transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1 },
      { transform: `translate(${dx * 0.45}px,${dy * 0.45 - 80}px) scale(1.15) rotate(-20deg)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${dx}px,${dy}px) scale(.25) rotate(25deg)`, opacity: 0.6 },
    ], { duration: 700, easing: 'cubic-bezier(.5,0,.6,1)' }).onfinish = () => { c.remove(); bag.classList.remove('bagPop'); void bag.offsetWidth; bag.classList.add('bagPop'); };
  }
  // 過關畫面：本關收集到的獎勵 + 角色穿上本關造型
  function rewardHtml(stageIdx) {
    const r = grantStage(stageIdx);
    if (!r) return '';
    const it = r.item; const g = gender();
    const outfit = Object.assign({}, D.equip); outfit[it.cat] = it.id;
    const id = 'rwcv' + stageIdx;
    setTimeout(() => { const cv = document.getElementById(id); if (cv) mountChar(cv, { outfit }); }, 0);
    const mine = PLAN.filter((p) => p.s === stageIdx).map((p) => byId[p.id]);
    const strip = mine.map((x, i) => `<span class="rwMini ${D.owned.includes(x.id) ? '' : 'no'}" style="--d:${(0.35 + i * 0.12).toFixed(2)}s" title="${esc(itemName(x, g))}">${D.owned.includes(x.id) ? `<img src="${iconSrc(x, g)}" alt="">` : LOCK}</span>`).join('');
    const got = mine.filter((x) => D.owned.includes(x.id)).length;
    return `<div class="reward">
      <div class="rwChar"><canvas id="${id}" class="wdChar dance"></canvas></div>
      <div class="rwInfo"><div class="rwTag">過關大獎</div>
        <div class="rwItem">${iconHtml(it, g)}<div><b>${esc(itemName(it, g))}</b><small>${catName(it.cat)}</small></div></div>
        <div class="rwStrip"><small>本關獎勵 ${got} / ${mine.length}｜背包 ${D.owned.length} / ${TOTAL}</small><div>${strip}</div></div>
        <div class="rwBtns">${wearable(it) ? `<button type="button" class="rwWear" data-wd-wear="${it.id}">立即穿上</button>` : ''}
        <button type="button" class="rwBag" data-wd-open="1">打開背包</button></div></div></div>`;
  }
  function wear(id) {
    const it = byId[id]; if (!it || !D.owned.includes(id) || !wearable(it)) return;
    D.equip[it.cat] = id; save(); redrawAll();
    document.dispatchEvent(new CustomEvent('wardrobe-change'));
  }
  function updateBadge() {
    const b = document.getElementById('bagBtn'); if (!b) return;
    let i = b.querySelector('.bagN'); if (!i) { i = document.createElement('i'); i.className = 'bagN'; b.appendChild(i); }
    i.textContent = `${D.owned.length}/${TOTAL}`;
  }

  // 主頁角色選擇
  function syncHomeGender() {
    document.querySelectorAll('[data-wd-gender]').forEach((b) => b.classList.toggle('on', b.dataset.wdGender === gender()));
    const hc = document.querySelector('#homeChar canvas'); if (hc) mountChar(hc);
    document.dispatchEvent(new CustomEvent('wardrobe-change'));
  }

  function init() {
    preload();
    const top = document.getElementById('top');
    if (top && !document.getElementById('bagBtn')) {
      const b = document.createElement('button'); b.id = 'bagBtn'; b.className = 'iconbtn'; b.type = 'button'; b.setAttribute('aria-label', '背包');
      b.innerHTML = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9 5V4a3 3 0 0 1 6 0v1h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h3zm2 0h2V4a1 1 0 0 0-2 0v1zM7 11v2h10v-2H7z"/></svg><span>背包</span>';
      b.addEventListener('click', () => openPanel());
      document.body.appendChild(b);
      updateBadge();
    }
    const card = document.querySelector('.homeCard');
    if (card && !document.getElementById('homeChar')) {
      const box = document.createElement('div'); box.id = 'homeChar';
      box.innerHTML = `<canvas class="wdChar"></canvas><div class="homeCharSide">${genderPicker(false)}<button type="button" class="homeBag" data-wd-open="1">背包／換造型</button></div>`;
      const goal = card.querySelector('.homeGoal');
      card.insertBefore(box, goal);
      mountChar(box.querySelector('canvas'));
    }
    document.addEventListener('click', (e) => {
      const t = e.target.closest('[data-wd-open],[data-wd-wear],[data-wd-gender]');
      if (!t || (panel && panel.contains(t))) return;
      if (t.hasAttribute('data-wd-open')) openPanel();
      if (t.dataset.wdWear) { wear(t.dataset.wdWear); t.textContent = '已穿上'; t.disabled = true; }
      if (t.dataset.wdGender) { D.gender = t.dataset.wdGender; save(); syncHomeGender(); }
    });
    syncHomeGender();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  // 3D 角色用：目前已穿戴（而且已擁有）的造型，換衫即時反映到遊戲內的 3D 角色
  function outfit3d() {
    const g = gender(); const o = { g, parts: {}, ids: {} };
    ['hair', 'hat', 'necklace', 'earrings', 'top', 'bottom', 'shoes', 'acc'].forEach((c) => {
      const id = D.equip[c]; const it = id && byId[id]; if (!it || !D.owned.includes(id)) return;
      o.ids[c] = id; if (it.tint || it.pat) o.parts[c] = { tint: it.tint || null, pat: it.pat || null };
    });
    o.sig = g + '|' + Object.keys(o.ids).sort().map((c) => c + '=' + o.ids[c]).join(',');
    return o;
  }
  window.Wardrobe = {
    outfit3d,
    open: openPanel, close: closePanel, rewardHtml, taskRewardHtml, grantTask, grantStage, flyToBag, rewardForTask,
    data: () => JSON.parse(JSON.stringify(D)), ITEMS, PLAN, TOTAL, drawChar, mountChar, gender, itemName, iconSrc, _imgs: imgs,
  };
})();
