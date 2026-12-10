// 全部題目內容 —— 只取自 P5 人文科 五上《處變不驚》單元一 課本 p.4–20 及 作業 p.2–5（教師答案）。
// 每題 src 標示出處。詳見 /workspace/p5-humanities-u1/CONTENT.md
(() => {
  const B = (p) => `課本第${p}頁`, W = (p) => `作業第${p}頁`;
  window.GAME_CONTENT = [
  // ───────── 第1課 ─────────
  { id: 'kitchen', name: '廚房急救站', icon: '🍳', scene: 'kitchen', lesson: '第1課', tasks: [
    { t: 'spot', src: B('4') + '・' + B('11'), q: '找出會令人燙傷或燒傷的危險！', items: [
      { e: '🍲', x: 30, y: 52, s: 9, steam: 1, target: 1, name: '燙熱的煲', tip: '不應接觸燙熱的東西' },
      { e: '🔥', x: 74, y: 60, s: 9, target: 1, name: '猛烈的爐火', tip: '要安全用火，以免燙傷和燒傷' },
      { e: '🍎', x: 52, y: 62, s: 6, name: '蘋果' },
      { e: '🥛', x: 88, y: 38, s: 6, name: '杯' },
      { e: '🧸', x: 10, y: 74, s: 7, name: '公仔' } ] },
    { t: 'tf', src: B('4'), pic: '🚰✋', q: '輕微燙傷：用清水沖洗受傷部位10分鐘以上，或直至減輕痛楚。', ans: true },
    { t: 'tf', src: B('4') + '・' + W('3'), pic: '✋💪', q: '輕微燙傷：用手大力按摩受傷部位。', ans: false, why: '正確步驟：立即用清水沖洗 → 用消毒敷料遮蓋' },
    { t: 'hold', src: B('4'), kind: 'water', q: '按住水龍頭，用清水沖洗受傷部位10分鐘以上！', goal: 10, unit: '分鐘' },
    { t: 'order', src: W('3'), q: '輕微燙傷或燒傷：依次序排好！', steps: ['立即用清水沖洗受傷部位', '用消毒敷料遮蓋受傷部位'], decoys: ['用手大力按摩受傷部位'] },
    { t: 'mcq', src: B('4'), pic: '🩹📅', q: '急救後，要每天檢查傷口。如傷勢惡化或很久仍未癒合，要……', opts: ['及時求醫', '用手大力按摩受傷部位', '把受傷部位托起來', '用口呼吸'], ans: 0 },
    { t: 'mcq', src: W('2'), pic: '⛑️', q: '急救的目的是防止傷勢＿＿。', opts: ['惡化', '復原', '腫脹', '痛楚'], ans: 0 },
    { t: 'mcq', src: W('2') + '・' + B('11'), pic: '🏥', q: '如果傷者情況嚴重，應該立刻看醫生或召喚＿＿送院治理。', opts: ['救護車', '校車', '小巴', '港鐵'], ans: 0 } ] },

  { id: 'nose', name: '流鼻血救援隊', icon: '🏀', scene: 'court', lesson: '第1課', tasks: [
    { t: 'spot', src: B('5'), q: '小偵探：找出3個可能令人流鼻血的線索！', items: [
      { e: '📺', x: 16, y: 34, s: 9, target: 1, label: '今日天氣乾燥……', name: '天氣乾燥', tip: '天氣乾燥（相對濕度30%）' },
      { e: '🏀', x: 50, y: 40, s: 8, target: 1, name: '被籃球撞到', tip: '打籃球時被籃球撞到' },
      { e: '🤏', x: 82, y: 50, s: 8, target: 1, label: '👃', name: '挖鼻', tip: '挖鼻' },
      { e: '🧢', x: 34, y: 76, s: 6, name: '帽子' },
      { e: '💧', x: 66, y: 76, s: 6, name: '水樽' } ] },
    { t: 'order', src: B('5'), q: '流鼻血時應該怎樣做？依次序排好！', steps: ['保持冷靜，坐下，頭微俯，身體微向前傾，用口呼吸，然後捏住鼻骨下柔軟的部分', '用另一隻手解鬆緊束衣物', '繼續捏住鼻骨下柔軟的部分10分鐘'] },
    { t: 'hold', src: B('5'), kind: 'nose', q: '按住鼻子！繼續捏住鼻骨下柔軟的部分10分鐘！', goal: 10, unit: '分鐘' },
    { t: 'mcq', src: W('2'), pic: '🧒', q: '流鼻血時應讓＿＿微俯，身體微向前傾。', opts: ['頭', '身體', '手', '口'], ans: 0 },
    { t: 'mcq', src: W('2'), pic: '👃', q: '流鼻血時，要捏住鼻骨下的＿＿部分。', opts: ['柔軟', '受傷', '緊束', '燙熱'], ans: 0 },
    { t: 'tf', src: B('5'), pic: '😮', q: '流鼻血時，要用口呼吸。', ans: true } ] },

  { id: 'firstaid', name: '急救箱大配對', icon: '🩹', scene: 'clinic', lesson: '第1課', tasks: [
    { t: 'spot', src: B('7'), q: '處理傷口前，應先戴上甚麼？', items: [
      { e: '🧤', x: 22, y: 55, s: 9, target: 1, name: '用後即棄的膠手套', tip: '避免用手直接接觸傷口或血液' },
      { e: '🧊', x: 44, y: 58, s: 8, name: '冰塊' },
      { e: '🩹', x: 64, y: 58, s: 8, name: '消毒膠布' },
      { e: '🧴', x: 84, y: 55, s: 8, name: '消毒藥水' } ] },
    { t: 'sort', src: B('7') + '・' + W('2-3'), q: '這個急救步驟用於哪種傷患？', bins: [{ n: '撞傷', e: '💥' }, { n: '扭傷', e: '🦶' }, { n: '擦傷或輕微割傷', e: '🩸' }], cards: [
      ['檢查受傷部位，如有紅、腫、痛、熱的徵狀，用冷敷', 0], ['把受傷部位托起來', 1], ['把受傷部位墊高', 1],
      ['用清水洗傷口', 2], ['用消毒藥水清洗傷口', 2], ['貼上消毒膠布', 2] ] },
    { t: 'order', src: B('7'), q: '動手做冰袋，冷敷受傷部位！', steps: ['把冰塊放進膠袋', '用毛巾包着膠袋', '冷敷受傷部位，減輕腫脹和痛楚'] },
    { t: 'order', src: W('3'), q: '擦傷或輕微割傷：依次序排好！', steps: ['用清水或消毒藥水清洗傷口', '在傷口貼上消毒膠布'], decoys: ['用手大力按摩受傷部位'] },
    { t: 'order', src: W('3'), q: '扭傷：依次序排好！', steps: ['把受傷部位墊高', '用毛巾包着冰袋，冷敷受傷部位'], decoys: ['立即用清水沖洗受傷部位'] },
    { t: 'mcq', src: W('2'), pic: '🦵', q: '撞傷時，如發現受傷部位有紅、腫、痛、熱的徵狀，可進行＿＿。', opts: ['冷敷', '按摩', '熱身', '拉筋'], ans: 0 } ] },

  { id: 'detective', name: '小偵探：意外在哪裏？', icon: '🔍', scene: 'home', lesson: '第1課', tasks: [
    { t: 'spot', src: B('6') + '・' + B('11'), scene: 'desk', q: '圖①：找出容易發生意外的地方！', items: [
      { e: '🔪', x: 52, y: 52, s: 9, rot: 200, target: 1, name: '𠝹刀刀口向着手', tip: '要正確和安全地使用利器，以免被割傷' },
      { e: '📏', x: 26, y: 66, s: 7, name: '間尺' }, { e: '📚', x: 12, y: 40, s: 8, name: '書' }, { e: '🦢', x: 80, y: 46, s: 7, name: '摺紙' } ] },
    { t: 'spot', src: B('6'), scene: 'living', q: '圖②：找出容易發生意外的地方！', items: [
      { e: '📱', x: 38, y: 46, s: 8, target: 1, label: '邊走邊看', name: '邊走路邊看平板電腦', tip: '我們平日要留意四周環境，免生意外' },
      { e: '🛋️', x: 74, y: 52, s: 11, name: '梳化' }, { e: '🪴', x: 10, y: 50, s: 8, name: '盆栽' }, { e: '💡', x: 88, y: 26, s: 7, name: '燈' } ] },
    { t: 'spot', src: B('6'), scene: 'park', q: '圖④：找出容易發生意外的地方！', items: [
      { e: '🤸', x: 46, y: 46, s: 10, target: 1, label: '跳樓梯，應該沒事吧！', name: '從樓梯跳下', tip: '我們平日要留意四周環境，免生意外' },
      { e: '🌳', x: 12, y: 40, s: 11, name: '樹' }, { e: '🪑', x: 84, y: 58, s: 8, name: '長椅' }, { e: '🌼', x: 70, y: 80, s: 6, name: '花' } ] },
    { t: 'tf', src: W('2'), pic: '⚽🧒🥤', say: '踢完球要補充水分。', q: '圖中的人有注意安全嗎？', ans: true },
    { t: 'tf', src: W('2'), pic: '🏬🏃‍♂️🏃‍♀️', say: '我一定會捉到你的！', q: '在商場追逐，有注意安全嗎？', ans: false },
    { t: 'multi', src: W('2'), pic: '🏬🏃‍♂️🏃‍♀️', q: '在商場追逐，可能造成甚麼傷害？（答案可多於一個）', opts: ['燙傷', '撞傷', '流鼻血'], ans: [1, 2] },
    { t: 'tf', src: W('2'), pic: '🧪♨️👦', q: '在實驗室這樣倒熱水，有注意安全嗎？', ans: false },
    { t: 'multi', src: W('2'), pic: '🧪♨️👦', q: '在實驗室倒熱水不小心，可能造成甚麼傷害？', opts: ['流鼻血', '燙傷', '擦傷'], ans: [1] },
    { t: 'tf', src: W('2'), pic: '✂️👦👦', say: '把剪刀借給我吧！', q: '刀尖向着別人遞剪刀，有注意安全嗎？', ans: false },
    { t: 'multi', src: W('2'), pic: '✂️👦👦', q: '刀尖向着別人遞剪刀，可能造成甚麼傷害？', opts: ['燙傷', '扭傷', '割傷'], ans: [2] } ] },

  { id: 'pe', name: '體育課安全', icon: '🏃', scene: 'court', lesson: '第1課', tasks: [
    { t: 'mcq', src: B('8'), pic: '👞🧑‍🏫', say: '老師，我穿錯了皮鞋，可以上體育課嗎？', q: '為甚麼老師不准永健上體育課？', opts: ['穿着不合適的鞋子做運動容易受傷', '他運動前沒有做熱身', '他有點頭暈', '他沒有補充水分'], ans: 0 },
    { t: 'mcq', src: B('8'), pic: '🙆‍♀️🙆‍♂️', q: '運動前做好＿＿，可以減低受傷的機會。', opts: ['熱身', '拉筋', '休息', '冷敷'], ans: 0 },
    { t: 'hold', src: B('8') + '・' + W('2'), kind: 'warm', q: '跟老師一起做熱身！快速連按！', goal: 12, unit: '下' },
    { t: 'tf', src: B('8') + '・' + B('11'), pic: '😵‍💫🧑‍🏫', say: '老師，我有點頭暈……', q: 'A同學運動時感到不適，立即停止並告訴老師，做得對嗎？', ans: true },
    { t: 'tf', src: B('8'), pic: '🏓🧑‍🏫', q: '老師講解時，同學可以先開始練習。', ans: false, why: '老師：「同學們，聽完講解後才可以開始練習。」' },
    { t: 'sort', src: B('9') + '・' + B('11'), q: '運動後，同學的想法正確嗎？', bins: [{ n: '正確', e: '✅' }, { n: '不正確', e: '❌' }], cards: [
      ['成康：「我要補充水分，以免脫水。」', 0], ['思雅：「運動後要拉筋。」', 0], ['琪琪：「我很累，我要立即坐下來休息。」', 1] ] },
    { t: 'mcq', src: W('2'), pic: '🧘', q: '運動後，要做＿＿運動。', opts: ['緩和', '熱身', '練習', '冷敷'], ans: 0 },
    { t: 'mcq', src: B('11'), pic: '🏃‍♀️', q: '運動時要＿＿，如果感到不適，應該立即停止。', opts: ['量力而為', '大力按摩', '分心', '逆流行走'], ans: 0 } ] },

  { id: 'traffic', name: '交通安全大街', icon: '🚦', scene: 'street', lesson: '第1課', tasks: [
    { t: 'cross', src: W('3') + '・' + B('11'), q: '等行人過路燈的「綠色人像」亮起，才按「過馬路」！', rounds: 3 },
    { t: 'spot', src: B('11') + '・' + W('3'), scene: 'road', q: '應該在哪裏過馬路？', items: [
      { e: '🦓', x: 30, y: 62, s: 9, target: 1, label: '行人過路處', name: '行人過路設施', tip: '過馬路時，應該使用行人過路設施' },
      { e: '🚧', x: 72, y: 62, s: 9, label: '車輛中間', name: '在車輛中間橫過馬路' } ] },
    { t: 'sort', src: B('10') + '・' + B('11'), q: '乘坐交通工具，要注意甚麼？', bins: [{ n: '繫上安全帶', e: '🔒' }, { n: '站立時緊握扶手', e: '✊' }], cards: [
      ['🚌 坐校車', 0], ['🚇 在港鐵車廂內站立', 1], ['🚌 在巴士車廂內站立', 1] ] },
    { t: 'multi', src: W('3'), pic: '🚌🚏', q: '乘坐巴士時，乘客應該注意哪些安全事項？（答案可多於一個）', opts: ['排隊有序上下車', '在車廂內站立時緊握扶手', '在車廂內的梯間站立'], ans: [0, 1] },
    { t: 'multi', src: W('3'), pic: '🚸🚦', q: '過馬路時，行人應該遵守哪些交通規則？（答案可多於一個）', opts: ['行人過路燈的「綠色人像」亮起才過馬路', '沒有執法人員在場，不用遵守交通燈號', '使用行人過路設施橫過馬路'], ans: [0, 2] },
    { t: 'mcq', src: B('10'), pic: '👮📰', q: '「警方打擊行人違規」報道中，以下哪個是違例行為？', opts: ['不遵守交通燈號過馬路', '繫上安全帶', '站立時緊握扶手', '排隊有序上下車'], ans: 0 },
    { t: 'tf', src: B('10'), pic: '💰📜', q: '根據法例，違例行人可被罰款2000元。', ans: true },
    { t: 'mcq', src: W('2') + '・' + B('11'), pic: '🚶', q: '走路時不要＿＿，必須提高警覺。', opts: ['分心', '冷靜', '熱身', '緊握扶手'], ans: 0 },
    { t: 'tf', src: B('11'), pic: '🚐🔒', q: '乘搭交通工具時，如座位上已裝設安全帶，便應該佩戴。', ans: true } ] },

  // ───────── 第2課 ─────────
  { id: 'fire', name: '火警大廈', icon: '🔥', scene: 'building', lesson: '第2課', tasks: [
    { t: 'spot', src: B('12') + '・' + B('20'), scene: 'building', q: '找出大廈中引致火警或阻礙逃生的危機！', items: [
      { e: '🔌', x: 17, y: 22, s: 8, target: 1, label: '⚡', name: '插滿插頭的拖板', tip: '要小心使用電器' },
      { e: '🔥', x: 17, y: 52, s: 8, target: 1, name: '用打火機燒紙', tip: '要安全用火' },
      { e: '🍲', x: 17, y: 80, s: 8, steam: 1, target: 1, name: '無人看管的爐具', tip: '要小心使用爐具' },
      { e: '📦', x: 72, y: 52, s: 8, target: 1, name: '走廊堆放雜物', tip: '確保住處的走火通道暢通' },
      { e: '🧯', x: 60, y: 22, s: 7, label: '滅火筒', name: '滅火筒' },
      { e: '🔔', x: 46, y: 50, s: 6, name: '火警鐘' },
      { e: '🚪', x: 86, y: 80, s: 8, label: '防煙門（關上）', name: '關上的防煙門' } ] },
    { t: 'spot', src: B('13'), q: '找出3種滅火設備！', items: [
      { e: '🧯', x: 16, y: 50, s: 9, target: 1, label: '滅火筒', name: '滅火筒' },
      { e: '🟥', x: 40, y: 50, s: 9, target: 1, label: '滅火氈', name: '滅火氈' },
      { e: '🪣', x: 64, y: 50, s: 9, target: 1, label: '沙桶', name: '沙桶' },
      { e: '🔌', x: 86, y: 34, s: 7, name: '拖板' }, { e: '📦', x: 86, y: 72, s: 7, name: '紙箱' } ] },
    { t: 'multi', src: W('5'), pic: '🏢🚪', q: '我們應該怎樣做好火警逃生的準備？（答案可多於一個）', opts: ['緊鎖天台出口門', '保持防煙門打開', '保持走火通道暢通', '熟悉逃生路線'], ans: [2, 3] },
    { t: 'sort', src: B('13'), q: '這是「八樓：留在家中」還是「五樓：離家逃生」？', bins: [{ n: '八樓：留在家中', e: '🏠' }, { n: '五樓：離家逃生', e: '🏃' }], cards: [
      ['八樓的走廊已經滿佈濃煙', 0], ['火勢還未波及樓下', 1], ['用膠紙和濕毛巾密封門邊的縫隙', 0], ['致電999，報告你被困的位置', 0],
      ['懸掛被單或揮動毛巾，讓消防員知道你的位置', 0], ['利用最近的樓梯逃生，不要使用升降機', 1], ['用濕毛巾掩着口鼻，伏地爬行', 1] ] },
    { t: 'fill', src: B('13'), pic: '🌫️🧎', q: '伏地爬行，因為接近地面比較＿＿。', opts: ['少煙', '多煙'], ans: 0 },
    { t: 'hold', src: B('13'), kind: 'crawl', q: '用濕毛巾掩着口鼻，伏地爬行到樓梯！連按前進！', goal: 12, unit: '步' },
    { t: 'mcq', src: B('13'), pic: '🌫️☠️', q: '為甚麼吸入濃煙往往是火警致命的主要原因？', opts: ['濃煙的溫度很高，也含有大量有毒氣體', '濃煙會產生火花，引發爆炸', '濃煙令人流鼻血', '濃煙令人扭傷'], ans: 0 },
    { t: 'order', src: B('13'), sentence: '熟悉住處的＿＿通道和＿＿路線。遇上火警時，要保持＿＿。', q: '按次序填入小總結的空格！', steps: ['走火', '逃生', '冷靜'], decoys: ['擁擠'] } ] },

  { id: 'gas', name: '氣體泄漏危機', icon: '💨', scene: 'kitchen', lesson: '第2課', tasks: [
    { t: 'spot', src: B('14'), scene: 'gas', q: '有刺鼻的氣味！只可以按安全的做法！', items: [
      { e: '🪟', x: 20, y: 30, s: 10, target: 1, label: '打開窗戶', name: '打開窗戶', tip: '打開窗戶，讓氣體消散' },
      { e: '🔧', x: 42, y: 56, s: 8, target: 1, label: '供氣總掣', name: '關掉供氣總掣', tip: '如果情況許可，關掉供氣總掣，截斷氣體供應' },
      { e: '💡', x: 66, y: 28, s: 8, label: '燈掣', name: '開關燈掣', tip: '切勿開關任何電器或電掣，會產生火花，引發爆炸' },
      { e: '🔔', x: 86, y: 44, s: 7, label: '門鈴', name: '按門鈴', tip: '切勿開關任何電器或電掣，會產生火花，引發爆炸' },
      { e: '📱', x: 70, y: 70, s: 7, label: '電話', name: '在現場使用電話', tip: '切勿在現場使用電話，會產生火花，引發爆炸' } ] },
    { t: 'order', src: B('14'), q: '懷疑氣體泄漏：依次序排好！', steps: ['打開窗戶，讓氣體消散；如果情況許可，關掉供氣總掣', '拍門通知鄰居盡快離開', '到達安全的地方後，才報警求助'] },
    { t: 'sort', src: W('4'), q: '這是應對火警，還是應對氣體泄漏的方法？', bins: [{ n: '應對火警', e: '🔥' }, { n: '應對氣體泄漏', e: '💨' }], cards: [
      ['🚪🧣 用毛巾塞住門縫', 0], ['🗣️「先離開大廈再打吧！」', 1], ['🔧「快關掉！」', 1], ['🧎🌫️ 掩着口鼻伏地爬行', 0] ] },
    { t: 'fill', src: B('14'), pic: '💡🚫', q: '懷疑氣體泄漏時，＿＿開關任何電器或電掣，以免產生火花。', opts: ['不要', '要'], ans: 0 },
    { t: 'tf', src: B('20'), pic: '🔥🧑‍🔧', q: '我們要小心使用燃氣設施，並定期請合資格人員檢查。', ans: true } ] },

  { id: 'shock', name: '觸電救援', icon: '⚡', scene: 'home', lesson: '第2課', tasks: [
    { t: 'spot', src: B('14'), scene: 'shock', q: '救人前先保護自己！選出3樣裝備！', items: [
      { e: '🧤', x: 18, y: 50, s: 9, target: 1, label: '膠手套', name: '戴上膠手套' },
      { e: '🟦', x: 38, y: 64, s: 9, target: 1, label: '膠墊', name: '踏在膠墊上' },
      { e: '🪵', x: 58, y: 50, s: 9, target: 1, label: '膠棒或木棒', name: '用膠棒或木棒把傷者跟電源分開' },
      { e: '🧊', x: 78, y: 40, s: 7, name: '冰塊' }, { e: '🩹', x: 82, y: 72, s: 7, name: '消毒膠布' } ] },
    { t: 'order', src: B('14'), q: '遇到有人觸電：依次序排好！', steps: ['關掉電源', '戴上膠手套、踏在膠墊上，用膠棒或木棒把傷者跟電源分開', '盡快致電999求助'] },
    { t: 'tf', src: W('4'), pic: '⚡🪵', q: '當有人觸電時，我們可以在確保自身安全的情況下，用膠棒把傷者和電源分開。', ans: true },
    { t: 'fill', src: B('14'), pic: '📞', q: '遇到有人觸電，要盡快致電＿＿求助。', opts: ['999', '1823'], ans: 0 },
    { t: 'tf', src: B('20'), pic: '⚡☠️', q: '觸電意外可以致命，我們須安全用電，避免觸電。', ans: true } ] },

  { id: 'mall', name: '商場與搬重物', icon: '📦', scene: 'mall', lesson: '第2課', tasks: [
    { t: 'spot', src: W('2') + '・' + B('15'), q: '商場中，誰沒有注意安全？', items: [
      { e: '🏃‍♂️', x: 40, y: 56, s: 10, target: 1, label: '我一定會捉到你的！', name: '在商場追逐', tip: '在商場追逐，可能會撞傷或流鼻血' },
      { e: '🛍️', x: 14, y: 66, s: 8, name: '購物袋' }, { e: '🪴', x: 88, y: 60, s: 8, name: '盆栽' }, { e: '🧸', x: 66, y: 34, s: 7, name: '玩具店' } ] },
    { t: 'pick2', src: B('15') + '・' + W('4'), q: '智仁的爸爸應該用哪個方法提起重物？', opts: [{ e: '🏋️', n: '方法一', d: '蹲下，腰背挺直，用腿力提起重物' }, { e: '🙇', n: '方法二', d: '彎腰拱背，雙手提起重物' }], ans: 0 },
    { t: 'order', src: B('15'), q: '方法一：依次序排好！', steps: ['蹲下，腰背挺直，保持身體平衡', '用腿力提起重物，重物盡量貼近身體，慢慢站起'], decoys: ['彎腰拱背，用手伸向重物'] },
    { t: 'fix', src: W('4'), q: '這句有錯！先圈出錯字，再改正。', tokens: ['提起重物時', '要保持', '腰背', '彎曲', '，以維持', '身體平衡。'], wrong: 3, reps: ['挺直', '拱背'], rep: 0 },
    { t: 'tf', src: B('15'), pic: '📦🙌', q: '放下重物時，未放穩重物前，千萬不要突然放手，以免壓傷自己和別人。', ans: true } ] },

  { id: 'escalator', name: '扶手電梯飛行棋', icon: '🛗', scene: 'board', lesson: '第2課', tasks: [
    { t: 'board', src: B('16') + '・' + B('20') + '・' + W('4'), q: '擲骰子前進！停在圖畫格要判斷對錯，到終點25！', size: 25, jumps: { 14: 7, 18: 22 },
      qs: { 3: 0, 4: 1, 5: 2, 6: 3, 9: 4, 10: 5, 12: 6, 15: 2, 17: 3, 20: 1, 21: 5, 23: 0 },
      stmts: [
        ['使用扶手電梯時，要緊握扶手。', true, B('20')],
        ['使用扶手電梯時，應該在梯級的黃線內站好。', true, B('20')],
        ['乘坐升降機時，可以用手擋着升降機門。', false, B('20')],
        ['用手擋着升降機門可能會遭夾傷，也有可能導致升降機故障。', true, W('4')],
        ['乘坐升降機時，不應強行打開升降機門。', true, B('20')],
        ['使用扶手電梯時，應該在梯級的黃線外站好。', false, W('4')],
        ['我們要正確使用扶手電梯和升降機，免生意外。', true, B('20')] ] },
    { t: 'fix', src: W('4'), q: '這句有錯！先圈出錯字，再改正。', tokens: ['使用扶手電梯時，', '應該在', '梯級的', '黃線', '外', '站好。'], wrong: 4, reps: ['內', '上'], rep: 0 } ] },

  { id: 'crowd', name: '大型活動齊安全', icon: '🎆', scene: 'crowd', lesson: '第2課', tasks: [
    { t: 'tf', src: B('17') + '・' + B('20'), pic: '👨‍👧🚪', say: '讓我先找找場館的緊急出口位置。', q: '參與活動前，這個做法正確嗎？', ans: true },
    { t: 'tf', src: B('17') + '・' + B('20'), pic: '👨‍👩‍👦🏮', say: '如果我們失散，就在入口位置會合吧！', q: '參與活動前，這個做法正確嗎？', ans: true },
    { t: 'spot', src: W('5') + '・' + B('20'), scene: 'hall', q: '進入展覽廳後，先找出緊急出口！', items: [
      { e: '🏃', x: 80, y: 22, s: 8, target: 1, label: '緊急出口', name: '緊急出口', exit: 1, tip: '預先瞭解場地的緊急出口位置' },
      { e: '📚', x: 22, y: 30, s: 8, label: '書展', name: '書展' }, { e: '🎈', x: 50, y: 24, s: 7, name: '氣球' }, { e: '🏮', x: 36, y: 70, s: 7, name: '燈籠' } ] },
    { t: 'spot', src: B('17'), scene: 'queue', q: '前面人很多！跟着警員的指示走！', items: [
      { e: '👮', x: 74, y: 46, s: 10, target: 1, label: '請往這邊排隊', name: '聽從警察的指示排隊', tip: '要聽從警察的指示' },
      { e: '👥', x: 30, y: 46, s: 12, label: '人多擠迫', name: '走到人多擠迫的地方', tip: '要避免到過分擁擠的地方' } ] },
    { t: 'mcq', src: W('5'), pic: '🧢👧', q: '文軒和詩慧到達展覽場館後，應先找找場館的＿＿位置。', opts: ['緊急出口', '醫療室', '快遞中心', '升降機'], ans: 0 },
    { t: 'mcq', src: W('5'), pic: '👧❓', say: '文軒到哪裏去了？', q: '詩慧與文軒失散了，她應該怎樣做？', opts: ['依照約定，前往入口位置與文軒會合', '獨自離開', '在人多的地方逆流行走', '走到人多擠迫的地方'], ans: 0 },
    { t: 'tf', src: W('4'), pic: '👥👥👥', q: '參與大型活動時，避免走到人多擠迫的地方。', ans: true },
    { t: 'mcq', src: B('17'), pic: '🕵️', q: '在活動中發現可疑人士，要立即向誰舉報？', opts: ['當值的警員或保安', '醫院的醫生和護士', '香港消防處的救護員', '防止虐待兒童會'], ans: 0 },
    { t: 'order', src: B('17') + '・' + B('20'), sentence: '活動前要先瞭解＿＿安排。活動時，要時刻提高＿＿，也要聽從警察的＿＿。', q: '按次序填入小總結的空格！', steps: ['緊急出口', '警覺', '指示'], decoys: ['會合'] } ] },

  { id: 'help', name: '緊急求助中心', icon: '🚑', scene: 'phone', lesson: '第2課', tasks: [
    { t: 'multi', src: W('5'), pic: '🚑', q: '以下哪些情況需要召喚救護車？（答案可多於一個）', opts: ['發生嚴重交通意外', '煮食時手背被濺起的油燙傷', '撞到膝蓋，出現瘀傷', '有人昏迷不省'], ans: [0, 3] },
    { t: 'order', src: B('18'), q: '模擬報警求助：按次序告訴接線員！', phone: 1, steps: ['發生了甚麼事？', '意外在哪裏發生？', '有沒有人受傷？傷勢嚴重嗎？', '你的姓名和聯絡電話是甚麼？'] },
    { t: 'sort', src: B('19') + '・' + B('20'), q: '這些人員會提供甚麼協助？', bins: [{ n: '警員', e: '👮' }, { n: '救護員', e: '🚑' }, { n: '消防員', e: '🧑‍🚒' }, { n: '醫生和護士', e: '🧑‍⚕️' }], cards: [
      ['救出傷者', 2], ['即時為傷者急救', 1], ['調查事故原因', 0], ['治療傷者', 3], ['在現場維持秩序', 0], ['阻止暴力事件發生', 0] ] },
    { t: 'mcq', src: W('5'), pic: '🏥❓', q: '以下哪個不是提供緊急救援服務的機構？', opts: ['防止虐待兒童會', '民眾安全服務隊', '醫療輔助隊', '香港聖約翰救護機構'], ans: 0 },
    { t: 'mcq', src: B('18'), pic: '👮📢', q: '萬一遇上暴力事件，應時刻緊記甚麼？', opts: ['閃、避、求', '識滅火、識自救和識逃生', '紅、腫、痛、熱', '量力而為'], ans: 0 },
    { t: 'mcq', src: B('18'), pic: '📲🆘', q: '「HKSOS」手機應用程式，讓使用者一鍵直達哪裏求助？', opts: ['999報案中心', '醫療室', '防止虐待兒童會', '快遞中心'], ans: 0 },
    { t: 'tf', src: B('18'), pic: '🧒📢👩', q: '遇到緊急事故，我們要立即通知家中的成人，由他們向相關部門或機構求助。', ans: true },
    { t: 'tf', src: B('20'), pic: '🚑💖', q: '我們要善用緊急救援服務，讓有需要的人能夠及時得到救助。', ans: true } ] },
  ];
})();

