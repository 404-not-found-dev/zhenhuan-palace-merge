/**
 * 甄嬛传：紫禁雅合 · 无限体力版 — 完整数据配置层 (v2 丰富玩法版)
 * 包含：
 *  - 5 大主合成线（梳妆霓裳 / 御膳茶点 / 御医香药 / 雅艺风物 / 御苑百花）
 *  - 5 大宫廷发射宝器（各 1~4 阶，清晰类别印章，免体力无冷却）
 *  - 可合成开启的【宫廷宝箱】链（Lv.1 铜扣木匣 -> Lv.2 朱漆宝匣 -> Lv.3 九龙御宝箱，可连点多次爆宝！）
 *  - 3 大宫廷奇宝道具（点金玉如意 / 乾坤锦囊 / 破帘金剪）
 *  - 纹银 & 翡翠佩宝藏链
 *  - 《甄嬛传》经典奇遇剧情事件池
 */
(function (root) {
  'use strict';

  const GRID_COLS = 7;
  const GRID_ROWS = 9;
  const VAULT_CELL = { row: GRID_ROWS - 1, col: GRID_COLS - 1 };

  const PALACE_RANKS = [
    { rank: 1, title: '莞答应', badge: '答应', goal: 4 },
    { rank: 2, title: '莞常在', badge: '常在', goal: 5 },
    { rank: 3, title: '莞贵人', badge: '贵人', goal: 5 },
    { rank: 4, title: '莞嫔', badge: '主位', goal: 6 },
    { rank: 5, title: '熹妃', badge: '妃位', goal: 6 },
    { rank: 6, title: '熹贵妃', badge: '贵妃', goal: 7 },
    { rank: 7, title: '皇贵妃', badge: '副后', goal: 8 },
    { rank: 8, title: '圣母皇太后', badge: '太后', goal: 9 },
  ];

  function getRankInfo(level) {
    const idx = Math.max(0, Math.min(PALACE_RANKS.length - 1, level - 1));
    const base = PALACE_RANKS[idx];
    if (level > PALACE_RANKS.length) {
      return {
        rank: level,
        title: `圣母皇太后·${level - PALACE_RANKS.length + 1}阶`,
        badge: '太后',
        goal: 9,
      };
    }
    return base;
  }

  // 类别配色标识（让饰品/御膳/香药/雅艺/百花/宝箱/奇宝一眼分明！）
  const CATEGORY_THEMES = {
    makeup: { tag: '妆', accent: '#c94c6d', pillBg: '#7a223b', tileTint: 'rgba(229, 122, 143, 0.14)' },
    food:   { tag: '膳', accent: '#c97824', pillBg: '#7a4212', tileTint: 'rgba(224, 152, 66, 0.15)' },
    herb:   { tag: '药', accent: '#2f8f6e', pillBg: '#1b5742', tileTint: 'rgba(78, 178, 138, 0.15)' },
    art:    { tag: '艺', accent: '#3d68a8', pillBg: '#203b66', tileTint: 'rgba(92, 136, 204, 0.15)' },
    flower: { tag: '花', accent: '#b84c8f', pillBg: '#6b2250', tileTint: 'rgba(204, 108, 170, 0.15)' },
    chest:  { tag: '箱', accent: '#b56e18', pillBg: '#6e3b09', tileTint: 'rgba(235, 176, 62, 0.22)' },
    relic:  { tag: '宝', accent: '#7c42b8', pillBg: '#461e70', tileTint: 'rgba(155, 95, 224, 0.18)' },
    silver: { tag: '银', accent: '#6b8299', pillBg: '#394b5c', tileTint: 'rgba(165, 186, 204, 0.16)' },
    jade:   { tag: '玉', accent: '#28946e', pillBg: '#175942', tileTint: 'rgba(66, 186, 142, 0.18)' },
  };

  const CHAINS = {
    // 1. 梳妆霓裳（从眉笔→胭脂→妆刷→步摇→海棠钗→点翠钿子→惊鸿霓裳→九尾凤冠，层层华贵递进！）
    makeup: {
      id: 'makeup',
      name: '梳妆霓裳',
      category: 'makeup',
      generatorId: 'gen_makeup',
      items: [
        { level: 1, name: '螺子黛眉笔', short: '眉笔', desc: '【梳妆1阶】远山眉黛细笔，宫中画眉珍品。', sell: 2 },
        { level: 2, name: '玫瑰胭脂盒', short: '胭脂', desc: '【梳妆2阶】双色玫瑰胭脂，轻点双颊面若桃花。', sell: 4 },
        { level: 3, name: '粉瓷妆刷筒', short: '妆刷', desc: '【梳妆3阶】细瓷描金笔筒，满盛软毫眉刷。', sell: 8 },
        { level: 4, name: '碧玉步摇簪', short: '步摇', desc: '【梳妆4阶】翠玉流苏步摇，莲步轻移叮咚作响。', sell: 16 },
        { level: 5, name: '点翠海棠钗', short: '翠钗', desc: '【梳妆5阶】蓝翠羽嵌金丝，碎玉轩海棠春色。', sell: 32 },
        { level: 6, name: '赤金点翠钿子', short: '钿子', desc: '【梳妆6阶】满缀东珠红宝，妃嫔盛装华冠。', sell: 64 },
        { level: 7, name: '惊鸿舞霓裳', short: '霓裳', desc: '【梳妆7阶】翩若惊鸿，婉若游龙，一舞倾城！', sell: 128 },
        { level: 8, name: '九尾金凤朝冠', short: '凤冠', desc: '【梳妆满阶】鎏金九凤衔珠，母仪天下之尊荣！', sell: 260 },
      ],
    },

    // 2. 御膳茶点（从单块糕点→一碟山药糕→牛乳茶→龙井盖碗→烤鹅掌→狮子头→燕窝炖盅→满汉全席！）
    food: {
      id: 'food',
      name: '御膳茶点',
      category: 'food',
      generatorId: 'gen_food',
      items: [
        { level: 1, name: '藕粉桂花糕', short: '桂糕', desc: '【御膳1阶】沈眉庄最爱的清甜桂花小糕。', sell: 2 },
        { level: 2, name: '枣泥山药糕', short: '枣糕', desc: '【御膳2阶】一碟五瓣梅花糕，温润暖胃。', sell: 4 },
        { level: 3, name: '宫廷牛乳茶', short: '乳茶', desc: '【御膳3阶】鲜奶慢煮醇厚茶汤，午后佳饮。', sell: 8 },
        { level: 4, name: '雨前龙井碗', short: '龙井', desc: '【御膳4阶】青瓷三才盖碗，碧汤幽香。', sell: 16 },
        { level: 5, name: '蜜汁烤鹅掌', short: '鹅掌', desc: '【御膳5阶】华妃娘娘翊坤宫最爱珍馐。', sell: 32 },
        { level: 6, name: '蟹粉狮子头', short: '蟹粉', desc: '【御膳6阶】御膳房金盅名菜，鲜嫩入魂。', sell: 64 },
        { level: 7, name: '阿胶燕窝盅', short: '燕窝', desc: '【御膳7阶】明黄描金炖盅，皇上亲赐补品。', sell: 128 },
        { level: 8, name: '满汉御膳席', short: '全席', desc: '【御膳满阶】九龙金鼎珍馐荟萃，皇家排面！', sell: 260 },
      ],
    },

    // 3. 御医香药（草叶→花朵→玉瓶→香囊→沉香匣→鎏金香炉→长生玉葫芦！）
    herb: {
      id: 'herb',
      name: '御医香药',
      category: 'herb',
      generatorId: 'gen_herb',
      items: [
        { level: 1, name: '平安艾叶草', short: '艾草', desc: '【香药1阶】温太医常备，清热安神驱邪。', sell: 2 },
        { level: 2, name: '凝露合欢花', short: '合欢', desc: '【香药2阶】朝露微沾，暗香浮动寄思念。', sell: 4 },
        { level: 3, name: '桃花舒痕胶', short: '舒痕', desc: '【香药3阶】白玉药瓶盛润肤凝脂，幽香阵阵。', sell: 9 },
        { level: 4, name: '刺绣安神囊', short: '香囊', desc: '【香药4阶】苏绣流苏锦囊，佩之安稳好眠。', sell: 18 },
        { level: 5, name: '鹅梨帐中香', short: '梨香', desc: '【香药5阶】清甜梨香萦绕罗帐，温婉雅致。', sell: 36 },
        { level: 6, name: '鎏金欢宜炉', short: '香炉', desc: '【香药6阶】镂空雕龙金炉，盛宠一时。', sell: 72 },
        { level: 7, name: '九转长生露', short: '仙露', desc: '【香药满阶】太医院镇库翡翠玉葫芦仙露！', sell: 150 },
      ],
    },

    // 4. 雅艺风物（花签→剪纸→古琴→玉笛→画卷→绣屏→执掌六宫凤印！）
    art: {
      id: 'art',
      name: '雅艺风物',
      category: 'art',
      generatorId: 'gen_art',
      items: [
        { level: 1, name: '倚梅花签', short: '花签', desc: '【雅艺1阶】初雪倚梅园，暗香浮动月黄昏。', sell: 2 },
        { level: 2, name: '巧手剪纸像', short: '剪纸', desc: '【雅艺2阶】灯下巧剪佳人影，灵动传神。', sell: 4 },
        { level: 3, name: '长相思古琴', short: '古琴', desc: '【雅艺3阶】七弦桐木琴，一曲诉衷肠。', sell: 9 },
        { level: 4, name: '长相守玉笛', short: '玉笛', desc: '【雅艺4阶】果郡王随身碧玉笛，笛声悠扬。', sell: 18 },
        { level: 5, name: '倚梅祈福卷', short: '画卷', desc: '【雅艺5阶】“逆风如解意，容易莫摧残。”', sell: 36 },
        { level: 6, name: '双凤和鸣屏', short: '绣屏', desc: '【雅艺6阶】金线彩丝苏绣屏风，流光溢彩。', sell: 72 },
        { level: 7, name: '执掌六宫凤印', short: '凤印', desc: '【雅艺满阶】金玉雕凤大印，统御后宫至尊信物！', sell: 150 },
      ],
    },

    // 5. 新增第5大主线：御苑百花（种子花苞→白玉兰→碎玉海棠→凌寒红梅→国色牡丹→御苑百花尊！）
    flower: {
      id: 'flower',
      name: '御苑百花',
      category: 'flower',
      generatorId: 'gen_flower',
      items: [
        { level: 1, name: '含苞花蕾', short: '花蕾', desc: '【百花1阶】御花园清晨采摘的饱满花苞。', sell: 3 },
        { level: 2, name: '素雅白玉兰', short: '玉兰', desc: '【百花2阶】洁白温润，幽香清远。', sell: 6 },
        { level: 3, name: '碎玉垂丝棠', short: '海棠', desc: '【百花3阶】碎玉轩院中盛开的粉嫩海棠。', sell: 12 },
        { level: 4, name: '傲雪朱砂梅', short: '红梅', desc: '【百花4阶】倚梅园风雪独放，暗香盈袖。', sell: 24 },
        { level: 5, name: '姚黄魏紫牡丹', short: '牡丹', desc: '【百花5阶】国色天香，百花之王耀御苑。', sell: 48 },
        { level: 6, name: '珐琅百花宝瓶', short: '花瓶', desc: '【百花满阶】掐丝珐琅宝瓶插满四季奇花！', sell: 110 },
      ],
    },

    // ==================== 5 大宫廷发射宝器（带底座 + 类别印章 + 星级，免体力无冷却！） ====================
    gen_makeup: {
      id: 'gen_makeup',
      name: '妆奁宝器',
      category: 'makeup',
      isGenerator: true,
      produces: 'makeup',
      items: [
        { level: 1, name: '漆木梳妆盒', short: '妆盒', desc: '【梳妆发射器1阶】点击免费产出眉笔，无体力冷却！', sell: 0, dropTable: [[1, 1.0]] },
        { level: 2, name: '螺钿嵌花奁', short: '螺奁', desc: '【梳妆发射器2阶】22%几率直出2阶胭脂！', sell: 0, dropTable: [[1, 0.78], [2, 0.22]] },
        { level: 3, name: '鎏金百宝奁', short: '金奁', desc: '【梳妆发射器3阶】可直出2~3阶妆刷！', sell: 0, dropTable: [[1, 0.62], [2, 0.28], [3, 0.10]] },
        { level: 4, name: '金凤御妆柜', short: '凤柜', desc: '【满阶梳妆宝器】高概率直出高阶珠翠霓裳！', sell: 0, dropTable: [[1, 0.45], [2, 0.36], [3, 0.19]] },
      ],
    },
    gen_food: {
      id: 'gen_food',
      name: '御膳宝器',
      category: 'food',
      isGenerator: true,
      produces: 'food',
      items: [
        { level: 1, name: '竹编茶点篮', short: '茶篮', desc: '【御膳发射器1阶】点击免费产出桂花糕，无体力冷却！', sell: 0, dropTable: [[1, 1.0]] },
        { level: 2, name: '紫檀描金食盒', short: '食盒', desc: '【御膳发射器2阶】22%几率直出2阶枣泥糕！', sell: 0, dropTable: [[1, 0.78], [2, 0.22]] },
        { level: 3, name: '彩漆御膳提篮', short: '膳篮', desc: '【御膳发射器3阶】可直出2~3阶牛乳茶！', sell: 0, dropTable: [[1, 0.62], [2, 0.28], [3, 0.10]] },
        { level: 4, name: '皇家金鼎膳匣', short: '膳鼎', desc: '【满阶御膳宝器】珍馐美馔源源不断！', sell: 0, dropTable: [[1, 0.45], [2, 0.36], [3, 0.19]] },
      ],
    },
    gen_herb: {
      id: 'gen_herb',
      name: '太医宝器',
      category: 'herb',
      isGenerator: true,
      produces: 'herb',
      items: [
        { level: 1, name: '青瓷百草钵', short: '药钵', desc: '【香药发射器1阶】点击免费产出艾草，无体力冷却！', sell: 0, dropTable: [[1, 1.0]] },
        { level: 2, name: '描金御药匣', short: '药匣', desc: '【香药发射器2阶】22%几率直出2阶合欢花！', sell: 0, dropTable: [[1, 0.78], [2, 0.22]] },
        { level: 3, name: '鎏金太医箱', short: '医箱', desc: '【香药发射器3阶】可直出2~3阶舒痕胶！', sell: 0, dropTable: [[1, 0.62], [2, 0.28], [3, 0.10]] },
        { level: 4, name: '紫禁神农宝匣', short: '神匣', desc: '【满阶香药宝器】灵药妙香取之不尽！', sell: 0, dropTable: [[1, 0.45], [2, 0.36], [3, 0.19]] },
      ],
    },
    gen_art: {
      id: 'gen_art',
      name: '御书宝器',
      category: 'art',
      isGenerator: true,
      produces: 'art',
      items: [
        { level: 1, name: '素绢文房匣', short: '书匣', desc: '【雅艺发射器1阶】点击免费产出倚梅花签，无体力冷却！', sell: 0, dropTable: [[1, 1.0]] },
        { level: 2, name: '端砚书画盒', short: '画盒', desc: '【雅艺发射器2阶】22%几率直出2阶剪纸小像！', sell: 0, dropTable: [[1, 0.78], [2, 0.22]] },
        { level: 3, name: '紫檀多宝格', short: '宝格', desc: '【雅艺发射器3阶】可直出2~3阶长相思古琴！', sell: 0, dropTable: [[1, 0.62], [2, 0.28], [3, 0.10]] },
        { level: 4, name: '养心殿藏珍橱', short: '珍橱', desc: '【满阶雅艺宝器】古今风雅尽在掌中！', sell: 0, dropTable: [[1, 0.45], [2, 0.36], [3, 0.19]] },
      ],
    },
    gen_flower: {
      id: 'gen_flower',
      name: '御苑花盆',
      category: 'flower',
      isGenerator: true,
      produces: 'flower',
      items: [
        { level: 1, name: '青花御花盆', short: '花盆', desc: '【百花发射器1阶】点击免费采摘御苑花蕾，无体力冷却！', sell: 0, dropTable: [[1, 1.0]] },
        { level: 2, name: '粉彩海棠盆', short: '棠盆', desc: '【百花发射器2阶】24%几率直出2阶白玉兰！', sell: 0, dropTable: [[1, 0.76], [2, 0.24]] },
        { level: 3, name: '鎏金翡翠花架', short: '花架', desc: '【百花发射器3阶】可直出2~3阶垂丝海棠！', sell: 0, dropTable: [[1, 0.58], [2, 0.30], [3, 0.12]] },
        { level: 4, name: '皇家百花暖阁', short: '暖阁', desc: '【满阶百花宝器】四季奇花随手采撷！', sell: 0, dropTable: [[1, 0.42], [2, 0.38], [3, 0.20]] },
      ],
    },

    // ==================== 新增第6大类：可合成【宫廷宝箱】链（连点爆宝！） ====================
    chest: {
      id: 'chest',
      name: '皇家御赐宝箱',
      category: 'chest',
      isChest: true,
      items: [
        { level: 1, name: '铜扣小木匣', short: '木匣', charges: 4, desc: '【1阶宝箱】双击可连开4次爆银玉/宝器！也可合成2阶朱漆宝匣爆更多奇宝！', sell: 12 },
        { level: 2, name: '描金朱漆宝匣', short: '朱匣', charges: 7, desc: '【2阶宝箱】双击连开7次！大概率爆宝器零件与【点金玉如意】！', sell: 28 },
        { level: 3, name: '紫禁九龙御宝箱', short: '御箱', charges: 12, desc: '【满阶宝箱】皇室至高厚赏！连开12次狂喷高阶纹银、翡翠佩、宝器与神兵奇宝！', sell: 68 },
      ],
    },

    // ==================== 新增第7大类：清宫奇宝道具（功能型神物！） ====================
    relic_upgrade: {
      id: 'relic_upgrade',
      name: '点金玉如意',
      category: 'relic',
      isRelic: true,
      relicAction: 'upgrade',
      items: [
        { level: 1, name: '点金玉如意', short: '升阶', desc: '【万能奇宝】拖到任意未满级棋子上，瞬间使其升 1 阶！', sell: 18 },
      ],
    },
    relic_copy: {
      id: 'relic_copy',
      name: '乾坤复制锦囊',
      category: 'relic',
      isRelic: true,
      relicAction: 'copy',
      items: [
        { level: 1, name: '乾坤锦囊', short: '复制', desc: '【万能奇宝】拖到任意非宝器棋子上，立即凭空复制一件一模一样的！', sell: 18 },
      ],
    },
    relic_scissors: {
      id: 'relic_scissors',
      name: '破帘金剪',
      category: 'relic',
      isRelic: true,
      relicAction: 'scissors',
      items: [
        { level: 1, name: '破帘金剪', short: '金剪', desc: '【万能奇宝】拖到紧闭锦帘直接剪开；或拖到2阶以上棋子一分为二！', sell: 15 },
      ],
    },

    // ==================== 纹银 & 翡翠佩宝藏链 ====================
    silver: {
      id: 'silver',
      name: '内务府纹银',
      category: 'silver',
      isCollectible: true,
      collectType: 'silver',
      items: [
        { level: 1, name: '碎银几两', short: '碎银', desc: '双击收入库房，或继续合成整锭官银收益翻倍！', value: 6, sell: 6 },
        { level: 2, name: '足色官银锭', short: '银锭', desc: '雪花官银，合成更高阶收益更丰厚。', value: 16, sell: 16 },
        { level: 3, name: '绣花银票囊', short: '银囊', desc: '内务府月例俸银，满载而归！', value: 42, sell: 42 },
        { level: 4, name: '鎏金万两箱', short: '万两', desc: '满阶皇室厚赏，双击即得巨额纹银！', value: 120, sell: 120 },
      ],
    },
    jade: {
      id: 'jade',
      name: '御赐翡翠佩',
      category: 'jade',
      isCollectible: true,
      collectType: 'jade',
      items: [
        { level: 1, name: '翡翠玉珠', short: '玉珠', desc: '双击收取玉佩，合成更珍贵！', value: 1, sell: 1 },
        { level: 2, name: '双鱼翡翠佩', short: '玉佩', desc: '温润通透的御赐玉佩，可于内务府兑换珍品。', value: 3, sell: 3 },
        { level: 3, name: '九龙碧玉璧', short: '玉璧', desc: '满阶传世极品美玉，双击收获丰厚玉佩！', value: 10, sell: 10 },
      ],
    },
  };

  const CHARACTERS = [
    { id: 'zhenhuan', name: '甄嬛', title: '碎玉轩', quote: '愿得一心人，白首不相离。' },
    { id: 'meizhuang', name: '沈眉庄', title: '存菊堂', quote: '宁可枝头抱香死，何曾吹落北风中。' },
    { id: 'huafei', name: '华妃', title: '翊坤宫', quote: '今年的枫叶，好像不够红啊。' },
    { id: 'lingrong', name: '安陵容', title: '延禧宫', quote: '姐姐待我这样好，陵容铭记于心。' },
    { id: 'jinxi', name: '崔槿汐', title: '掌事姑姑', quote: '小主放心，奴婢定会妥善安排。' },
    { id: 'wenshichu', name: '温实初', title: '太医院', quote: '只要你平安无事，我便心安。' },
    { id: 'guojunwang', name: '果郡王', title: '清凉台', quote: '清风明月，长相守兮不相忘。' },
  ];

  // 创新玩法：《甄嬛传》后宫奇遇事件池（每完成 3 笔宫务触发一次二选一奇遇！）
  const PALACE_EVENTS = [
    {
      id: 'ev_yimeiyuan',
      charId: 'guojunwang',
      title: '倚梅园初雪祈福',
      story: '除夕夜大雪纷飞，倚梅园红梅暗香浮动。枝头挂着一盏许愿宫灯，你决定……',
      choices: [
        {
          label: '轻吟诗句祈福',
          hint: '获赠【铜扣小木匣(宝箱)】+ 3阶古琴',
          rewards: [{ chain: 'chest', level: 1 }, { chain: 'art', level: 3 }],
        },
        {
          label: '折一枝红梅带回',
          hint: '获赠【青花御花盆(新发射器!)】+ 20纹银',
          rewards: [{ chain: 'gen_flower', level: 1 }],
          silver: 20,
        },
      ],
    },
    {
      id: 'ev_yikungong',
      charId: 'huafei',
      title: '翊坤宫赏花赴宴',
      story: '华妃娘娘在翊坤宫设宴，眼神微挑问道：“妹妹近日在碎玉轩，可是得了什么稀罕物？”',
      choices: [
        {
          label: '谦逊呈上精巧妆物',
          hint: '获赠【描金朱漆宝匣(2阶大宝箱!)】',
          rewards: [{ chain: 'chest', level: 2 }],
        },
        {
          label: '巧借御膳缓和气氛',
          hint: '获赠【点金玉如意(瞬间升阶)】+ 45纹银',
          rewards: [{ chain: 'relic_upgrade', level: 1 }],
          silver: 45,
        },
      ],
    },
    {
      id: 'ev_cunjutang',
      charId: 'meizhuang',
      title: '存菊堂夜话品茗',
      story: '眉姐姐邀你共品藕粉桂花糖糕与新焙龙井，顺手递来一只锦盒供你挑选：',
      choices: [
        {
          label: '收下【乾坤锦囊】',
          hint: '可凭空复制任意棋子！再赠 4 玉佩',
          rewards: [{ chain: 'relic_copy', level: 1 }],
          jade: 4,
        },
        {
          label: '收下【破帘金剪】',
          hint: '可剪开任意锦帘或拆分棋子！再赠 1阶宝箱',
          rewards: [{ chain: 'relic_scissors', level: 1 }, { chain: 'chest', level: 1 }],
        },
      ],
    },
    {
      id: 'ev_taiyiyuan',
      charId: 'wenshichu',
      title: '太医院密赠锦匣',
      story: '温实初悄声送来太医院刚配好的安神香药与内务府赏例，劝你多加珍重：',
      choices: [
        {
          label: '领取【香药宝器与宝箱】',
          hint: '获赠【青瓷百草钵】+【铜扣小木匣】',
          rewards: [{ chain: 'gen_herb', level: 1 }, { chain: 'chest', level: 1 }],
        },
        {
          label: '折换【雪花官银与玉佩】',
          hint: '立即入账 85 纹银 + 6 翡翠佩',
          rewards: [],
          silver: 85,
          jade: 6,
        },
      ],
    },
  ];

  const SHOP_OFFERS = [
    { id: 'shop_chest_1', chain: 'chest', level: 1, currency: 'silver', price: 55, tag: '热销宝箱' },
    { id: 'shop_relic_up', chain: 'relic_upgrade', level: 1, currency: 'jade', price: 5, tag: '瞬间升阶' },
    { id: 'shop_relic_cp', chain: 'relic_copy', level: 1, currency: 'jade', price: 5, tag: '复制神物' },
    { id: 'shop_relic_sc', chain: 'relic_scissors', level: 1, currency: 'silver', price: 65, tag: '破帘金剪' },
    { id: 'shop_gen_makeup', chain: 'gen_makeup', level: 1, currency: 'silver', price: 70, tag: '妆奁升阶' },
    { id: 'shop_gen_food', chain: 'gen_food', level: 1, currency: 'silver', price: 70, tag: '御膳升阶' },
    { id: 'shop_gen_herb', chain: 'gen_herb', level: 1, currency: 'silver', price: 85, tag: '太医升阶' },
    { id: 'shop_gen_flower', chain: 'gen_flower', level: 1, currency: 'silver', price: 85, tag: '百花盆栽' },
  ];

  const PALACE_UPGRADES = [
    {
      id: 'pal_suiyu',
      name: '修缮·碎玉轩戏台',
      desc: '海棠满院初入宫！赏赐【2阶朱漆宝匣】+【漆木梳妆盒】',
      cost: 120,
      reward: { items: [{ chain: 'chest', level: 2 }, { chain: 'gen_makeup', level: 1 }], jade: 10 },
    },
    {
      id: 'pal_huayuan',
      name: '修缮·御花园花房',
      desc: '解锁并壮大百花雅趣！赏赐【青花御花盆】+【点金玉如意】',
      cost: 180,
      reward: { items: [{ chain: 'gen_flower', level: 1 }, { chain: 'relic_upgrade', level: 1 }], jade: 12 },
    },
    {
      id: 'pal_cunjutang',
      name: '修缮·存菊堂茶亭',
      desc: '与眉姐姐共品清茶！赏赐【紫檀食盒(2阶)】+【乾坤锦囊】',
      cost: 260,
      reward: { items: [{ chain: 'gen_food', level: 2 }, { chain: 'relic_copy', level: 1 }], jade: 15 },
    },
    {
      id: 'pal_yongshou',
      name: '修缮·永寿宫正殿',
      desc: '盛宠归来荣华启！赏赐【满阶九龙御宝箱】+ 20玉佩',
      cost: 380,
      reward: { items: [{ chain: 'chest', level: 3 }], jade: 20 },
    },
    {
      id: 'pal_yangxin',
      name: '敕赐·御前凤仪殿',
      desc: '所有宫务纹银收益永久 +30%！再赐【点金玉如意】×2',
      cost: 540,
      reward: { items: [{ chain: 'relic_upgrade', level: 1 }, { chain: 'relic_upgrade', level: 1 }], jade: 30, silverBonus: 0.30 },
    },
  ];

  function getItemDef(chainId, level) {
    const chain = CHAINS[chainId];
    if (!chain) return null;
    return chain.items.find((it) => it.level === level) || null;
  }

  function getMaxLevel(chainId) {
    const chain = CHAINS[chainId];
    return chain ? chain.items.length : 1;
  }

  function getCategoryTheme(chainId) {
    const chain = CHAINS[chainId];
    const cat = chain ? chain.category : 'makeup';
    return CATEGORY_THEMES[cat] || CATEGORY_THEMES.makeup;
  }

  const Config = {
    GRID_COLS,
    GRID_ROWS,
    VAULT_CELL,
    PALACE_RANKS,
    CATEGORY_THEMES,
    getRankInfo,
    CHAINS,
    CHARACTERS,
    PALACE_EVENTS,
    SHOP_OFFERS,
    PALACE_UPGRADES,
    INITIAL_VAULT_CAPACITY: 8,
    MAX_VAULT_CAPACITY: 16,
    VAULT_SLOT_COST: 45,
    COMBO_GOAL: 8, // 连续合成 8 次触发【盛宠赏赐】掉落宝箱！
    EVENT_EVERY_ORDERS: 3, // 每完成 3 笔宫务触发一次《甄嬛传》后宫奇遇！
    getItemDef,
    getMaxLevel,
    getCategoryTheme,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Config;
  } else {
    root.PalaceMerge = root.PalaceMerge || {};
    root.PalaceMerge.Config = Config;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
