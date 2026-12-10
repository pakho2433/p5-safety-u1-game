/* 角色造型／背包：純裝飾，不影響遊戲內容和規則。資料存 localStorage，自動更新後保留。 */
(function () {
  const KEY = 'p5safety-u1-wardrobe';
  const DIR = 'assets/char/';
  const CW = 720, CH = 1370, PAD = 90;
  const CATS = [
    { id: 'hair', name: '髮型' }, { id: 'hat', name: '帽子' }, { id: 'necklace', name: '頸鏈' }, { id: 'earrings', name: '耳環' },
    { id: 'top', name: '上衣' }, { id: 'bottom', name: '下衣' }, { id: 'shoes', name: '鞋' }, { id: 'acc', name: '配飾' },
  ];
  // 每關過關獎勵（第 1 關 → 第 13 關）
  const ITEMS = [
    { id: 'cap_navy', cat: 'hat', name: '海軍藍棒球帽', icon: 'icon_cap_navy', wear: 'wear_cap_navy', pos: { boy: [366, 70, 170], girl: [364, 80, 165] } },
    { id: 'necklace_star', cat: 'necklace', name: '星星頸鏈', icon: 'icon_necklace_star', layer: 'necklace' },
    { id: 'earrings_pink', cat: 'earrings', name: '粉紅寶石耳環', icon: 'icon_earrings_pink', ears: { boy: [303, 432, 172, 20], girl: [304, 423, 176, 20] } },
    { id: 'top_red', cat: 'top', name: '紅色 Polo 上衣', icon: 'icon_top_red', tint: [206, 38, 40] },
    { id: 'bottom_khaki', cat: 'bottom', name: '卡其色短褲', icon: 'icon_bottom_khaki', tint: [196, 170, 120] },
    { id: 'shoes_blue', cat: 'shoes', name: '藍色帆布鞋', icon: 'icon_shoes_blue', tint: [38, 70, 150] },
    { id: 'hat_sun', cat: 'hat', name: '米色太陽帽', icon: 'icon_hat_sun', wear: 'wear_hat_sun', pos: { boy: [366, 70, 250], girl: [364, 95, 245] } },
    { id: 'top_yellow', cat: 'top', name: '黃色 Polo 上衣', icon: 'icon_top_yellow', tint: [240, 196, 36] },
    { id: 'backpack', cat: 'acc', name: '海軍藍書包', icon: 'icon_backpack', layer: 'backpack' },
    { id: 'scarf_red', cat: 'acc', name: '紅色頸巾', icon: 'icon_scarf_red', wear: 'wear_scarf_red', pos: { boy: [366, 372, 120], girl: [364, 380, 120] } },
    { id: 'glasses', cat: 'acc', name: '圓框眼鏡', icon: 'icon_glasses', wear: 'wear_glasses', pos: { boy: [367, 222, 150], girl: [365, 252, 150] } },
    { id: 'top_stripe', cat: 'top', name: '紅白間條上衣', icon: 'icon_top_stripe', stripes: true },
    { id: 'hair2', cat: 'hair', name: '新髮型', icon: null, layer: 'hair2', hairName: { boy: '型格短髮', girl: '雙馬尾' } },
  ];
  const byId = Object.fromEntries(ITEMS.map((x) => [x.id, x]));
  const catName = (c) => (CATS.find((x) => x.id === c) || {}).name || c;
  function itemName(it, g) { return it.hairName ? it.hairName[g || 'boy'] : it.name; }

  // ---------- 儲存 ----------
  let D = { v: 1, gender: null, owned: [], equip: {}, rewarded: [] };
  function load() {
    try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d && typeof d === 'object') D = Object.assign(D, d); } catch (_) { /* ignore */ }
    D.owned = Array.isArray(D.owned) ? D.owned.filter((x) => byId[x]) : [];
    D.rewarded = Array.isArray(D.rewarded) ? D.rewarded : [];
    D.equip = D.equip && typeof D.equip === 'object' ? D.equip : {};
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (_) { /* ignore */ } }
  load();
  const gender = () => D.gender || 'boy';

  // ---------- 圖片 ----------
  const imgs = {};
  function img(name) {
    if (!imgs[name]) { const i = new Image(); i.src = DIR + name + '.webp'; imgs[name] = i; }
    return imgs[name];
  }
  function ready(i) { return i.complete && i.naturalWidth > 0; }
  let pending = 0;
  function preload() {
    const names = [];
    ['boy', 'girl'].forEach((x) => ['', '_top', '_bottom', '_shoes', '_hair2', '_backpack', '_necklace'].forEach((s) => names.push(x + s)));
    names.push('girl_hair2_erase', 'earring_l', 'earring_r', 'icon_hair2_boy', 'icon_hair2_girl');
    ITEMS.forEach((it) => { if (it.icon) names.push(it.icon); if (it.wear) names.push(it.wear); });
    names.forEach((n) => { const i = img(n); if (!ready(i)) { pending++; i.addEventListener('load', () => { pending--; redrawAll(); }, { once: true }); i.addEventListener('error', () => { pending--; }, { once: true }); } });
  }

  // 以遮罩為範圍，按原本明暗為衣服上色
  function tint(cv, maskImg, color, stripes) {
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
      let col = color;
      if (stripes) { const y = (i / 4 / CW) | 0; col = (y % 26) < 12 ? [205, 35, 40] : [245, 243, 240]; }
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
    if (!ready(base)) { base.addEventListener('load', () => redrawAll(), { once: true }); return; }
    ctx.drawImage(base, 0, 0, CW, CH);
    const eq = (cat) => (outfit[cat] && byId[outfit[cat]] && D.owned.includes(outfit[cat]) ? byId[outfit[cat]] : null);
    // 髮型
    if (eq('hair')) {
      if (g === 'girl') {
        const er = img('girl_hair2_erase');
        if (ready(er)) { ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.drawImage(er, 0, 0, CW, CH); ctx.restore(); }
      }
      drawLayer(cv, img(g + '_hair2'));
    }
    const top = eq('top'); if (top) tint(cv, img(g + '_top'), top.tint, top.stripes);
    const bot = eq('bottom'); if (bot) tint(cv, img(g + '_bottom'), bot.tint);
    const sh = eq('shoes'); if (sh) tint(cv, img(g + '_shoes'), sh.tint);
    if (outfit.acc === 'backpack' && D.owned.includes('backpack')) drawLayer(cv, img(g + '_backpack'));
    if (eq('necklace')) drawLayer(cv, img(g + '_necklace'));
    // 配飾（頸巾／眼鏡）在頸鏈之上
    const acc = eq('acc');
    if (acc && acc.wear && acc.id !== 'glasses') place(cv, img(acc.wear), acc.pos[g]);
    const ear = eq('earrings');
    if (ear) {
      const e = ear.ears[g];
      [img('earring_l'), img('earring_r')].forEach((p, j) => {
        if (!ready(p)) return;
        const s = e[3] / Math.max(p.naturalWidth, p.naturalHeight);
        const w = p.naturalWidth * s, h = p.naturalHeight * s;
        ctx.drawImage(p, e[j] - w / 2, PAD + e[2], w, h);
      });
    }
    const gl = eq('acc');
    if (gl && gl.id === 'glasses') place(cv, img(gl.wear), gl.pos[g]);
    const hat = eq('hat'); if (hat) place(cv, img(hat.wear), hat.pos[g]);
  }
  const views = new Set();
  function redrawAll() { views.forEach((v) => { if (v.isConnected) drawChar(v.cv, v.outfit, v.g); else views.delete(v); }); }
  function mountChar(cv, opts) { const v = { cv, outfit: opts && opts.outfit, g: opts && opts.g }; views.add(v); drawChar(cv, v.outfit, v.g); return v; }

  // ---------- 獎勵 ----------
  function rewardForStage(stageIdx) { return ITEMS[stageIdx] || null; }
  function grantStage(stageIdx) {
    const it = rewardForStage(stageIdx);
    if (!it) return null;
    const isNew = !D.owned.includes(it.id);
    if (isNew) D.owned.push(it.id);
    if (!D.rewarded.includes(stageIdx)) D.rewarded.push(stageIdx);
    save();
    return { item: it, isNew };
  }

  // ---------- 介面 ----------
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let panel = null, curCat = 'hat', previewOutfit = null;
  function iconHtml(it, g) {
    if (it.layer === 'hair2') return `<img class="wdIcon" src="${DIR}icon_hair2_${g || gender()}.webp" alt="">`;
    return `<img class="wdIcon" src="${DIR}${it.icon}.webp" alt="">`;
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
  function renderPanel() {
    const g = gender();
    const outfit = previewOutfit || D.equip;
    const tabs = CATS.map((c) => {
      const n = ITEMS.filter((it) => it.cat === c.id && D.owned.includes(it.id)).length;
      return `<button type="button" class="wdTab ${c.id === curCat ? 'on' : ''}" data-wd-cat="${c.id}">${c.name}${n ? `<i>${n}</i>` : ''}</button>`;
    }).join('');
    const items = ITEMS.filter((it) => it.cat === curCat);
    const grid = items.map((it) => {
      const owned = D.owned.includes(it.id);
      const on = outfit[it.cat] === it.id;
      const stage = ITEMS.indexOf(it) + 1;
      return `<button type="button" class="wdItem ${owned ? '' : 'locked'} ${on ? 'on' : ''}" data-wd-item="${it.id}" ${owned ? '' : 'disabled'}>
        <span class="wdThumb">${owned ? iconHtml(it, g) : `<span class="wdLock"><svg class="ico" viewBox="0 0 24 24"><path fill="currentColor" d="M7 10V7a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h1zm2 0h6V7a3 3 0 0 0-6 0v3z"/></svg></span>`}</span>
        <span class="wdName">${owned ? esc(itemName(it, g)) : `第 ${stage} 關獎勵`}</span>
        ${on ? '<span class="wdOn">已穿戴</span>' : ''}</button>`;
    }).join('');
    panel.innerHTML = `<div class="wdBox">
      <div class="wdHead"><h2><svg class="ico" viewBox="0 0 24 24"><path fill="currentColor" d="M9 5V4a3 3 0 0 1 6 0v1h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h3zm2 0h2V4a1 1 0 0 0-2 0v1zM7 11v2h10v-2H7z"/></svg> 我的背包</h2>
        <span class="wdCount">已收集 ${D.owned.length} / ${ITEMS.length}</span>
        <button type="button" class="wdClose" data-wd-close aria-label="關閉">✕</button></div>
      <div class="wdBody">
        <div class="wdPreview"><div class="wdStageBg"></div><canvas class="wdChar"></canvas>${genderPicker(true)}</div>
        <div class="wdRight"><div class="wdTabs">${tabs}</div><div class="wdGrid">${grid}</div>
          <div class="wdHint">點選已擁有的物品即可穿戴；再點一次可脫下。每過一關可得到一件新造型！</div></div>
      </div></div>`;
    const cv = panel.querySelector('canvas.wdChar');
    mountChar(cv);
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
      if (D.equip[it.cat] === it.id) delete D.equip[it.cat]; else D.equip[it.cat] = it.id;
      save(); renderPanel();
    }
  }

  // 過關獎勵彈窗內容
  function rewardHtml(stageIdx) {
    const r = grantStage(stageIdx);
    if (!r) return '';
    const it = r.item; const g = gender();
    const outfit = Object.assign({}, D.equip); outfit[it.cat] = it.id;
    const id = 'rwcv' + stageIdx;
    setTimeout(() => { const cv = document.getElementById(id); if (cv) mountChar(cv, { outfit }); }, 0);
    return `<div class="reward">
      <div class="rwChar"><canvas id="${id}" class="wdChar"></canvas></div>
      <div class="rwInfo"><div class="rwTag">${r.isNew ? '新造型獎勵' : '已擁有的造型'}</div>
        <div class="rwItem">${iconHtml(it, g)}<div><b>${esc(itemName(it, g))}</b><small>${catName(it.cat)}</small></div></div>
        <button type="button" class="rwWear" data-wd-wear="${it.id}">立即穿上</button>
        <button type="button" class="rwBag" data-wd-open="1">打開背包</button></div></div>`;
  }
  function wear(id) {
    const it = byId[id]; if (!it || !D.owned.includes(id)) return;
    D.equip[it.cat] = id; save();
  }

  // 主頁角色選擇
  function syncHomeGender() {
    document.querySelectorAll('[data-wd-gender]').forEach((b) => b.classList.toggle('on', b.dataset.wdGender === gender()));
    const hc = document.querySelector('#homeChar canvas'); if (hc) mountChar(hc);
  }

  function init() {
    preload();
    // 標題列背包按鈕
    const top = document.getElementById('top');
    if (top && !document.getElementById('bagBtn')) {
      const b = document.createElement('button'); b.id = 'bagBtn'; b.className = 'iconbtn'; b.type = 'button'; b.setAttribute('aria-label', '背包');
      b.innerHTML = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9 5V4a3 3 0 0 1 6 0v1h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h3zm2 0h2V4a1 1 0 0 0-2 0v1zM7 11v2h10v-2H7z"/></svg><span>背包</span>';
      b.addEventListener('click', () => openPanel());
      document.body.appendChild(b);
    }
    // 主頁：角色預覽 + 男女選擇 + 背包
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

  window.Wardrobe = { open: openPanel, close: closePanel, rewardHtml, grantStage, data: () => JSON.parse(JSON.stringify(D)), ITEMS, drawChar, _imgs: imgs };
})();
