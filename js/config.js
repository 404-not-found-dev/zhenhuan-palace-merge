/**
 * 甄嬛传：宫廷合成 · 无限体力版 — 纯数据配置层
 * 零 DOM 依赖，可直接复用于浏览器、微信小程序、uni-app、Taro 或 App。
 */
(function (root) {
  'use strict';

  const GRID_COLS = 7;
  const GRID_ROWS = 9;
  const VAULT_CELL = { row: GRID_ROWS - 1, col: GRID_COLS - 1 }; // 右下角：紫檀百宝箱(仓库)

  // 后宫位份晋升体系（随完成宫务不断晋升！）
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

  const CHAINS = {
    // 1. 梳妆霓裳线
    makeup: {
      id: 'makeup',
      name: '梳妆霓裳',
      color: '#e57a8f',
      generatorId: 'gen_makeup',
      items: [
        { level: 1, name: '螺子黛', desc: '远山眉黛，贡品珍稀，宫中妃嫔人人艳羡。', sell: 2 },
        { level: 2, name: '玫瑰胭脂', desc: '清露浸润玫瑰制成，轻点双颊娇嫩欲滴。', sell: 4 },
        { level: 3, name: '粉瓷妆刷筒', desc: '细瓷描金笔筒，内盛软毫眉笔与点唇刷。', sell: 8 },
        { level: 4, name: '碧玉步摇', desc: '翡翠雕花垂珠，莲步轻移间叮咚作响。', sell: 16 },
        { level: 5, name: '点翠海棠钗', desc: '金丝镶翠羽，海棠花开恰似碎玉轩春色。', sell: 32 },
        { level: 6, name: '赤金点翠钿子', desc: '满缀东珠红宝，盛装赴宴压群芳。', sell: 64 },
        { level: 7, name: '惊鸿舞霓裳', desc: '翩若惊鸿，婉若游龙，一舞倾倒紫禁城！', sell: 128 },
        { level: 8, name: '九尾金凤朝冠', desc: '鎏金九凤衔珠，执掌六宫之无上荣光！', sell: 260 },
      ],
    },

    // 2. 御膳茶点线
    food: {
      id: 'food',
      name: '御膳茶点',
      color: '#d98c45',
      generatorId: 'gen_food',
      items: [
        { level: 1, name: '藕粉桂花糖糕', desc: '沈眉庄最爱的清甜茶点，桂香绵密软糯。', sell: 2 },
        { level: 2, name: '枣泥山药糕', desc: '温润养脾胃，碎玉轩冬日最暖心的点心。', sell: 4 },
        { level: 3, name: '宫廷牛乳茶', desc: '鲜奶慢煮茶汤，丝滑醇香，午后小憩佳饮。', sell: 8 },
        { level: 4, name: '雨前龙井', desc: '青瓷盖碗冲泡，芽叶舒展，御前最爱。', sell: 16 },
        { level: 5, name: '蜜汁烤鹅掌', desc: '华妃娘娘翊坤宫常备珍馐，油润鲜香。', sell: 32 },
        { level: 6, name: '蟹粉狮子头', desc: '御膳房名菜，鲜嫩入口即化，回味无穷。', sell: 64 },
        { level: 7, name: '东阿阿胶燕窝', desc: '滋补养颜极品，皇上亲赐的恩宠补品。', sell: 128 },
        { level: 8, name: '满汉御膳全席', desc: '山珍海味尽归御案，尽显皇家恢宏气派！', sell: 260 },
      ],
    },

    // 3. 御医香药线
    herb: {
      id: 'herb',
      name: '御医香药',
      color: '#4ea88a',
      generatorId: 'gen_herb',
      items: [
        { level: 1, name: '平安艾草', desc: '清香驱邪，温太医叮嘱宫中常备的草药。', sell: 2 },
        { level: 2, name: '凝露合欢花', desc: '朝露微沾，暗香浮动，寄托清雅情思。', sell: 4 },
        { level: 3, name: '桃花舒痕胶', desc: '细润养肤，幽香阵阵，切记细辨药性哦。', sell: 9 },
        { level: 4, name: '安神刺绣香囊', desc: '苏绣锦囊盛满宁神药草，佩之好梦安眠。', sell: 18 },
        { level: 5, name: '鹅梨帐中香', desc: '清甜梨香萦绕罗帐，温婉不腻的雅香。', sell: 36 },
        { level: 6, name: '鎏金欢宜香炉', desc: '镂空雕龙金炉，烟霭袅袅，盛极一时。', sell: 72 },
        { level: 7, name: '九转长生仙露', desc: '太医院镇库秘方，益寿延年百毒不侵！', sell: 150 },
      ],
    },

    // 4. 雅艺风物线
    art: {
      id: 'art',
      name: '雅艺风物',
      color: '#6d8cc9',
      generatorId: 'gen_art',
      items: [
        { level: 1, name: '倚梅花签', desc: '初雪倚梅园，暗香浮动月黄昏。', sell: 2 },
        { level: 2, name: '巧手剪纸小像', desc: '灯下巧剪佳人影，灵动传神别有意趣。', sell: 4 },
        { level: 3, name: '长相思古琴', desc: '桐木丝弦，一曲琴音诉尽衷肠。', sell: 9 },
        { level: 4, name: '长相守碧玉笛', desc: '羊脂青玉雕成，笛声悠扬随风远。', sell: 18 },
        { level: 5, name: '倚梅祈福画卷', desc: '“逆风如解意，容易莫摧残。”', sell: 36 },
        { level: 6, name: '双凤和鸣绣屏', desc: '金线彩丝绣就，流光溢彩映殿堂。', sell: 72 },
        { level: 7, name: '执掌六宫凤印', desc: '金玉雕凤，统御后宫之至尊信物！', sell: 150 },
      ],
    },

    // ==================== 4 大宫廷产出宝器 (免体力·零冷却) ====================
    gen_makeup: {
      id: 'gen_makeup',
      name: '御赐妆奁',
      isGenerator: true,
      produces: 'makeup',
      color: '#e67c90',
      items: [
        { level: 1, name: '漆木梳妆盒', desc: '点击免费产出梳妆雅物，不耗体力无冷却！', sell: 0, dropTable: [[1, 1.0]] },
        { level: 2, name: '螺钿嵌花奁', desc: '有几率直接产出2级玫瑰胭脂，免体力畅点！', sell: 0, dropTable: [[1, 0.80], [2, 0.20]] },
        { level: 3, name: '鎏金百宝妆匣', desc: '更高几率直接产出2~3级精致妆物！', sell: 0, dropTable: [[1, 0.65], [2, 0.27], [3, 0.08]] },
        { level: 4, name: '金凤御妆宝柜', desc: '满级珍宝妆柜，珠翠华服源源不断！', sell: 0, dropTable: [[1, 0.50], [2, 0.34], [3, 0.16]] },
      ],
    },
    gen_food: {
      id: 'gen_food',
      name: '御膳提盒',
      isGenerator: true,
      produces: 'food',
      color: '#d98c45',
      items: [
        { level: 1, name: '竹编茶点篮', desc: '点击免费产出宫廷茶点，零体力消耗！', sell: 0, dropTable: [[1, 1.0]] },
        { level: 2, name: '紫檀描金食盒', desc: '有几率直接产出2级枣泥山药糕！', sell: 0, dropTable: [[1, 0.80], [2, 0.20]] },
        { level: 3, name: '彩漆御膳提篮', desc: '更高几率产出2~3级御膳佳品！', sell: 0, dropTable: [[1, 0.65], [2, 0.27], [3, 0.08]] },
        { level: 4, name: '皇家金鼎膳匣', desc: '满级御膳源泉，珍馐美馔随手拈来！', sell: 0, dropTable: [[1, 0.50], [2, 0.34], [3, 0.16]] },
      ],
    },
    gen_herb: {
      id: 'gen_herb',
      name: '太医宝匣',
      isGenerator: true,
      produces: 'herb',
      color: '#4ea88a',
      items: [
        { level: 1, name: '青瓷百草钵', desc: '点击免费产出香药草本，不耗体力！', sell: 0, dropTable: [[1, 1.0]] },
        { level: 2, name: '描金御药匣', desc: '有几率直接产出2级凝露合欢花！', sell: 0, dropTable: [[1, 0.80], [2, 0.20]] },
        { level: 3, name: '鎏金太医箱', desc: '更高几率产出2~3级珍稀香药！', sell: 0, dropTable: [[1, 0.65], [2, 0.27], [3, 0.08]] },
        { level: 4, name: '紫禁神农宝匣', desc: '满级太医院秘匣，灵药妙香取之不尽！', sell: 0, dropTable: [[1, 0.50], [2, 0.34], [3, 0.16]] },
      ],
    },
    gen_art: {
      id: 'gen_art',
      name: '御书珍匣',
      isGenerator: true,
      produces: 'art',
      color: '#6d8cc9',
      items: [
        { level: 1, name: '素绢文房匣', desc: '点击免费产出宫廷雅艺风物，免体力！', sell: 0, dropTable: [[1, 1.0]] },
        { level: 2, name: '端砚书画盒', desc: '有几率直接产出2级巧手剪纸小像！', sell: 0, dropTable: [[1, 0.80], [2, 0.20]] },
        { level: 3, name: '紫檀多宝格', desc: '更高几率产出2~3级琴笛书画！', sell: 0, dropTable: [[1, 0.65], [2, 0.27], [3, 0.08]] },
        { level: 4, name: '养心殿藏珍橱', desc: '满级皇家珍橱，古今风雅尽在掌中！', sell: 0, dropTable: [[1, 0.50], [2, 0.34], [3, 0.16]] },
      ],
    },

    // ==================== 宫廷赏赐链：纹银 & 玉佩 ====================
    silver: {
      id: 'silver',
      name: '内务府纹银',
      isCollectible: true,
      collectType: 'silver',
      color: '#9fb4c7',
      items: [
        { level: 1, name: '碎银几两', desc: '双击收取，或继续合成整锭官银更划算！', value: 5, sell: 5 },
        { level: 2, name: '足色官银锭', desc: '光润沉手的雪花纹银，合成收益翻倍。', value: 14, sell: 14 },
        { level: 3, name: '绣花银票囊', desc: '内务府月例俸银，满载而归！', value: 38, sell: 38 },
        { level: 4, name: '鎏金万两宝箱', desc: '满级皇室厚赏，点击即得巨额纹银！', value: 110, sell: 110 },
      ],
    },
    jade: {
      id: 'jade',
      name: '御赐翡翠佩',
      isCollectible: true,
      collectType: 'jade',
      color: '#48b88c',
      items: [
        { level: 1, name: '翡翠玉珠', desc: '双击收取玉佩，合成更高品级更珍贵！', value: 1, sell: 1 },
        { level: 2, name: '双鱼翡翠佩', desc: '温润通透的御赐玉佩，可于内务府兑换珍品。', value: 3, sell: 3 },
        { level: 3, name: '九龙碧玉璧', desc: '满级传世极品美玉，点击收获丰厚玉佩！', value: 10, sell: 10 },
      ],
    },
  };

  // 甄嬛传经典人物（Q版古风立绘）
  const CHARACTERS = [
    { id: 'zhenhuan', name: '甄嬛', title: '碎玉轩', quote: '愿得一心人，白首不相离。' },
    { id: 'meizhuang', name: '沈眉庄', title: '存菊堂', quote: '宁可枝头抱香死，何曾吹落北风中。' },
    { id: 'huafei', name: '华妃', title: '翊坤宫', quote: '今年的枫叶，好像不够红啊。' },
    { id: 'lingrong', name: '安陵容', title: '延禧宫', quote: '姐姐待我这样好，陵容铭记于心。' },
    { id: 'jinxi', name: '崔槿汐', title: '掌事姑姑', quote: '小主放心，奴婢定会妥善安排。' },
    { id: 'wenshichu', name: '温实初', title: '太医院', quote: '只要你平安无事，我便心安。' },
    { id: 'guojunwang', name: '果郡王', title: '清凉台', quote: '清风明月，长相守兮不相忘。' },
  ];

  // 内务府宝库（商店）
  const SHOP_OFFERS = [
    { id: 'shop_gen_makeup', chain: 'gen_makeup', level: 1, currency: 'silver', price: 70, tag: '宝器升阶' },
    { id: 'shop_gen_food', chain: 'gen_food', level: 1, currency: 'silver', price: 75, tag: '宝器升阶' },
    { id: 'shop_gen_herb', chain: 'gen_herb', level: 1, currency: 'silver', price: 90, tag: '宝器升阶' },
    { id: 'shop_gen_art', chain: 'gen_art', level: 1, currency: 'silver', price: 90, tag: '宝器升阶' },
    { id: 'shop_makeup_4', chain: 'makeup', level: 4, currency: 'silver', price: 42, tag: '救急雅物' },
    { id: 'shop_food_4', chain: 'food', level: 4, currency: 'silver', price: 42, tag: '救急茶点' },
    { id: 'shop_herb_3', chain: 'herb', level: 3, currency: 'jade', price: 4, tag: '御药特供' },
    { id: 'shop_art_4', chain: 'art', level: 4, currency: 'jade', price: 5, tag: '宫廷雅赏' },
  ];

  // 宫殿修缮（消耗纹银修缮经典宫殿，获取永久加成与宝器赏赐！）
  const PALACE_UPGRADES = [
    {
      id: 'pal_suiyu',
      name: '修缮·碎玉轩戏台',
      desc: '海棠满院初入宫！立即赏赐【漆木梳妆盒】+ 15玉佩',
      cost: 120,
      reward: { item: { chain: 'gen_makeup', level: 1 }, jade: 15 },
    },
    {
      id: 'pal_cunjutang',
      name: '修缮·存菊堂茶亭',
      desc: '与眉姐姐共品清茶！赏赐【竹编茶点篮】+ 15玉佩',
      cost: 190,
      reward: { item: { chain: 'gen_food', level: 1 }, jade: 15 },
    },
    {
      id: 'pal_yimeiyuan',
      name: '修缮·倚梅园雪亭',
      desc: '暗香浮动祈福处！赏赐【青瓷百草钵】+ 20玉佩',
      cost: 260,
      reward: { item: { chain: 'gen_herb', level: 1 }, jade: 20 },
    },
    {
      id: 'pal_yongshou',
      name: '修缮·永寿宫正殿',
      desc: '回宫盛宠荣华启！赏赐【端砚书画盒(2级)】+ 25玉佩',
      cost: 380,
      reward: { item: { chain: 'gen_art', level: 2 }, jade: 25 },
    },
    {
      id: 'pal_yangxin',
      name: '敕赐·御前凤仪殿',
      desc: '所有宫务赏赐纹银永久 +30%！再赐 35玉佩',
      cost: 560,
      reward: { jade: 35, silverBonus: 0.30 },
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

  const Config = {
    GRID_COLS,
    GRID_ROWS,
    VAULT_CELL,
    PALACE_RANKS,
    getRankInfo,
    CHAINS,
    CHARACTERS,
    SHOP_OFFERS,
    PALACE_UPGRADES,
    INITIAL_VAULT_CAPACITY: 8,
    MAX_VAULT_CAPACITY: 16,
    VAULT_SLOT_COST: 45,
    getItemDef,
    getMaxLevel,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Config;
  } else {
    root.PalaceMerge = root.PalaceMerge || {};
    root.PalaceMerge.Config = Config;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
