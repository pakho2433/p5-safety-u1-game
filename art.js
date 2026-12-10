// 真實相片素材對照表（只影響畫面，不改內容、答案或頁數）
(function () {
  const img = (n) => 'assets/img/' + n + '.webp';
  const ITEM = {
    '燙熱的煲': 'pot_hot', '猛烈的爐火': 'flame', '蘋果': 'apple', '杯': 'milk', '公仔': 'teddy',
    '天氣乾燥': 'hygrometer', '被籃球撞到': 'basketball', '挖鼻': 'nosepick', '帽子': 'cap', '水樽': 'bottle',
    '用後即棄的膠手套': 'gloves_blue', '冰塊': 'ice', '消毒膠布': 'bandage', '消毒藥水': 'antiseptic',
    '𠝹刀刀口向着手': 'cutter', '間尺': 'ruler', '書': 'books', '摺紙': 'crane',
    '邊走路邊看平板電腦': 'girl_tablet', '梳化': 'sofa', '盆栽': 'plant', '燈': 'lamp',
    '從樓梯跳下': 'boy_jump', '樹': 'tree', '長椅': 'bench', '花': 'flowers',
    '行人過路設施': 'zebra', '在車輛中間橫過馬路': 'kid_cars',
    '插滿插頭的拖板': 'strip_full', '用打火機燒紙': 'boy_lighter', '無人看管的爐具': 'pot_stove', '走廊堆放雜物': 'clutter',
    '滅火筒': 'extinguisher', '火警鐘': 'alarm_bell', '關上的防煙門': 'fire_door', '滅火氈': 'fire_blanket', '沙桶': 'sand_bucket',
    '拖板': 'strip_one', '紙箱': 'box', '打開窗戶': 'window_open', '關掉供氣總掣': 'gas_valve', '開關燈掣': 'light_switch',
    '按門鈴': 'doorbell', '在現場使用電話': 'phone_hand', '戴上膠手套': 'rubber_gloves', '踏在膠墊上': 'rubber_mat',
    '用膠棒或木棒把傷者跟電源分開': 'stick', '在商場追逐': 'boys_chase', '購物袋': 'shop_bags', '玩具店': 'toy_shelf',
    '緊急出口': 'exit_sign', '書展': 'book_stand', '氣球': 'balloons', '燈籠': 'lantern',
    '聽從警察的指示排隊': 'police_queue', '走到人多擠迫的地方': 'crowd',
  };
  const PIC = {
    '🚰✋': 'p_tap', '✋💪': 'p_rub', '🩹📅': 'p_plaster', '⛑️': 'p_kit', '🏥': 'i_doctor_nurse', '🧒': 'p_nose_boy', '👃': 'p_nose_pinch',
    '😮': 'p_mouth_breath', '🦵': 'i_bruise', '⚽🧒🥤': 'p_football', '🏬🏃‍♂️🏃‍♀️': 'p_mall_chase', '🧪♨️👦': 'p_lab',
    '✂️👦👦': 'p_scissors', '👞🧑‍🏫': 'p_shoes', '🙆‍♀️🙆‍♂️': 'p_warmup', '😵‍💫🧑‍🏫': 'p_dizzy', '🏓🧑‍🏫': 'p_pingpong',
    '🧘': 'p_cooldown', '🏃‍♀️': 'p_jog', '🚌🚏': 'p_bus', '🚸🚦': 'p_signal', '👮📰': 'p_news', '💰📜': 'p_fine', '🚶': 'p_walk_pave',
    '🚐🔒': 'p_seatbelt', '🏢🚪': 'p_exitdoor', '🌫️🧎': 'p_crawl', '🌫️☠️': 'p_smoke', '💡🚫': 'p_noswitch', '🔥🧑‍🔧': 'p_gas_tech',
    '⚡🪵': 'p_stick_rescue', '📞': 'p_landline', '⚡☠️': 'p_hv_sign', '📦🙌': 'p_lower_box', '👨‍👧🚪': 'p_exit_point',
    '👨‍👩‍👦🏮': 'p_meetpoint', '🧢👧': 'p_arrive', '👧❓': 'p_lost', '👥👥👥': 'p_crowd', '🕵️': 'p_suspect', '🚑': 'p_paramedics',
    '🏥❓': 'p_vehicles', '👮📢': 'p_megaphone', '📲🆘': 'p_sos', '🧒📢👩': 'p_tell_mum', '🚑💖': 'p_help_elder',
  };
  const BIN = { '💥': 'i_bruise', '🦶': 'i_sprain', '🩸': 'i_graze', '🔒': 'i_seatbelt', '✊': 'i_handrail', '🏠': 'i_home', '🏃': 'i_family_stairs',
    '🔥': 'i_fire', '💨': 'i_gas', '👮': 'i_police', '🚑': 'i_paramedic', '🧑‍🚒': 'i_firefighter', '🧑‍⚕️': 'i_doctor_nurse', '🏋️': 'p_lift_good', '🙇': 'p_lift_bad' };
  // 棋盤圖畫格（課本 p.16 排法不變）
  const BOARD = { 3: 'b_escalator', 4: 'b_mum_kid', 5: 'b_handrail', 6: 'b_trolley', 9: 'b_elder', 10: 'b_lift_doors', 12: 'b_stop_btn', 15: 'b_block_door', 17: 'b_lift_btn', 20: 'b_phone', 21: 'b_run', 23: 'b_yellow_line' };
  // 相片場景中物件的位置（x%, y%, 大小）
  const LAYOUT = {
    '0.0': { '燙熱的煲': [23, 54, 10], '猛烈的爐火': [37, 60, 8], '蘋果': [55, 62, 5], '杯': [64, 57, 6.5], '公仔': [8, 58, 9] },
    '1.0': { '天氣乾燥': [18, 44, 6.5], '被籃球撞到': [60, 38, 7], '挖鼻': [80, 60, 15], '帽子': [34, 82, 5.5], '水樽': [50, 76, 7] },
    '2.0': { '用後即棄的膠手套': [12, 60, 7], '冰塊': [27, 61, 6], '消毒膠布': [41, 61, 6.5], '消毒藥水': [54, 56, 8] },
    '3.0': { '𠝹刀刀口向着手': [48, 64, 9], '間尺': [24, 82, 6], '書': [70, 56, 8], '摺紙': [86, 78, 7] },
    '3.1': { '邊走路邊看平板電腦': [46, 66, 22], '梳化': [78, 82, 10], '盆栽': [12, 72, 13], '燈': [90, 48, 18] },
    '3.2': { '從樓梯跳下': [50, 50, 16], '樹': [26, 70, 12], '長椅': [76, 66, 9], '花': [62, 88, 8] },
    '5.1': { '行人過路設施': [30, 74, 12], '在車輛中間橫過馬路': [72, 72, 12] },
    '6.0': { '插滿插頭的拖板': [36, 86, 7], '用打火機燒紙': [52, 70, 12], '無人看管的爐具': [14, 76, 9], '走廊堆放雜物': [72, 80, 11], '滅火筒': [62, 46, 9], '火警鐘': [40, 40, 7], '關上的防煙門': [88, 52, 20] },
    '6.1': { '滅火筒': [18, 66, 12], '滅火氈': [36, 46, 9], '沙桶': [56, 76, 8], '拖板': [76, 84, 6], '紙箱': [86, 66, 8] },
    '7.0': { '打開窗戶': [15, 34, 17], '關掉供氣總掣': [55, 44, 9], '開關燈掣': [34, 48, 6], '按門鈴': [76, 42, 6], '在現場使用電話': [66, 76, 9] },
    '8.0': { '戴上膠手套': [36, 82, 8], '踏在膠墊上': [58, 86, 8], '用膠棒或木棒把傷者跟電源分開': [80, 62, 10], '冰塊': [12, 82, 6], '消毒膠布': [90, 86, 6] },
    '9.0': { '在商場追逐': [46, 70, 17], '購物袋': [14, 82, 9], '盆栽': [88, 70, 11], '玩具店': [66, 44, 11] },
    '11.2': { '緊急出口': [80, 16, 6], '書展': [22, 64, 11], '氣球': [52, 34, 12], '燈籠': [36, 30, 10] },
    '11.3': { '聽從警察的指示排隊': [70, 64, 15], '走到人多擠迫的地方': [28, 64, 13] },
  };
  const SCENE_BG = { kitchen: 'kitchen', gas: 'gas', court: 'court', clinic: 'clinic', home: 'home', desk: 'desk', living: 'living', park: 'park',
    shock: 'shock', building: 'building', mall: 'mall', board: 'board', crowd: 'crowd', hall: 'hall', queue: 'queue', phone: 'phone', street: 'streetfar', road: 'streetfar' };
  window.GAME_ART = {
    img, ITEM, PIC, BIN, BOARD, LAYOUT, SCENE_BG,
    THREE_D: { street: 1, road: 1 },
    bg: (k) => 'assets/bg/' + (SCENE_BG[k] || 'title') + '.webp',
    thumb: (k) => 'assets/thumb/' + (SCENE_BG[k] || 'title') + '.webp',
  };
})();
