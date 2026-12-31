/**
 * 甄嬛传：宫廷合成 — 精致工笔重彩清宫美术库
 * 人物立绘采用高清工笔厚涂插画 (assets/img/char_*.png)；
 * 53 件宫廷器物采用鎏金/青瓷/翡翠/漆器渐变与细描工笔质感 SVG。
 */
(function (root) {
  'use strict';

  const INK = '#4a261c';
  const GOLD_STROKE = '#c98e2e';

  // 通用清宫器物材质渐变（注入到每个 SVG 内部以保证独立自洽，零外部依赖）
  const DEFS = `<defs>
    <linearGradient id="gGold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fff0b3"/><stop offset="45%" stop-color="#e5b046"/><stop offset="100%" stop-color="#996318"/>
    </linearGradient>
    <linearGradient id="gRed" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#cf4449"/><stop offset="55%" stop-color="#941d25"/><stop offset="100%" stop-color="#5c1016"/>
    </linearGradient>
    <linearGradient id="gJade" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#dcf7ec"/><stop offset="45%" stop-color="#5db396"/><stop offset="100%" stop-color="#226651"/>
    </linearGradient>
    <linearGradient id="gCeladon" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#e8f7f1"/><stop offset="55%" stop-color="#94cfc0"/><stop offset="100%" stop-color="#4e8f7f"/>
    </linearGradient>
    <linearGradient id="gPorcelain" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fffdf8"/><stop offset="60%" stop-color="#f2e4cc"/><stop offset="100%" stop-color="#c9b08e"/>
    </linearGradient>
    <linearGradient id="gRose" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#ffe5ea"/><stop offset="55%" stop-color="#e38fa0"/><stop offset="100%" stop-color="#a8495c"/>
    </linearGradient>
    <linearGradient id="gKingfisher" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#66c8e8"/><stop offset="50%" stop-color="#2575a6"/><stop offset="100%" stop-color="#133f63"/>
    </linearGradient>
    <linearGradient id="gWood" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#8c4e32"/><stop offset="55%" stop-color="#592a18"/><stop offset="100%" stop-color="#33150b"/>
    </linearGradient>
    <linearGradient id="gSilver" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#ffffff"/><stop offset="48%" stop-color="#d5dfe8"/><stop offset="100%" stop-color="#7c8f9e"/>
    </linearGradient>
    <linearGradient id="gInkStone" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#5c6c7a"/><stop offset="55%" stop-color="#313d4a"/><stop offset="100%" stop-color="#1a222b"/>
    </linearGradient>
    <linearGradient id="gPurple" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#d4a6ff"/><stop offset="50%" stop-color="#7c42b8"/><stop offset="100%" stop-color="#421b6b"/>
    </linearGradient>
    <linearGradient id="gBluePorcelain" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#ffffff"/><stop offset="55%" stop-color="#dce8f7"/><stop offset="100%" stop-color="#85a8d9"/>
    </linearGradient>
  </defs>`;

  const SHADOW = `<ellipse cx="32" cy="55" rx="19" ry="3.8" fill="rgba(52,24,16,0.22)"/>`;

  function svgWrap(inner, vb) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb || '5 5 54 54'}" class="item-svg" aria-hidden="true">${DEFS}${inner}</svg>`;
  }

  const ITEM_SVGS = {
    // ==================== 1. 梳妆霓裳线 (makeup 1-8) ====================
    makeup_1: svgWrap(`${SHADOW}
      <!-- 螺子黛：墨玉螺黛小盒 + 描金黛棒 -->
      <ellipse cx="29" cy="43" rx="17" ry="10" fill="url(#gInkStone)" stroke="${INK}" stroke-width="1.5"/>
      <ellipse cx="29" cy="39" rx="15" ry="7.5" fill="#232f3b" stroke="url(#gGold)" stroke-width="1.3"/>
      <ellipse cx="29" cy="38.5" rx="10" ry="4.5" fill="#172029"/>
      <path d="M23 37.5 Q29 35 35 37.5" fill="none" stroke="#85a1b8" stroke-width="1.2" opacity="0.7"/>
      <path d="M34 36 L50 18 L53 21 L37 39 Z" fill="url(#gInkStone)" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M48 20 L51 23" stroke="url(#gGold)" stroke-width="2"/>
      <circle cx="51.5" cy="19.5" r="2" fill="url(#gGold)"/>
    `),
    makeup_2: svgWrap(`${SHADOW}
      <!-- 玫瑰胭脂：白瓷描金盖盒与绯红胭脂 -->
      <ellipse cx="31" cy="44" rx="17" ry="9.5" fill="url(#gPorcelain)" stroke="${INK}" stroke-width="1.5"/>
      <ellipse cx="31" cy="40" rx="14" ry="7" fill="url(#gRed)" stroke="url(#gGold)" stroke-width="1.4"/>
      <ellipse cx="28" cy="39" rx="6" ry="2.6" fill="#ff8fa3" opacity="0.55"/>
      <ellipse cx="41" cy="23" rx="13" ry="7" transform="rotate(-18 41 23)" fill="url(#gPorcelain)" stroke="${INK}" stroke-width="1.4"/>
      <ellipse cx="41" cy="23" rx="10" ry="5" transform="rotate(-18 41 23)" fill="none" stroke="url(#gGold)" stroke-width="1"/>
      <circle cx="41" cy="23" r="3" fill="url(#gRose)"/>
    `),
    makeup_3: svgWrap(`${SHADOW}
      <!-- 粉瓷妆刷筒：粉彩缠枝莲笔筒 + 象牙细毫妆刷 -->
      <path d="M23 26 L20 12 L25 11 L27 26 Z" fill="url(#gWood)" stroke="${INK}" stroke-width="1.2"/>
      <ellipse cx="22.3" cy="11.5" rx="3.2" ry="4.5" fill="url(#gRose)" stroke="${INK}" stroke-width="1.1"/>
      <path d="M30 26 L30 9 L34 9 L34 26 Z" fill="url(#gPorcelain)" stroke="${INK}" stroke-width="1.2"/>
      <ellipse cx="32" cy="9.5" rx="3" ry="4.2" fill="#fff6e6" stroke="${INK}" stroke-width="1.1"/>
      <path d="M38 26 L42 12 L46 14 L41 26 Z" fill="url(#gGold)" stroke="${INK}" stroke-width="1.2"/>
      <ellipse cx="44" cy="12.5" rx="2.8" ry="4" fill="url(#gRed)" stroke="${INK}" stroke-width="1.1"/>
      <path d="M19 25 L45 25 L42 52 C41 55, 23 55, 22 52 Z" fill="url(#gRose)" stroke="${INK}" stroke-width="1.5"/>
      <ellipse cx="32" cy="25" rx="13" ry="4" fill="#ffeef2" stroke="url(#gGold)" stroke-width="1.3"/>
      <path d="M21 34 Q32 39 43 34 M22 44 Q32 49 42 44" fill="none" stroke="url(#gGold)" stroke-width="1.4"/>
      <circle cx="32" cy="40" r="3.5" fill="#fff5e6" stroke="url(#gGold)" stroke-width="1"/>
      <path d="M45 31 Q51 35 48 45" fill="none" stroke="url(#gRed)" stroke-width="2" stroke-linecap="round"/>
      <circle cx="48" cy="46" r="2.2" fill="url(#gGold)"/>
    `),
    makeup_4: svgWrap(`${SHADOW}
      <!-- 碧玉步摇：鎏金簪体 + 翡翠雕花 + 东珠流苏 -->
      <path d="M14 51 L46 18" stroke="url(#gGold)" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M14 51 L46 18" stroke="${INK}" stroke-width="0.9" stroke-linecap="round" opacity="0.4"/>
      <path d="M34 22 C37 13, 49 13, 50 22 C50 29, 38 30, 34 22 Z" fill="url(#gJade)" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="43" cy="20" r="3.5" fill="url(#gGold)"/>
      <path d="M38 28 L35 42 M43 29 L43 46 M48 27 L51 41" stroke="url(#gGold)" stroke-width="1.3"/>
      <circle cx="35" cy="43" r="2.5" fill="url(#gPorcelain)" stroke="${INK}" stroke-width="0.9"/>
      <circle cx="43" cy="47" r="3" fill="url(#gJade)" stroke="${INK}" stroke-width="1"/>
      <circle cx="51" cy="42" r="2.5" fill="url(#gPorcelain)" stroke="${INK}" stroke-width="0.9"/>
    `),
    makeup_5: svgWrap(`${SHADOW}
      <!-- 点翠海棠钗：蓝翠羽瓣 + 赤金花蕊 + 红宝垂珠 -->
      <path d="M12 52 L44 24" stroke="url(#gGold)" stroke-width="3.4" stroke-linecap="round"/>
      <ellipse cx="34" cy="23" rx="8" ry="5.5" transform="rotate(-25 34 23)" fill="url(#gKingfisher)" stroke="url(#gGold)" stroke-width="1.2"/>
      <ellipse cx="46" cy="25" rx="8" ry="5.5" transform="rotate(25 46 25)" fill="url(#gKingfisher)" stroke="url(#gGold)" stroke-width="1.2"/>
      <ellipse cx="40" cy="15" rx="6.5" ry="6" fill="url(#gRose)" stroke="url(#gGold)" stroke-width="1.2"/>
      <circle cx="40" cy="22" r="4.2" fill="url(#gGold)" stroke="${INK}" stroke-width="1"/>
      <circle cx="40" cy="22" r="1.8" fill="url(#gRed)"/>
      <path d="M47 30 L51 46" stroke="url(#gGold)" stroke-width="1.4"/>
      <circle cx="51" cy="47" r="3" fill="url(#gRed)" stroke="url(#gGold)" stroke-width="1"/>
    `),
    makeup_6: svgWrap(`${SHADOW}
      <!-- 赤金点翠钿子：清宫妃嫔大拉翅华冠 -->
      <path d="M9 44 C10 21, 54 21, 55 44 L50 51 L14 51 Z" fill="url(#gKingfisher)" stroke="url(#gGold)" stroke-width="2"/>
      <path d="M13 44 C20 33, 44 33, 51 44" fill="none" stroke="url(#gGold)" stroke-width="2.2"/>
      <path d="M18 30 L24 19 L32 25 L40 19 L46 30" fill="none" stroke="url(#gGold)" stroke-width="2.2" stroke-linejoin="round"/>
      <circle cx="32" cy="26" r="6" fill="url(#gRed)" stroke="url(#gGold)" stroke-width="1.4"/>
      <circle cx="20" cy="33" r="4.2" fill="url(#gGold)" stroke="${INK}" stroke-width="1"/>
      <circle cx="44" cy="33" r="4.2" fill="url(#gGold)" stroke="${INK}" stroke-width="1"/>
      <circle cx="24" cy="46" r="2.2" fill="url(#gPorcelain)"/>
      <circle cx="32" cy="46" r="2.6" fill="url(#gPorcelain)"/>
      <circle cx="40" cy="46" r="2.2" fill="url(#gPorcelain)"/>
      <path d="M13 48 L11 56 M51 48 L53 56" stroke="url(#gRed)" stroke-width="2" stroke-linecap="round"/>
    `),
    makeup_7: svgWrap(`${SHADOW}
      <!-- 惊鸿舞霓裳：海棠粉锦绣广袖宫装 + 鎏金披帛 -->
      <path d="M9 22 C18 11, 46 11, 55 22 C49 25, 46 21, 32 21 C18 21, 15 25, 9 22 Z" fill="url(#gGold)" opacity="0.88"/>
      <path d="M22 16 L42 16 L54 34 L45 38 L48 54 L16 54 L19 38 L10 34 Z" fill="url(#gRose)" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M25 16 L32 30 L39 16" fill="url(#gPorcelain)" stroke="url(#gGold)" stroke-width="1.3"/>
      <rect x="20" y="32" width="24" height="4.5" rx="1.5" fill="url(#gGold)" stroke="${INK}" stroke-width="1"/>
      <path d="M24 41 Q32 47 40 41 M22 48 Q32 53 42 48" fill="none" stroke="url(#gGold)" stroke-width="1.3"/>
      <circle cx="32" cy="34.2" r="2.8" fill="url(#gJade)" stroke="url(#gGold)" stroke-width="1"/>
    `),
    makeup_8: svgWrap(`${SHADOW}
      <!-- 九尾金凤朝冠：鎏金点翠九凤衔珠皇后朝冠 -->
      <path d="M10 46 C11 25, 53 25, 54 46 L49 53 L15 53 Z" fill="url(#gGold)" stroke="${INK}" stroke-width="1.6"/>
      <path d="M15 33 L11 16 L24 25 L32 9 L40 25 L53 16 L49 33 Z" fill="url(#gGold)" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M18 44 C24 36, 40 36, 46 44" fill="none" stroke="url(#gKingfisher)" stroke-width="3.2"/>
      <circle cx="32" cy="26" r="5.5" fill="url(#gRed)" stroke="#fff3c4" stroke-width="1.3"/>
      <circle cx="20" cy="38" r="3.6" fill="url(#gJade)" stroke="#fff3c4" stroke-width="1"/>
      <circle cx="44" cy="38" r="3.6" fill="url(#gJade)" stroke="#fff3c4" stroke-width="1"/>
      <circle cx="32" cy="9.5" r="2.8" fill="url(#gPorcelain)" stroke="${INK}" stroke-width="1"/>
      <circle cx="11.5" cy="16.5" r="2.2" fill="url(#gPorcelain)"/>
      <circle cx="52.5" cy="16.5" r="2.2" fill="url(#gPorcelain)"/>
    `),

    // ==================== 2. 御膳茶点线 (food 1-8) ====================
    food_1: svgWrap(`${SHADOW}
      <!-- 藕粉桂花糖糕：青瓷描金碟 + 晶莹双层桂花糕 -->
      <ellipse cx="32" cy="45" rx="23" ry="10" fill="url(#gCeladon)" stroke="${INK}" stroke-width="1.5"/>
      <ellipse cx="32" cy="44" rx="18" ry="7" fill="none" stroke="url(#gGold)" stroke-width="1"/>
      <path d="M19 29 L32 23 L45 29 L45 41 L32 46 L19 41 Z" fill="url(#gPorcelain)" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M19 29 L32 34 L45 29" fill="#ffeec7" stroke="url(#gGold)" stroke-width="1.2"/>
      <path d="M19 35 L32 40 L45 35" fill="none" stroke="#e5a93c" stroke-width="2.4"/>
      <circle cx="28" cy="28" r="1.6" fill="#d98218"/><circle cx="34" cy="27" r="1.8" fill="#d98218"/><circle cx="32" cy="30.5" r="1.5" fill="#d98218"/>
    `),
    food_2: svgWrap(`${SHADOW}
      <!-- 枣泥山药糕：梅花玉雕糕点 -->
      <ellipse cx="32" cy="46" rx="22" ry="9.5" fill="url(#gPorcelain)" stroke="${INK}" stroke-width="1.5"/>
      <ellipse cx="32" cy="45" rx="17" ry="6.5" fill="none" stroke="url(#gGold)" stroke-width="1"/>
      <g fill="#fffaf0" stroke="#c9ad8d" stroke-width="1.3">
        <circle cx="32" cy="26" r="7.2"/><circle cx="24" cy="33" r="7.2"/><circle cx="40" cy="33" r="7.2"/>
        <circle cx="27" cy="40" r="6.8"/><circle cx="37" cy="40" r="6.8"/>
      </g>
      <circle cx="32" cy="34" r="5.5" fill="url(#gRed)" stroke="url(#gGold)" stroke-width="1"/>
    `),
    food_3: svgWrap(`${SHADOW}
      <!-- 宫廷牛乳茶：粉彩瓷盏与醇香乳茶 -->
      <ellipse cx="32" cy="50" rx="17" ry="5.5" fill="url(#gPorcelain)" stroke="${INK}" stroke-width="1.4"/>
      <path d="M17 26 L47 26 L42 49 C40 52, 24 52, 22 49 Z" fill="url(#gPorcelain)" stroke="${INK}" stroke-width="1.5"/>
      <ellipse cx="32" cy="26" rx="15" ry="5" fill="#e6c494" stroke="url(#gGold)" stroke-width="1.2"/>
      <path d="M21 36 Q32 42 43 36" fill="none" stroke="url(#gRose)" stroke-width="2.2"/>
      <circle cx="32" cy="39" r="2.6" fill="url(#gRose)"/>
      <path d="M26 17 Q28 12 25 9 M36 17 Q38 12 35 9" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>
    `),
    food_4: svgWrap(`${SHADOW}
      <!-- 雨前龙井：哥窑青瓷三才盖碗 -->
      <ellipse cx="32" cy="49" rx="20" ry="6.5" fill="url(#gCeladon)" stroke="${INK}" stroke-width="1.5"/>
      <path d="M16 29 L48 29 L43 47 C41 50, 23 50, 21 47 Z" fill="url(#gCeladon)" stroke="${INK}" stroke-width="1.5"/>
      <path d="M15 29 C18 20, 46 20, 49 29 Z" fill="url(#gJade)" stroke="${INK}" stroke-width="1.4"/>
      <ellipse cx="32" cy="29" rx="17" ry="2.2" fill="url(#gGold)"/>
      <circle cx="32" cy="18.5" r="3.4" fill="url(#gGold)" stroke="${INK}" stroke-width="1.2"/>
    `),
    food_5: svgWrap(`${SHADOW}
      <!-- 蜜汁烤鹅掌：青花盘盛焦糖油润烤鹅掌 -->
      <ellipse cx="32" cy="44" rx="24" ry="11" fill="url(#gPorcelain)" stroke="${INK}" stroke-width="1.5"/>
      <ellipse cx="32" cy="43" rx="19" ry="8" fill="none" stroke="url(#gKingfisher)" stroke-width="1.4" stroke-dasharray="4 2"/>
      <path d="M18 39 C16 29, 25 22, 32 28 C39 22, 48 29, 46 39 C42 46, 22 46, 18 39 Z" fill="url(#gWood)" stroke="${INK}" stroke-width="1.4"/>
      <path d="M22 36 C25 29, 39 29, 42 36" fill="none" stroke="#e58c42" stroke-width="3" stroke-linecap="round" opacity="0.8"/>
      <circle cx="20" cy="43" r="3" fill="url(#gJade)"/><circle cx="44" cy="43" r="3" fill="url(#gRed)"/>
    `),
    food_6: svgWrap(`${SHADOW}
      <!-- 蟹粉狮子头：翡翠瓷盅盛金黄蟹粉 -->
      <path d="M12 34 C12 49, 20 55, 32 55 C44 55, 52 49, 52 34 Z" fill="url(#gJade)" stroke="${INK}" stroke-width="1.6"/>
      <ellipse cx="32" cy="34" rx="20" ry="6" fill="url(#gGold)" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="25" cy="31" r="9" fill="#c96f32" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="39" cy="31" r="9" fill="#d97d3b" stroke="${INK}" stroke-width="1.3"/>
      <ellipse cx="32" cy="25" rx="9" ry="5" fill="url(#gGold)"/>
      <circle cx="21" cy="35" r="3.5" fill="#4aa85b"/><circle cx="43" cy="35" r="3.5" fill="#4aa85b"/>
    `),
    food_7: svgWrap(`${SHADOW}
      <!-- 东阿阿胶燕窝：明黄描金龙纹炖盅 -->
      <ellipse cx="32" cy="50" rx="19" ry="6" fill="url(#gGold)" stroke="${INK}" stroke-width="1.5"/>
      <path d="M15 30 L49 30 L44 48 C42 51, 22 51, 20 48 Z" fill="url(#gGold)" stroke="${INK}" stroke-width="1.5"/>
      <ellipse cx="32" cy="30" rx="17" ry="6" fill="#fffaf0" stroke="${INK}" stroke-width="1.3"/>
      <ellipse cx="32" cy="30" rx="13" ry="4" fill="#f5e6c8"/>
      <circle cx="27" cy="29" r="2.6" fill="url(#gRed)"/><circle cx="36" cy="31" r="2.4" fill="url(#gRed)"/>
      <path d="M21 40 Q32 45 43 40" fill="none" stroke="url(#gRed)" stroke-width="1.8"/>
    `),
    food_8: svgWrap(`${SHADOW}
      <!-- 满汉御膳全席：九龙鎏金御膳大宝鼎 -->
      <ellipse cx="32" cy="44" rx="25" ry="12" fill="url(#gGold)" stroke="${INK}" stroke-width="1.6"/>
      <ellipse cx="32" cy="42" rx="20" ry="8.5" fill="url(#gRed)" stroke="url(#gGold)" stroke-width="1.2"/>
      <circle cx="21" cy="38" r="6.5" fill="url(#gPorcelain)" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="43" cy="38" r="6.5" fill="url(#gPorcelain)" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="32" cy="31" r="9.5" fill="url(#gGold)" stroke="${INK}" stroke-width="1.5"/>
      <path d="M24 22 L28 13 L32 18 L36 13 L40 22 Z" fill="url(#gGold)" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
      <circle cx="32" cy="31" r="4" fill="url(#gRed)"/>
    `),

    // ==================== 3. 御医香药线 (herb 1-7) ====================
    herb_1: svgWrap(`${SHADOW}
      <!-- 平安艾草 -->
      <path d="M32 53 L32 16" stroke="#2d6e46" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M32 40 C17 40, 14 27, 25 26 C29 29, 31 35, 32 40 Z" fill="url(#gJade)" stroke="${INK}" stroke-width="1.3"/>
      <path d="M32 35 C47 35, 50 22, 39 21 C35 24, 33 30, 32 35 Z" fill="url(#gJade)" stroke="${INK}" stroke-width="1.3"/>
      <path d="M32 23 C23 17, 28 8, 32 13 C36 8, 41 17, 32 23 Z" fill="url(#gCeladon)" stroke="${INK}" stroke-width="1.3"/>
    `),
    herb_2: svgWrap(`${SHADOW}
      <!-- 凝露合欢花 -->
      <path d="M32 53 L32 33" stroke="#367a54" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M15 32 C16 14, 48 14, 49 32 C42 36, 22 36, 15 32 Z" fill="url(#gRose)" stroke="${INK}" stroke-width="1.3"/>
      <path d="M21 29 L18 16 M27 28 L26 13 M32 28 L32 11 M37 28 L38 13 M43 29 L46 16" stroke="#fff2f5" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="26" cy="13" r="1.8" fill="url(#gGold)"/><circle cx="32" cy="11" r="2" fill="url(#gGold)"/><circle cx="38" cy="13" r="1.8" fill="url(#gGold)"/>
    `),
    herb_3: svgWrap(`${SHADOW}
      <!-- 桃花舒痕胶：白玉鎏金药瓶 -->
      <path d="M22 24 L42 24 L46 47 C46 53, 18 53, 18 47 Z" fill="url(#gPorcelain)" stroke="${INK}" stroke-width="1.5"/>
      <rect x="24" y="15" width="16" height="9" rx="2.5" fill="url(#gGold)" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="32" cy="38" r="7.5" fill="url(#gRose)" stroke="url(#gGold)" stroke-width="1.2"/>
      <circle cx="32" cy="38" r="2.5" fill="#fff4d1"/>
    `),
    herb_4: svgWrap(`${SHADOW}
      <!-- 安神刺绣香囊 -->
      <path d="M28 13 C28 9, 36 9, 36 13" fill="none" stroke="url(#gGold)" stroke-width="2.4"/>
      <path d="M24 20 L40 20 L47 41 C47 49, 17 49, 17 41 Z" fill="url(#gJade)" stroke="${INK}" stroke-width="1.5"/>
      <rect x="23" y="17" width="18" height="4.5" rx="2" fill="url(#gGold)" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="32" cy="34" r="6" fill="url(#gRose)" stroke="url(#gGold)" stroke-width="1.2"/>
      <path d="M32 48 L32 57 M29 49 L27 56 M35 49 L37 56" stroke="url(#gRed)" stroke-width="1.8" stroke-linecap="round"/>
    `),
    herb_5: svgWrap(`${SHADOW}
      <!-- 鹅梨帐中香 -->
      <path d="M32 15 C42 18, 47 34, 45 45 C43 52, 21 52, 19 45 C17 34, 22 18, 32 15 Z" fill="url(#gGold)" stroke="${INK}" stroke-width="1.5"/>
      <path d="M32 15 L36 9" stroke="url(#gWood)" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M36 12 C42 10, 46 14, 42 17 Z" fill="url(#gJade)" stroke="${INK}" stroke-width="1.1"/>
      <ellipse cx="29" cy="33" rx="6" ry="9" fill="#fff7d6" opacity="0.45"/>
      <path d="M21 19 Q17 13 21 8 M45 20 Q49 14 45 9" fill="none" stroke="#fffdf5" stroke-width="1.6" stroke-linecap="round"/>
    `),
    herb_6: svgWrap(`${SHADOW}
      <!-- 鎏金欢宜香炉 -->
      <path d="M25 14 Q29 8 25 4 M38 14 Q42 8 38 4" fill="none" stroke="#fff4e0" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M16 32 C16 20, 48 20, 48 32 Z" fill="url(#gGold)" stroke="${INK}" stroke-width="1.5"/>
      <path d="M14 32 L50 32 L46 47 C44 51, 20 51, 18 47 Z" fill="url(#gGold)" stroke="${INK}" stroke-width="1.5"/>
      <path d="M21 49 L19 55 M43 49 L45 55" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="32" cy="40" r="4.5" fill="url(#gRed)" stroke="#fff3c4" stroke-width="1.1"/>
      <circle cx="32" cy="18" r="3" fill="url(#gRed)" stroke="url(#gGold)" stroke-width="1"/>
    `),
    herb_7: svgWrap(`${SHADOW}
      <!-- 九转长生仙露：翡翠金葫芦 -->
      <rect x="27" y="9" width="10" height="7" rx="2.5" fill="url(#gGold)" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="32" cy="23" r="8.5" fill="url(#gJade)" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="32" cy="41" r="13.5" fill="url(#gJade)" stroke="${INK}" stroke-width="1.5"/>
      <rect x="23" y="28.5" width="18" height="4" rx="2" fill="url(#gRed)" stroke="url(#gGold)" stroke-width="1"/>
      <ellipse cx="27" cy="39" rx="3.5" ry="5" fill="#d9fff0" opacity="0.5"/>
      <circle cx="48" cy="18" r="2.2" fill="#fff2ad"/><circle cx="16" cy="22" r="1.8" fill="#fff2ad"/>
    `),

    // ==================== 4. 雅艺风物线 (art 1-7) ====================
    art_1: svgWrap(`${SHADOW}
      <!-- 倚梅花签 -->
      <rect x="22" y="12" width="20" height="40" rx="3" fill="url(#gPorcelain)" stroke="${INK}" stroke-width="1.5"/>
      <rect x="24" y="14" width="16" height="36" rx="1.5" fill="none" stroke="url(#gGold)" stroke-width="0.9"/>
      <path d="M25 38 L38 24" stroke="url(#gWood)" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="34" cy="28" r="3.6" fill="url(#gRed)"/><circle cx="28" cy="35" r="3" fill="url(#gRose)"/>
      <path d="M32 52 L32 58" stroke="url(#gRed)" stroke-width="2" stroke-linecap="round"/>
    `),
    art_2: svgWrap(`${SHADOW}
      <!-- 巧手剪纸小像 -->
      <rect x="13" y="13" width="38" height="39" rx="4" fill="url(#gPorcelain)" stroke="url(#gRed)" stroke-width="2"/>
      <rect x="16" y="16" width="32" height="33" rx="2" fill="none" stroke="url(#gGold)" stroke-width="1"/>
      <circle cx="32" cy="29" r="7" fill="url(#gRed)"/>
      <path d="M21 47 C22 39, 42 39, 43 47 Z" fill="url(#gRed)"/>
      <rect x="23" y="19" width="18" height="3.8" rx="1.8" fill="url(#gRed)"/>
    `),
    art_3: svgWrap(`${SHADOW}
      <!-- 长相思古琴 -->
      <path d="M11 43 L46 15 C50 14, 53 19, 50 23 L19 51 C14 52, 10 47, 11 43 Z" fill="url(#gWood)" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M16 44 L46 20 M18 47 L48 23" stroke="url(#gGold)" stroke-width="1.1"/>
      <circle cx="28" cy="35" r="1.4" fill="#fff0b3"/><circle cx="36" cy="29" r="1.4" fill="#fff0b3"/>
    `),
    art_4: svgWrap(`${SHADOW}
      <!-- 长相守碧玉笛 -->
      <path d="M12 46 L48 15 L53 20 L17 51 Z" fill="url(#gJade)" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
      <circle cx="25" cy="40" r="1.5" fill="${INK}"/><circle cx="31" cy="35" r="1.5" fill="${INK}"/><circle cx="37" cy="30" r="1.5" fill="${INK}"/>
      <path d="M44 25 L49 39" stroke="url(#gRed)" stroke-width="2" stroke-linecap="round"/>
      <circle cx="49" cy="40" r="2.8" fill="url(#gGold)" stroke="${INK}" stroke-width="1"/>
    `),
    art_5: svgWrap(`${SHADOW}
      <!-- 倚梅祈福画卷 -->
      <rect x="11" y="18" width="42" height="28" rx="2" fill="url(#gPorcelain)" stroke="${INK}" stroke-width="1.4"/>
      <rect x="7" y="15" width="6" height="34" rx="3" fill="url(#gWood)" stroke="url(#gGold)" stroke-width="1.2"/>
      <rect x="51" y="15" width="6" height="34" rx="3" fill="url(#gWood)" stroke="url(#gGold)" stroke-width="1.2"/>
      <path d="M18 39 C26 33, 35 30, 45 24" fill="none" stroke="url(#gWood)" stroke-width="1.8"/>
      <circle cx="28" cy="32" r="3" fill="url(#gRed)"/><circle cx="37" cy="27" r="3" fill="url(#gRed)"/><circle cx="42" cy="32" r="2.6" fill="url(#gRose)"/>
    `),
    art_6: svgWrap(`${SHADOW}
      <!-- 双凤和鸣绣屏 -->
      <rect x="11" y="14" width="42" height="36" rx="4" fill="url(#gWood)" stroke="url(#gGold)" stroke-width="1.6"/>
      <rect x="15" y="18" width="34" height="28" rx="2" fill="url(#gCeladon)" stroke="url(#gGold)" stroke-width="1.2"/>
      <circle cx="26" cy="31" r="6" fill="url(#gRose)" stroke="url(#gGold)" stroke-width="1"/>
      <circle cx="38" cy="31" r="6" fill="url(#gGold)" stroke="${INK}" stroke-width="1"/>
      <path d="M18 50 L18 55 M46 50 L46 55" stroke="url(#gWood)" stroke-width="3.5" stroke-linecap="round"/>
    `),
    art_7: svgWrap(`${SHADOW}
      <!-- 执掌六宫凤印 -->
      <rect x="15" y="34" width="34" height="18" rx="3" fill="url(#gGold)" stroke="${INK}" stroke-width="1.6"/>
      <rect x="19" y="38" width="26" height="10" rx="1.5" fill="url(#gRed)"/>
      <path d="M21 34 C21 17, 43 17, 43 34 Z" fill="url(#gGold)" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="32" cy="23" r="4" fill="url(#gJade)" stroke="#fff3c4" stroke-width="1"/>
      <path d="M44 26 L53 39" stroke="url(#gRed)" stroke-width="2.6" stroke-linecap="round"/>
    `),

    // ==================== 4 大宫廷产出宝器（高辨识度专属剪影：镜匣 / 多层食盒 / 捣药钵 / 笔架砚台） ====================
    gen_makeup_1: svgWrap(`${SHADOW}
      <!-- 梳妆发射器：立起椭圆形梳妆镜的红漆妆匣 -->
      <ellipse cx="32" cy="18" rx="13" ry="11" fill="url(#gGold)" stroke="${INK}" stroke-width="1.5"/>
      <ellipse cx="32" cy="18" rx="10" ry="8" fill="#ffeef4" stroke="#d4939c" stroke-width="1"/>
      <path d="M26 14 L31 20 M29 12 L34 18" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>
      <rect x="12" y="27" width="40" height="25" rx="4" fill="url(#gRed)" stroke="url(#gGold)" stroke-width="1.6"/>
      <rect x="16" y="32" width="32" height="7" rx="2" fill="#a82832" stroke="url(#gGold)" stroke-width="1"/>
      <circle cx="32" cy="35.5" r="2.2" fill="url(#gGold)"/>
      <circle cx="22" cy="46" r="3" fill="url(#gRose)"/><circle cx="42" cy="46" r="3" fill="url(#gRose)"/>
    `),
    gen_makeup_2: svgWrap(`${SHADOW}
      <ellipse cx="32" cy="17" rx="14" ry="11" fill="url(#gGold)" stroke="${INK}" stroke-width="1.6"/>
      <ellipse cx="32" cy="17" rx="10.5" ry="8" fill="#ffe6ee"/>
      <circle cx="32" cy="7" r="3.5" fill="url(#gRed)" stroke="url(#gGold)" stroke-width="1"/>
      <rect x="11" y="26" width="42" height="26" rx="4" fill="url(#gRed)" stroke="url(#gGold)" stroke-width="1.8"/>
      <rect x="15" y="31" width="34" height="8" rx="2" fill="url(#gRose)" stroke="url(#gGold)" stroke-width="1"/>
      <circle cx="32" cy="35" r="2.5" fill="url(#gGold)"/>
      <circle cx="21" cy="45" r="3.2" fill="url(#gJade)"/><circle cx="43" cy="45" r="3.2" fill="url(#gJade)"/>
    `),
    gen_makeup_3: svgWrap(`${SHADOW}
      <path d="M18 25 L22 9 L32 14 L42 9 L46 25 Z" fill="url(#gGold)" stroke="${INK}" stroke-width="1.4"/>
      <ellipse cx="32" cy="19" rx="10" ry="7" fill="#fff0f5"/>
      <rect x="10" y="25" width="44" height="28" rx="5" fill="url(#gWood)" stroke="url(#gGold)" stroke-width="2"/>
      <rect x="15" y="29" width="34" height="9" rx="2" fill="url(#gGold)" stroke="${INK}" stroke-width="1"/>
      <rect x="15" y="40" width="34" height="9" rx="2" fill="url(#gRose)" stroke="url(#gGold)" stroke-width="1"/>
      <circle cx="32" cy="33.5" r="2.4" fill="url(#gRed)"/><circle cx="32" cy="44.5" r="2.4" fill="url(#gGold)"/>
    `),
    gen_makeup_4: svgWrap(`${SHADOW}
      <circle cx="32" cy="32" r="25" fill="rgba(242,207,128,0.28)"/>
      <path d="M17 24 L21 7 L32 13 L43 7 L47 24 Z" fill="url(#gGold)" stroke="${INK}" stroke-width="1.4"/>
      <ellipse cx="32" cy="18" rx="10.5" ry="7" fill="#ffe6f0"/>
      <rect x="9" y="24" width="46" height="29" rx="5" fill="url(#gGold)" stroke="${INK}" stroke-width="1.6"/>
      <rect x="14" y="28" width="36" height="21" rx="3" fill="url(#gRed)" stroke="#fff0b3" stroke-width="1.2"/>
      <circle cx="32" cy="38.5" r="6" fill="url(#gGold)" stroke="${INK}" stroke-width="1"/>
    `),

    gen_food_1: svgWrap(`${SHADOW}
      <!-- 御膳发射器：醒目高拱提梁的多层圆形御膳食盒 + 热气 -->
      <path d="M23 11 Q25 6 23 3 M39 11 Q41 6 39 3" fill="none" stroke="#fff7e0" stroke-width="2" stroke-linecap="round" opacity="0.8"/>
      <path d="M15 36 L15 16 C15 8, 49 8, 49 16 L49 36" fill="none" stroke="url(#gWood)" stroke-width="4" stroke-linecap="round"/>
      <rect x="17" y="23" width="30" height="9" rx="4" fill="url(#gGold)" stroke="${INK}" stroke-width="1.4"/>
      <rect x="16" y="32" width="32" height="10" rx="4" fill="#d9964e" stroke="${INK}" stroke-width="1.4"/>
      <rect x="16" y="42" width="32" height="10" rx="4" fill="#b86c2e" stroke="${INK}" stroke-width="1.4"/>
      <path d="M27 21 L37 21" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
    `),
    gen_food_2: svgWrap(`${SHADOW}
      <path d="M14 37 L14 15 C14 7, 50 7, 50 15 L50 37" fill="none" stroke="url(#gGold)" stroke-width="4.2" stroke-linecap="round"/>
      <rect x="17" y="22" width="30" height="10" rx="4" fill="url(#gRed)" stroke="url(#gGold)" stroke-width="1.4"/>
      <rect x="16" y="32" width="32" height="10" rx="4" fill="url(#gWood)" stroke="url(#gGold)" stroke-width="1.4"/>
      <rect x="16" y="42" width="32" height="10" rx="4" fill="url(#gRed)" stroke="url(#gGold)" stroke-width="1.4"/>
      <circle cx="32" cy="37" r="3.5" fill="url(#gGold)"/>
    `),
    gen_food_3: svgWrap(`${SHADOW}
      <path d="M13 38 L13 14 C13 6, 51 6, 51 14 L51 38" fill="none" stroke="url(#gGold)" stroke-width="4.5" stroke-linecap="round"/>
      <rect x="16" y="21" width="32" height="11" rx="4" fill="url(#gRed)" stroke="url(#gGold)" stroke-width="1.6"/>
      <rect x="15" y="32" width="34" height="10" rx="4" fill="url(#gGold)" stroke="${INK}" stroke-width="1.4"/>
      <rect x="15" y="42" width="34" height="11" rx="4" fill="url(#gRed)" stroke="url(#gGold)" stroke-width="1.6"/>
      <circle cx="32" cy="37" r="4.5" fill="url(#gJade)" stroke="${INK}" stroke-width="1"/>
    `),
    gen_food_4: svgWrap(`${SHADOW}
      <circle cx="32" cy="32" r="25" fill="rgba(242,207,128,0.3)"/>
      <path d="M13 38 L13 14 C13 6, 51 6, 51 14 L51 38" fill="none" stroke="url(#gGold)" stroke-width="4.5" stroke-linecap="round"/>
      <rect x="14" y="22" width="36" height="31" rx="6" fill="url(#gGold)" stroke="${INK}" stroke-width="1.6"/>
      <path d="M14 25 C14 14, 50 14, 50 25 Z" fill="url(#gRed)" stroke="url(#gGold)" stroke-width="1.5"/>
      <circle cx="32" cy="38" r="7" fill="url(#gRed)" stroke="#fff3c4" stroke-width="1.3"/>
    `),

    gen_herb_1: svgWrap(`${SHADOW}
      <!-- 香药发射器：青瓷大捣药钵 + 斜插木杵 + 翠绿药草叶 -->
      <path d="M36 27 L50 10" stroke="url(#gWood)" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M22 25 C14 18, 22 10, 27 18 C30 12, 37 16, 33 25 Z" fill="url(#gJade)" stroke="${INK}" stroke-width="1.2"/>
      <path d="M12 27 L52 27 L46 49 C44 53, 20 53, 18 49 Z" fill="url(#gCeladon)" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <ellipse cx="32" cy="27" rx="20" ry="5.5" fill="#e8faf4" stroke="url(#gGold)" stroke-width="1.3"/>
      <path d="M20 39 Q32 45 44 39" fill="none" stroke="url(#gJade)" stroke-width="2.2"/>
    `),
    gen_herb_2: svgWrap(`${SHADOW}
      <path d="M36 25 L51 9" stroke="url(#gGold)" stroke-width="6" stroke-linecap="round"/>
      <path d="M19 25 C13 17, 21 9, 27 17 C31 11, 38 15, 34 25 Z" fill="url(#gJade)" stroke="${INK}" stroke-width="1.2"/>
      <path d="M12 26 L52 26 L46 50 C44 54, 20 54, 18 50 Z" fill="url(#gJade)" stroke="url(#gGold)" stroke-width="1.8"/>
      <ellipse cx="32" cy="26" rx="20" ry="5.5" fill="url(#gCeladon)" stroke="url(#gGold)" stroke-width="1.3"/>
      <path d="M32 34 L32 45 M26.5 39.5 L37.5 39.5" stroke="url(#gGold)" stroke-width="3.2" stroke-linecap="round"/>
    `),
    gen_herb_3: svgWrap(`${SHADOW}
      <path d="M36 24 L52 8" stroke="url(#gGold)" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M12 25 L52 25 L47 50 C45 54, 19 54, 17 50 Z" fill="url(#gJade)" stroke="url(#gGold)" stroke-width="2"/>
      <circle cx="32" cy="39" r="8" fill="url(#gGold)" stroke="${INK}" stroke-width="1.2"/>
      <path d="M32 35 L32 43 M28 39 L36 39" stroke="#1d5e47" stroke-width="2.6" stroke-linecap="round"/>
    `),
    gen_herb_4: svgWrap(`${SHADOW}
      <circle cx="32" cy="32" r="25" fill="rgba(93,179,150,0.32)"/>
      <path d="M36 24 L52 8" stroke="url(#gGold)" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M10 25 L54 25 L48 51 C46 55, 18 55, 16 51 Z" fill="url(#gJade)" stroke="url(#gGold)" stroke-width="2.2"/>
      <circle cx="32" cy="39" r="9" fill="url(#gPorcelain)" stroke="url(#gGold)" stroke-width="1.5"/>
      <circle cx="32" cy="39" r="4" fill="url(#gRed)"/>
    `),

    gen_art_1: svgWrap(`${SHADOW}
      <!-- 雅艺发射器：雕花木质毛笔架（挂三支毛笔 + 端砚卷轴） -->
      <path d="M12 16 L52 16 M16 16 L16 51 M48 16 L48 51 M11 51 L53 51" stroke="url(#gWood)" stroke-width="4" stroke-linecap="round"/>
      <path d="M24 16 L24 35 M32 16 L32 37 M40 16 L40 34" stroke="url(#gGold)" stroke-width="3"/>
      <path d="M22 35 L26 35 L24 43 Z M30 37 L34 37 L32 45 Z M38 34 L42 34 L40 42 Z" fill="#232f3b"/>
      <ellipse cx="32" cy="49" rx="14" ry="4" fill="url(#gInkStone)" stroke="${INK}" stroke-width="1.2"/>
    `),
    gen_art_2: svgWrap(`${SHADOW}
      <path d="M10 15 L54 15 M15 15 L15 51 M49 15 L49 51 M10 51 L54 51" stroke="url(#gGold)" stroke-width="4" stroke-linecap="round"/>
      <path d="M23 15 L23 35 M32 15 L32 37 M41 15 L41 34" stroke="url(#gKingfisher)" stroke-width="3.2"/>
      <path d="M21 35 L25 35 L23 43 Z M30 37 L34 37 L32 45 Z M39 34 L43 34 L41 42 Z" fill="#1a222b"/>
      <rect x="20" y="45" width="24" height="7" rx="3" fill="url(#gPorcelain)" stroke="url(#gGold)" stroke-width="1.2"/>
    `),
    gen_art_3: svgWrap(`${SHADOW}
      <path d="M10 14 L54 14 M15 14 L15 51 M49 14 L49 51 M10 51 L54 51" stroke="url(#gGold)" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M23 14 L23 34 M32 14 L32 36 M41 14 L41 34" stroke="url(#gRed)" stroke-width="3.4"/>
      <path d="M21 34 L25 34 L23 42 Z M30 36 L34 36 L32 44 Z M39 34 L43 34 L41 42 Z" fill="#fff"/>
      <rect x="18" y="44" width="28" height="8" rx="3" fill="url(#gKingfisher)" stroke="url(#gGold)" stroke-width="1.3"/>
    `),
    gen_art_4: svgWrap(`${SHADOW}
      <circle cx="32" cy="32" r="25" fill="rgba(92,136,204,0.3)"/>
      <path d="M9 14 L55 14 M14 14 L14 52 M50 14 L50 52 M9 52 L55 52" stroke="url(#gGold)" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M23 14 L23 34 M32 14 L32 36 M41 14 L41 34" stroke="url(#gGold)" stroke-width="3.5"/>
      <path d="M21 34 L25 34 L23 42 Z M30 36 L34 36 L32 44 Z M39 34 L43 34 L41 42 Z" fill="url(#gRed)"/>
      <circle cx="32" cy="48" r="6" fill="url(#gGold)" stroke="${INK}" stroke-width="1.2"/>
    `),

    // ==================== 纹银 & 翡翠佩 ====================
    silver_1: svgWrap(`${SHADOW}
      <path d="M18 39 C18 29, 25 25, 32 25 C39 25, 46 29, 46 39 C46 47, 18 47, 18 39 Z" fill="url(#gSilver)" stroke="${INK}" stroke-width="1.5"/>
      <ellipse cx="32" cy="30" rx="8" ry="4.5" fill="#ffffff" stroke="#99acb8" stroke-width="1"/>
    `),
    silver_2: svgWrap(`${SHADOW}
      <path d="M11 35 C12 24, 21 26, 25 30 L39 30 C43 26, 52 24, 53 35 C53 47, 43 50, 32 50 C21 50, 11 47, 11 35 Z" fill="url(#gSilver)" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <ellipse cx="32" cy="30" rx="11" ry="6.5" fill="#ffffff" stroke="#8fa3b3" stroke-width="1.2"/>
      <path d="M18 40 Q32 45 46 40" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>
    `),
    silver_3: svgWrap(`${SHADOW}
      <path d="M24 17 L40 17 L36 24 L28 24 Z" fill="url(#gRed)" stroke="url(#gGold)" stroke-width="1.2"/>
      <path d="M16 42 C16 28, 23 23, 32 23 C41 23, 48 28, 48 42 C48 51, 40 53, 32 53 C24 53, 16 51, 16 42 Z" fill="url(#gSilver)" stroke="${INK}" stroke-width="1.5"/>
      <path d="M23 39 C26 34, 38 34, 41 39 C38 44, 26 44, 23 39 Z" fill="#8ea3b5" stroke="url(#gGold)" stroke-width="1"/>
    `),
    silver_4: svgWrap(`${SHADOW}
      <rect x="12" y="25" width="40" height="27" rx="5" fill="url(#gRed)" stroke="url(#gGold)" stroke-width="1.8"/>
      <path d="M12 28 C12 15, 52 15, 52 28 Z" fill="url(#gSilver)" stroke="${INK}" stroke-width="1.5"/>
      <rect x="27" y="28" width="10" height="10" rx="2" fill="url(#gGold)" stroke="${INK}" stroke-width="1.2"/>
    `),

    jade_1: svgWrap(`${SHADOW}
      <circle cx="32" cy="34" r="14" fill="url(#gJade)" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="32" cy="34" r="4.5" fill="url(#gPorcelain)" stroke="url(#gGold)" stroke-width="1.1"/>
      <ellipse cx="26" cy="27" rx="4" ry="2" transform="rotate(-30 26 27)" fill="#d4fff0" opacity="0.7"/>
    `),
    jade_2: svgWrap(`${SHADOW}
      <circle cx="32" cy="33" r="17" fill="url(#gJade)" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="32" cy="33" r="6" fill="url(#gPorcelain)" stroke="url(#gGold)" stroke-width="1.3"/>
      <path d="M19 36 C19 46, 32 51, 43 44" fill="none" stroke="url(#gGold)" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="25" cy="25" r="2.2" fill="#d9fff0"/>
    `),
    jade_3: svgWrap(`${SHADOW}
      <circle cx="32" cy="34" r="19" fill="url(#gJade)" stroke="url(#gGold)" stroke-width="1.8"/>
      <circle cx="32" cy="34" r="7" fill="url(#gGold)" stroke="${INK}" stroke-width="1.2"/>
      <path d="M23 14 L27 8 L32 12 L37 8 L41 14 Z" fill="url(#gGold)" stroke="${INK}" stroke-width="1.2"/>
      <path d="M32 53 L32 59 M28 54 L26 59 M36 54 L38 59" stroke="url(#gRed)" stroke-width="2" stroke-linecap="round"/>
    `),

    // ==================== 5. 御苑百花线 (flower 1-6) ====================
    flower_1: svgWrap(`${SHADOW}
      <!-- 含苞花蕾 -->
      <path d="M32 52 L32 32" stroke="#367a4d" stroke-width="3" stroke-linecap="round"/>
      <path d="M32 45 C22 44, 18 37, 25 35 C28 38, 30 42, 32 45 Z" fill="url(#gJade)" stroke="${INK}" stroke-width="1.2"/>
      <path d="M32 42 C42 41, 46 34, 39 32 C36 35, 34 39, 32 42 Z" fill="url(#gJade)" stroke="${INK}" stroke-width="1.2"/>
      <path d="M24 28 C24 15, 32 11, 32 11 C32 11, 40 15, 40 28 C40 34, 24 34, 24 28 Z" fill="url(#gRose)" stroke="${INK}" stroke-width="1.5"/>
      <path d="M26 28 C28 21, 36 21, 38 28" fill="none" stroke="#fff0f4" stroke-width="1.6"/>
    `),
    flower_2: svgWrap(`${SHADOW}
      <!-- 素雅白玉兰 -->
      <path d="M18 52 Q28 42 33 28" fill="none" stroke="url(#gWood)" stroke-width="3.2" stroke-linecap="round"/>
      <ellipse cx="26" cy="27" rx="7" ry="12" transform="rotate(-28 26 27)" fill="url(#gPorcelain)" stroke="${INK}" stroke-width="1.3"/>
      <ellipse cx="40" cy="27" rx="7" ry="12" transform="rotate(28 40 27)" fill="url(#gPorcelain)" stroke="${INK}" stroke-width="1.3"/>
      <ellipse cx="33" cy="22" rx="7.5" ry="13" fill="#ffffff" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="33" cy="26" r="3" fill="url(#gGold)"/>
    `),
    flower_3: svgWrap(`${SHADOW}
      <!-- 碎玉垂丝海棠 -->
      <path d="M13 22 Q32 15 51 24" fill="none" stroke="url(#gWood)" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M24 20 L24 33 M40 20 L40 35" stroke="#5a8f63" stroke-width="1.8"/>
      <g transform="translate(24,38)">
        <circle cx="0" cy="-6" r="6" fill="url(#gRose)" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="-6" cy="1" r="6" fill="url(#gRose)" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="6" cy="1" r="6" fill="url(#gRose)" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="0" cy="5" r="6" fill="url(#gRose)" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="0" cy="0" r="3.2" fill="url(#gGold)"/>
      </g>
      <g transform="translate(41,41) scale(0.85)">
        <circle cx="0" cy="-6" r="6" fill="url(#gRose)" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="-6" cy="1" r="6" fill="url(#gRose)" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="6" cy="1" r="6" fill="url(#gRose)" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="0" cy="0" r="3.2" fill="url(#gGold)"/>
      </g>
    `),
    flower_4: svgWrap(`${SHADOW}
      <!-- 傲雪朱砂红梅 -->
      <path d="M12 49 Q28 36 51 16" fill="none" stroke="url(#gWood)" stroke-width="3.6" stroke-linecap="round"/>
      <g transform="translate(26,35)">
        <circle cx="0" cy="-7" r="6.2" fill="url(#gRed)" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="-7" cy="0" r="6.2" fill="url(#gRed)" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="7" cy="0" r="6.2" fill="url(#gRed)" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="-4" cy="6" r="6" fill="url(#gRed)" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="4" cy="6" r="6" fill="url(#gRed)" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="0" cy="1" r="3.4" fill="url(#gGold)"/>
      </g>
      <g transform="translate(42,23) scale(0.82)">
        <circle cx="0" cy="-7" r="6.2" fill="url(#gRed)" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="-7" cy="0" r="6.2" fill="url(#gRed)" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="7" cy="0" r="6.2" fill="url(#gRed)" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="0" cy="5" r="6" fill="url(#gRed)" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="0" cy="0" r="3.2" fill="url(#gGold)"/>
      </g>
      <circle cx="18" cy="24" r="2.2" fill="#fff"/><circle cx="48" cy="39" r="2" fill="#fff"/>
    `),
    flower_5: svgWrap(`${SHADOW}
      <!-- 国色天香牡丹 -->
      <path d="M14 45 C18 35, 28 40, 32 48 C36 40, 46 35, 50 45 C42 52, 22 52, 14 45 Z" fill="url(#gJade)" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="22" cy="30" r="10" fill="url(#gPurple)" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="42" cy="30" r="10" fill="url(#gPurple)" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="32" cy="21" r="11" fill="url(#gRose)" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="32" cy="34" r="11" fill="url(#gRose)" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="32" cy="29" r="8.5" fill="#ffb8cb" stroke="url(#gGold)" stroke-width="1.2"/>
      <circle cx="32" cy="29" r="4.2" fill="url(#gGold)"/>
    `),
    flower_6: svgWrap(`${SHADOW}
      <!-- 掐丝珐琅百花宝瓶 -->
      <path d="M22 33 L42 33 L46 47 C46 53, 18 53, 18 47 Z" fill="url(#gKingfisher)" stroke="url(#gGold)" stroke-width="1.8"/>
      <rect x="25" y="26" width="14" height="8" rx="2" fill="url(#gGold)" stroke="${INK}" stroke-width="1.2"/>
      <path d="M20 42 Q32 47 44 42" fill="none" stroke="url(#gGold)" stroke-width="1.6"/>
      <circle cx="22" cy="21" r="7.5" fill="url(#gRose)" stroke="${INK}" stroke-width="1.1"/>
      <circle cx="42" cy="21" r="7.5" fill="url(#gPurple)" stroke="${INK}" stroke-width="1.1"/>
      <circle cx="32" cy="15" r="8.5" fill="url(#gRed)" stroke="url(#gGold)" stroke-width="1.2"/>
      <circle cx="32" cy="15" r="3" fill="url(#gGold)"/>
      <circle cx="22" cy="21" r="2.2" fill="url(#gGold)"/>
      <circle cx="42" cy="21" r="2.2" fill="url(#gGold)"/>
    `),

    // ==================== 第5大发射器：青花御花盆 (gen_flower 1-4) ====================
    gen_flower_1: svgWrap(`${SHADOW}
      <path d="M16 32 L48 32 L43 52 C42 54, 22 54, 21 52 Z" fill="url(#gBluePorcelain)" stroke="${INK}" stroke-width="1.6"/>
      <path d="M19 40 Q32 46 45 40" fill="none" stroke="#2c63a6" stroke-width="2.2"/>
      <ellipse cx="32" cy="32" rx="16" ry="4.5" fill="#7a4c32" stroke="${INK}" stroke-width="1.3"/>
      <path d="M32 30 L32 16" stroke="#2f8552" stroke-width="2.6"/>
      <circle cx="32" cy="16" r="6" fill="url(#gRose)" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="32" cy="16" r="2" fill="url(#gGold)"/>
    `),
    gen_flower_2: svgWrap(`${SHADOW}
      <path d="M14 30 L50 30 L45 52 C44 54, 20 54, 19 52 Z" fill="url(#gRose)" stroke="url(#gGold)" stroke-width="1.6"/>
      <rect x="12" y="27" width="40" height="5.5" rx="2" fill="url(#gGold)" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="24" cy="21" r="6.5" fill="url(#gPorcelain)" stroke="${INK}" stroke-width="1.1"/>
      <circle cx="40" cy="21" r="6.5" fill="url(#gRed)" stroke="${INK}" stroke-width="1.1"/>
      <circle cx="32" cy="16" r="7" fill="url(#gRose)" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="32" cy="16" r="2.5" fill="url(#gGold)"/>
    `),
    gen_flower_3: svgWrap(`${SHADOW}
      <rect x="12" y="28" width="40" height="24" rx="4" fill="url(#gJade)" stroke="url(#gGold)" stroke-width="1.8"/>
      <circle cx="23" cy="22" r="7" fill="url(#gPurple)" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="41" cy="22" r="7" fill="url(#gRed)" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="32" cy="17" r="8" fill="url(#gRose)" stroke="url(#gGold)" stroke-width="1.3"/>
      <circle cx="32" cy="40" r="5" fill="url(#gGold)"/>
    `),
    gen_flower_4: svgWrap(`${SHADOW}
      <rect x="10" y="23" width="44" height="29" rx="5" fill="url(#gGold)" stroke="${INK}" stroke-width="1.6"/>
      <path d="M9 24 L32 10 L55 24 Z" fill="url(#gPurple)" stroke="url(#gGold)" stroke-width="1.6" stroke-linejoin="round"/>
      <circle cx="23" cy="37" r="6" fill="url(#gRose)" stroke="${INK}" stroke-width="1.1"/>
      <circle cx="41" cy="37" r="6" fill="url(#gRed)" stroke="${INK}" stroke-width="1.1"/>
      <circle cx="32" cy="33" r="7" fill="url(#gPorcelain)" stroke="url(#gGold)" stroke-width="1.2"/>
    `),

    // ==================== 6. 皇家御赐宝箱 (chest 1-3) ====================
    chest_1: svgWrap(`${SHADOW}
      <!-- 1阶：铜扣小木匣 -->
      <rect x="12" y="24" width="40" height="28" rx="4" fill="url(#gWood)" stroke="${INK}" stroke-width="1.6"/>
      <path d="M11 26 C11 16, 53 16, 53 26 Z" fill="#a8643a" stroke="${INK}" stroke-width="1.6"/>
      <rect x="11" y="24" width="42" height="4.5" fill="url(#gGold)" stroke="${INK}" stroke-width="1"/>
      <rect x="27" y="24" width="10" height="11" rx="2" fill="url(#gGold)" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="32" cy="30" r="2" fill="${INK}"/>
    `),
    chest_2: svgWrap(`${SHADOW}
      <!-- 2阶：描金朱漆宝匣 -->
      <circle cx="32" cy="32" r="24" fill="rgba(245,204,102,0.28)"/>
      <rect x="11" y="23" width="42" height="29" rx="5" fill="url(#gRed)" stroke="url(#gGold)" stroke-width="2"/>
      <path d="M10 26 C10 13, 54 13, 54 26 Z" fill="url(#gRed)" stroke="url(#gGold)" stroke-width="2"/>
      <rect x="10" y="24" width="44" height="5" fill="url(#gGold)"/>
      <rect x="26" y="23" width="12" height="13" rx="2.5" fill="url(#gGold)" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="32" cy="29.5" r="2.6" fill="url(#gJade)"/>
      <circle cx="17" cy="18" r="2" fill="#fff6cc"/><circle cx="47" cy="18" r="2" fill="#fff6cc"/>
    `),
    chest_3: svgWrap(`${SHADOW}
      <!-- 满阶：紫禁九龙御宝箱 -->
      <circle cx="32" cy="32" r="26" fill="rgba(255,217,102,0.42)"/>
      <rect x="9" y="23" width="46" height="30" rx="5" fill="url(#gGold)" stroke="${INK}" stroke-width="1.8"/>
      <path d="M9 26 C9 12, 55 12, 55 26 Z" fill="url(#gRed)" stroke="url(#gGold)" stroke-width="2.2"/>
      <rect x="14" y="30" width="36" height="18" rx="3" fill="url(#gRed)" stroke="#fff0b3" stroke-width="1.2"/>
      <path d="M22 15 L27 8 L32 13 L37 8 L42 15 Z" fill="url(#gGold)" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>
      <rect x="26" y="24" width="12" height="13" rx="2.5" fill="url(#gGold)" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="32" cy="30.5" r="3" fill="url(#gJade)" stroke="#fff"/>
    `),

    // ==================== 7. 3大清宫奇宝神物 (relics) ====================
    relic_upgrade_1: svgWrap(`${SHADOW}
      <!-- 点金玉如意：碧玉如意 + 金星光芒 -->
      <circle cx="32" cy="32" r="23" fill="rgba(242,207,128,0.32)"/>
      <path d="M14 48 C18 39, 28 34, 38 25" fill="none" stroke="url(#gJade)" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M14 48 C18 39, 28 34, 38 25" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round" opacity="0.45"/>
      <path d="M31 19 C32 10, 48 10, 50 19 C51 27, 41 31, 35 28 C30 26, 30 22, 31 19 Z" fill="url(#gJade)" stroke="url(#gGold)" stroke-width="1.8"/>
      <circle cx="41" cy="19" r="3.5" fill="url(#gGold)"/>
      <path d="M17 16 L19 21 L24 23 L19 25 L17 30 L15 25 L10 23 L15 21 Z" fill="url(#gGold)" stroke="${INK}" stroke-width="0.9"/>
      <path d="M47 36 L48.5 40 L52.5 41.5 L48.5 43 L47 47 L45.5 43 L41.5 41.5 L45.5 40 Z" fill="url(#gGold)"/>
    `),
    relic_copy_1: svgWrap(`${SHADOW}
      <!-- 乾坤复制锦囊：紫金织锦双影宝袋 -->
      <circle cx="32" cy="32" r="23" fill="rgba(165,112,224,0.28)"/>
      <path d="M24 14 L40 14 L36 22 L28 22 Z" fill="url(#gGold)" stroke="${INK}" stroke-width="1.4"/>
      <path d="M15 41 C15 26, 22 21, 32 21 C42 21, 49 26, 49 41 C49 51, 41 53, 32 53 C23 53, 15 51, 15 41 Z" fill="url(#gPurple)" stroke="url(#gGold)" stroke-width="1.8"/>
      <circle cx="28" cy="38" r="6" fill="none" stroke="url(#gGold)" stroke-width="2"/>
      <circle cx="36" cy="38" r="6" fill="none" stroke="#fff2bf" stroke-width="2"/>
    `),
    relic_scissors_1: svgWrap(`${SHADOW}
      <!-- 破帘金剪：鎏金雕凤宫廷剪刀 -->
      <circle cx="32" cy="32" r="22" fill="rgba(242,207,128,0.28)"/>
      <path d="M23 36 L48 13 L45 25 L26 39 Z" fill="url(#gSilver)" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M39 36 L16 13 L19 25 L36 39 Z" fill="url(#gSilver)" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
      <circle cx="21" cy="45" r="7.5" fill="none" stroke="url(#gGold)" stroke-width="4"/>
      <circle cx="43" cy="45" r="7.5" fill="none" stroke="url(#gGold)" stroke-width="4"/>
      <circle cx="32" cy="32" r="3.2" fill="url(#gRed)" stroke="url(#gGold)" stroke-width="1.2"/>
    `),
  };

  // ==================== 高清工笔古风人物立绘 (assets/img/char_*.jpg) ====================
  const CHARACTER_IMG_MAP = {
    zhenhuan: 'assets/img/char_zhenhuan.jpg',
    meizhuang: 'assets/img/char_meizhuang.jpg',
    huafei: 'assets/img/char_huafei.jpg',
    lingrong: 'assets/img/char_lingrong.jpg',
    jinxi: 'assets/img/char_jinxi.jpg',
    wenshichu: 'assets/img/char_wenshichu.jpg',
    guojunwang: 'assets/img/char_guojunwang.jpg',
  };

  function getCharacterSvg(charId) {
    const src = CHARACTER_IMG_MAP[charId] || CHARACTER_IMG_MAP.zhenhuan;
    return `<img src="${src}" alt="${charId}" class="char-portrait-img" draggable="false" />`;
  }

  // ==================== 典雅清宫 UI 专用图标 ====================
  const UI_SVGS = {
    vault: svgWrap(`
      <ellipse cx="32" cy="57" rx="19" ry="4" fill="rgba(52,24,16,0.25)"/>
      <rect x="11" y="21" width="42" height="33" rx="5" fill="url(#gWood)" stroke="url(#gGold)" stroke-width="1.8"/>
      <path d="M11 25 C11 13, 53 13, 53 25 Z" fill="url(#gRed)" stroke="url(#gGold)" stroke-width="1.6"/>
      <rect x="11" y="23" width="42" height="4" fill="url(#gGold)"/>
      <rect x="26" y="24" width="12" height="12" rx="2.5" fill="url(#gGold)" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="32" cy="30" r="2" fill="${INK}"/>
    `),
    energy_inf: svgWrap(`
      <path d="M35 7 L16 35 L30 35 L27 57 L48 27 L34 27 Z" fill="url(#gKingfisher)" stroke="url(#gGold)" stroke-width="2" stroke-linejoin="round"/>
      <path d="M33 15 L22 32 L29 32" fill="none" stroke="#d9f7ff" stroke-width="1.8" stroke-linecap="round"/>
    `),
    silver_icon: ITEM_SVGS.silver_2,
    jade_icon: ITEM_SVGS.jade_2,
    palace_build: svgWrap(`
      <path d="M7 31 Q32 10 57 31 L52 34 L12 34 Z" fill="url(#gGold)" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
      <rect x="15" y="34" width="34" height="21" rx="1.5" fill="url(#gRed)" stroke="url(#gGold)" stroke-width="1.3"/>
      <rect x="26" y="40" width="12" height="15" rx="1.5" fill="url(#gGold)" stroke="${INK}" stroke-width="1.1"/>
      <path d="M21 34 L21 55 M43 34 L43 55" stroke="url(#gGold)" stroke-width="1.6"/>
    `),
    shop_palace: svgWrap(`
      <rect x="12" y="26" width="40" height="28" rx="3" fill="url(#gPorcelain)" stroke="url(#gGold)" stroke-width="1.6"/>
      <path d="M8 27 Q32 11 56 27 Z" fill="url(#gJade)" stroke="url(#gGold)" stroke-width="1.6" stroke-linejoin="round"/>
      <circle cx="32" cy="40" r="8" fill="url(#gGold)" stroke="${INK}" stroke-width="1.3"/>
      <rect x="29.5" y="37.5" width="5" height="5" fill="url(#gPorcelain)" stroke="${INK}" stroke-width="1"/>
    `),
    edict_scroll: svgWrap(`
      <rect x="12" y="19" width="40" height="26" rx="2.5" fill="url(#gGold)" stroke="${INK}" stroke-width="1.5"/>
      <rect x="8" y="15" width="6.5" height="34" rx="3" fill="url(#gRed)" stroke="url(#gGold)" stroke-width="1.2"/>
      <rect x="49.5" y="15" width="6.5" height="34" rx="3" fill="url(#gRed)" stroke="url(#gGold)" stroke-width="1.2"/>
      <path d="M22 27 L42 27 M22 32.5 L42 32.5 M26 38 L38 38" stroke="#7d4312" stroke-width="1.8" stroke-linecap="round"/>
    `),
    trash: svgWrap(`
      <rect x="19" y="22" width="26" height="31" rx="3" fill="url(#gPorcelain)" stroke="${INK}" stroke-width="1.6"/>
      <path d="M14 22 L50 22 M25 15 L39 15 L41 22 L23 22 Z" fill="url(#gGold)" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M26 29 L26 46 M32 29 L32 46 M38 29 L38 46" stroke="url(#gRed)" stroke-width="2" stroke-linecap="round"/>
    `),
    heart_lock: svgWrap(`
      <path d="M23 25 C23 14, 41 14, 41 25" fill="none" stroke="${INK}" stroke-width="3.2"/>
      <path d="M23 25 C23 14, 41 14, 41 25" fill="none" stroke="url(#gGold)" stroke-width="1.6"/>
      <path d="M32 54 C14 43, 13 24, 24 23 C29 23, 32 27, 32 27 C32 27, 35 23, 40 23 C51 24, 50 43, 32 54 Z" fill="url(#gGold)" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <circle cx="32" cy="36" r="2.6" fill="${INK}"/>
      <path d="M32 38.5 L32 43.5" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    `),
    cloud_watermark: svgWrap(`
      <path d="M14 38 C14 31, 22 29, 25 32 C27 24, 41 24, 43 32 C49 30, 52 38, 46 41 L18 41 C15 41, 14 40, 14 38 Z" fill="rgba(166,134,92,0.14)"/>
    `),
  };

  // 高清手绘透明 PNG 工笔棋子优先表（16款核心高频棋子直接使用工笔厚涂透明贴图！）
  const PAINTED_ICON_KEYS = new Set([
    'makeup_1', 'makeup_2', 'makeup_3', 'makeup_4',
    'food_1', 'food_2', 'food_3', 'food_4',
    'herb_1', 'herb_2', 'herb_3', 'herb_4', 'herb_5', 'herb_6', 'herb_7',
    'art_1',
  ]);

  function getItemSvg(chain, level) {
    const key = `${chain}_${level}`;
    if (PAINTED_ICON_KEYS.has(key)) {
      return `<img src="assets/img/icons/${key}.png" alt="" class="item-img" draggable="false" />`;
    }
    return ITEM_SVGS[key] || ITEM_SVGS.makeup_1;
  }

  const Assets = {
    getItemSvg,
    getCharacterSvg,
    UI_SVGS,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Assets;
  } else {
    root.PalaceMerge = root.PalaceMerge || {};
    root.PalaceMerge.Assets = Assets;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