// 純規則：沒有 DOM、沒有 Math.random、沒有 Date。所有隨機都用 kernel 的種子 RNG。
(() => {
  const C = window.GAME_CONTENT;
  const MAX_HEARTS = 5;
  const shuffle = (arr, t) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(t.rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const task = (S) => C[S.stage] && C[S.stage].tasks[S.task];
  const totalTasks = C.reduce((n, s) => n + s.tasks.length, 0);

  // 每局重新洗牌：MCQ 正確答案平均分佈在 A/B/C/D。
  function planMcq(t) {
    const keys = [];
    C.forEach((s, si) => s.tasks.forEach((k, ti) => { if (k.t === 'mcq') keys.push(`${si}.${ti}`); }));
    const slots = shuffle(keys.map((_, i) => i % 4), t);
    const plan = {};
    keys.forEach((key, i) => {
      const [si, ti] = key.split('.').map(Number);
      const k = C[si].tasks[ti];
      const wrong = shuffle(range(k.opts.length).filter((i2) => i2 !== k.ans), t);
      const order = wrong.slice(); order.splice(slots[i], 0, k.ans);
      plan[key] = order;
    });
    return plan;
  }

  function enterTask(S, t) {
    const k = task(S);
    S.ts = { wrong: 0 };
    S.flash = null;
    if (!k) return;
    const ts = S.ts;
    if (k.t === 'spot') ts.found = [];
    if (k.t === 'order') { ts.cards = shuffle([...k.steps.map((_, i) => ({ s: i })), ...(k.decoys || []).map((_, i) => ({ d: i }))], t); ts.done = []; }
    if (k.t === 'sort') { ts.order = shuffle(range(k.cards.length), t); ts.i = 0; ts.log = []; }
    if (k.t === 'multi') ts.sel = [];
    if (k.t === 'fill' || k.t === 'pick2') ts.order = shuffle(range(k.opts.length), t);
    if (k.t === 'hold') ts.m = 0;
    if (k.t === 'cross') { ts.round = 0; ts.light = 'red'; ts.ticks = 0; ts.need = t.int(2, 4); }
    if (k.t === 'board') { ts.pos = 1; ts.die = 0; ts.pending = null; ts.answered = []; ts.moves = 0; }
    if (k.t === 'fix') { ts.phase = 0; ts.order = shuffle(range(k.reps.length), t); }
  }

  function lose(S, msg) { S.hearts = Math.max(0, S.hearts - 1); S.ts.wrong += 1; S.wrongs += 1; S.flash = { bad: 1, msg: msg || '', n: S.turn }; }
  function good(S, msg) { S.flash = { bad: 0, msg: msg || '', n: S.turn }; }
  function finishTask(S, ok, reveal) {
    if (ok && !S.ts.wrong) S.stars += 1;
    S.score += ok ? 10 : 0;
    S.phase = 'feedback';
    S.fb = { ok: ok ? 1 : 0, reveal: reveal || '' };
  }

  window.GAME_RULES = {
    init(seed, t) {
      const S = { stage: 0, task: 0, phase: 'intro', hearts: MAX_HEARTS, maxHearts: MAX_HEARTS, score: 0, stars: 0, wrongs: 0, done: 0, total: totalTasks, fb: null, flash: null, ts: {}, mcq: planMcq(t), events: [] };
      enterTask(S, t);
      return S;
    },
    actions(S) {
      const IDLE = { id: 'wait', idle: true };
      if (S.phase === 'intro') return [{ id: 'start-stage' }, IDLE];
      if (S.phase === 'feedback' || S.phase === 'clear') return [{ id: 'next' }, IDLE];
      const k = task(S); const ts = S.ts; const A = [];
      if (!k) return [IDLE];
      if (k.t !== 'cross') A.push(IDLE);
      switch (k.t) {
        case 'mcq': (S.mcq[`${S.stage}.${S.task}`] || []).forEach((_, i) => A.push({ id: `opt-${i}` })); break;
        case 'tf': A.push({ id: 'yes' }, { id: 'no' }); break;
        case 'fill': case 'pick2': ts.order.forEach((_, i) => A.push({ id: `opt-${i}` })); break;
        case 'spot': k.items.forEach((it, i) => { if (!ts.found.includes(i)) A.push({ id: `spot-${i}`, at: `item-${i}` }); }); break;
        case 'order': ts.cards.forEach((c, i) => { if (!ts.done.includes(i)) A.push({ id: `card-${i}` }); }); break;
        case 'sort': k.bins.forEach((_, j) => A.push({ id: `bin-${j}` })); break;
        case 'multi': k.opts.forEach((_, i) => A.push({ id: `tog-${i}` })); if (ts.sel.length) A.push({ id: 'confirm' }); break;
        case 'hold': A.push({ id: 'hold' }); break;
        case 'cross': A.push({ id: 'tick', idle: true }, { id: 'go' }); break;
        case 'board': if (ts.pending !== null) A.push({ id: 'yes' }, { id: 'no' }); else A.push({ id: 'roll' }); break;
        case 'fix': if (ts.phase === 0) k.tokens.forEach((_, i) => A.push({ id: `tok-${i}` })); else ts.order.forEach((_, i) => A.push({ id: `opt-${i}` })); break;
      }
      return A;
    },
    apply(S, a, t) {
      S.events = [];
      const id = a.id;
      if (id === 'wait') return;
      if (id === 'start-stage') { S.phase = 'task'; return; }
      if (id === 'next') {
        if (S.phase === 'clear') {
          S.stage += 1; S.task = 0; S.phase = S.stage >= (S.limit || C.length) ? 'done' : 'intro'; enterTask(S, t); S.events.push({ kind: 'stage' }); return;
        }
        S.done += 1; S.task += 1; S.fb = null;
        if (S.task >= C[S.stage].tasks.length) { S.phase = 'clear'; S.hearts = Math.min(MAX_HEARTS, S.hearts + 1); S.events.push({ kind: 'clear' }); }
        else { S.phase = 'task'; enterTask(S, t); }
        S.events.push({ kind: 'task-done' });
        return;
      }
      const k = task(S); const ts = S.ts; const n = Number(id.split('-')[1]);
      switch (k.t) {
        case 'mcq': {
          const order = S.mcq[`${S.stage}.${S.task}`]; const ok = order[n] === k.ans;
          ts.pick = n; if (!ok) lose(S); finishTask(S, ok, k.opts[k.ans]); break;
        }
        case 'fill': case 'pick2': {
          const ok = ts.order[n] === k.ans; ts.pick = n; if (!ok) lose(S);
          finishTask(S, ok, k.t === 'pick2' ? k.opts[k.ans].n : k.opts[k.ans]); break;
        }
        case 'tf': { const ok = (id === 'yes') === k.ans; ts.pick = id; if (!ok) lose(S); finishTask(S, ok, (k.ans ? '✔ 正確' : '✘ 不正確') + (k.why ? '｜' + k.why : '')); break; }
        case 'spot': {
          const it = k.items[n];
          if (it.target) { ts.found.push(n); good(S, it.tip || it.name); S.events.push({ kind: 'found', at: n }); }
          else lose(S, it.tip || '這裏沒有問題，再找找！');
          if (k.items.every((x, i) => !x.target || ts.found.includes(i))) finishTask(S, true);
          break;
        }
        case 'order': {
          const c = ts.cards[n]; const want = ts.done.filter((i) => ts.cards[i].s !== undefined).length;
          if (c.s === want) { ts.done.push(n); good(S); if (want + 1 === k.steps.length) finishTask(S, true); }
          else lose(S, c.d !== undefined ? '這不是正確的步驟！' : '次序不對，再想想！');
          break;
        }
        case 'sort': {
          const ci = ts.order[ts.i]; const ok = k.cards[ci][1] === n;
          ts.log.push({ c: ci, ok: ok ? 1 : 0 });
          if (ok) good(S, '✔ ' + k.bins[n].n); else lose(S, '答案：' + k.bins[k.cards[ci][1]].n);
          ts.i += 1; if (ts.i >= k.cards.length) finishTask(S, true);
          break;
        }
        case 'multi': {
          if (id === 'confirm') {
            const sel = ts.sel.slice().sort(); const ans = k.ans.slice().sort();
            const ok = sel.length === ans.length && sel.every((v, i) => v === ans[i]);
            if (!ok) lose(S); finishTask(S, ok, k.ans.map((i) => k.opts[i]).join('、'));
          } else { const i = ts.sel.indexOf(n); if (i >= 0) ts.sel.splice(i, 1); else ts.sel.push(n); }
          break;
        }
        case 'hold': { ts.m += 1; if (ts.m >= k.goal) finishTask(S, true); break; }
        case 'cross': {
          if (id === 'tick') {
            ts.ticks += 1;
            if (ts.light === 'red' && ts.ticks >= ts.need) { ts.light = 'green'; ts.ticks = 0; ts.need = 3; }
            else if (ts.light === 'green' && ts.ticks >= ts.need) { ts.light = 'red'; ts.ticks = 0; ts.need = t.int(2, 4); }
          } else if (ts.light === 'green') {
            ts.round += 1; good(S, '「綠色人像」亮起才過馬路 ✔'); ts.light = 'red'; ts.ticks = 0; ts.need = t.int(2, 4);
            S.events.push({ kind: 'crossed' });
            if (ts.round >= k.rounds) finishTask(S, true);
          } else lose(S, '紅色人像！要等「綠色人像」亮起！');
          break;
        }
        case 'board': {
          if (id === 'roll') {
            ts.die = t.int(1, 6); ts.moves += 1;
            let p = Math.min(k.size, ts.pos + ts.die);
            if (k.jumps[p]) { S.events.push({ kind: 'jump', from: p, to: k.jumps[p] }); p = k.jumps[p]; }
            ts.pos = p;
            if (k.qs[p] !== undefined && !ts.answered.includes(p)) ts.pending = p;
            else if (p >= k.size) finishTask(S, true);
          } else {
            const st = k.stmts[k.qs[ts.pending]]; const ok = (id === 'yes') === st[1];
            if (ok) good(S, '答對了！'); else lose(S, st[1] ? '這句是正確的！' : '這句是錯誤的！');
            ts.answered.push(ts.pending); ts.pending = null;
            if (ts.pos >= k.size) finishTask(S, true);
          }
          break;
        }
        case 'fix': {
          if (ts.phase === 0) { if (n === k.wrong) { ts.phase = 1; good(S, '找到錯處了！'); } else lose(S, '這部分沒有錯，再找找！'); }
          else { const ok = ts.order[n] === k.rep; if (!ok) lose(S); finishTask(S, ok, `${k.tokens[k.wrong]} → ${k.reps[k.rep]}`); }
          break;
        }
      }
    },
    status(S) {
      if (S.hearts <= 0) return 'lost';
      if (S.limit && S.turn >= 560) return 'lost'; // 只用於代理訓練環境的步數上限
      if (S.phase === 'done') return 'won';
      return 'playing';
    },
    progress(S) { return S.done / S.total; },
    phase(S) { return C[Math.min(S.stage, C.length - 1)].id; },
    // 違反課本知識的動作（答錯、按錯次序等）標記為 K#:violate，供 Game-Anything 代理分析。
    tags(S, act) {
      if (S.phase !== 'task' || act.idle || act.id === 'wait') return [];
      const want = window.GAME_RULES.solve(S);
      const k = task(S);
      if (k && k.t === 'multi' && act.id.startsWith('tog-')) { const i = Number(act.id.split('-')[1]); return (k.ans.includes(i) !== S.ts.sel.includes(i)) ? [] : [`K${S.stage + 1}:violate`]; }
      return act.id === want ? [] : [`K${S.stage + 1}:violate`];
    },
    env: {
      counterfactual(S) { return [{ ...S, seed: (S.seed ^ 1) >>> 0 }, { ...S, _rng: (S._rng ^ 1) >>> 0 }]; },
      observe(S) {
        const k = task(S);
        return { stage: S.stage, task: S.task, phase: S.phase, kind: k ? k.t : 'none', hearts: S.hearts, done: S.done, total: S.total, hint: window.GAME_RULES.solve(S) };
      },
      task({ difficulty }) { return { hearts: [5, 4, 3][difficulty - 1] || 5, stages: [1, 2, 3][difficulty - 1] || 1 }; },
      setup(S, { spec }) {
        // 代理環境：由種子決定起始關卡，玩 1–3 關，令所有關卡都會被測試到。
        const start = (S.seed >>> 0) % C.length;
        const end = Math.min(C.length, start + spec.stages);
        S.hearts = spec.hearts; S.stage = start; S.task = 0; S.phase = 'intro'; S.limit = end;
        S.total = C.slice(start, end).reduce((n, st) => n + st.tasks.length, 0);
        const rand = () => { S._rng = (S._rng + 0x6d2b79f5) >>> 0; let x = S._rng; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
        enterTask(S, { rand, int: (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1)) });
      },
      verify(S) { const outcome = window.GAME_RULES.status(S); return { success: outcome === 'won', outcome, score: S.score }; },
    },
  };
  // 版本更新後修正舊存檔（題目有改動時重新準備目前任務），保持關卡、心心、分數。
  window.GAME_RULES.repair = function (snap) {
    const S = JSON.parse(JSON.stringify(snap));
    const rand = () => { S._rng = (S._rng + 0x6d2b79f5) >>> 0; let x = S._rng; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
    const t = { rand, int: (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1)) };
    S.total = totalTasks;
    if (S.stage >= C.length) { S.stage = C.length - 1; S.task = 0; S.phase = 'intro'; }
    if (S.task >= C[S.stage].tasks.length) { S.task = 0; S.phase = 'intro'; }
    const okPlan = C.every((st, si) => st.tasks.every((k, ti) => k.t !== 'mcq' || (S.mcq && S.mcq[`${si}.${ti}`] && S.mcq[`${si}.${ti}`].length === k.opts.length)));
    if (!okPlan) S.mcq = planMcq(t);
    const k = task(S), ts = S.ts || {};
    const fits = !k || ({
      spot: () => Array.isArray(ts.found) && ts.found.every((i) => k.items[i]),
      order: () => ts.cards && ts.cards.length === k.steps.length + (k.decoys || []).length,
      sort: () => ts.order && ts.order.length === k.cards.length,
      multi: () => Array.isArray(ts.sel), fill: () => ts.order && ts.order.length === k.opts.length,
      pick2: () => ts.order && ts.order.length === k.opts.length, hold: () => typeof ts.m === 'number',
      cross: () => typeof ts.round === 'number', board: () => typeof ts.pos === 'number',
      fix: () => ts.order && ts.order.length === k.reps.length, mcq: () => true, tf: () => true,
    }[k.t] || (() => false))();
    if (!fits || S.phase === 'feedback') { if (S.phase === 'feedback') S.phase = 'task'; enterTask(S, t); }
    return S;
  };
  // 給測試代理用：目前任務的正確動作（只在評估時使用，介面不顯示）。
  window.GAME_RULES.solve = function (S) {
    if (S.phase === 'intro') return 'start-stage';
    if (S.phase !== 'task') return 'next';
    const k = task(S); const ts = S.ts;
    switch (k.t) {
      case 'mcq': return `opt-${S.mcq[`${S.stage}.${S.task}`].indexOf(k.ans)}`;
      case 'fill': case 'pick2': return `opt-${ts.order.indexOf(k.ans)}`;
      case 'tf': return k.ans ? 'yes' : 'no';
      case 'spot': return `spot-${k.items.findIndex((x, i) => x.target && !ts.found.includes(i))}`;
      case 'order': { const want = ts.done.filter((i) => ts.cards[i].s !== undefined).length; return `card-${ts.cards.findIndex((c) => c.s === want)}`; }
      case 'sort': return `bin-${k.cards[ts.order[ts.i]][1]}`;
      case 'multi': { const miss = k.ans.find((i) => !ts.sel.includes(i)); if (miss !== undefined) return `tog-${miss}`; const extra = ts.sel.find((i) => !k.ans.includes(i)); return extra !== undefined ? `tog-${extra}` : 'confirm'; }
      case 'hold': return 'hold';
      case 'cross': return ts.light === 'green' ? 'go' : 'tick';
      case 'board': if (ts.pending !== null) return k.stmts[k.qs[ts.pending]][1] ? 'yes' : 'no'; return 'roll';
      case 'fix': return ts.phase === 0 ? `tok-${k.wrong}` : `opt-${ts.order.indexOf(k.rep)}`;
    }
    return 'next';
  };
})();
