/**
 * 甄嬛传：宫廷合成 · 无限体力版 — 交互视图控制器
 * 支持触屏/鼠标拖拽合成、半掀/紧闭粉金锦帘揭幕、五声音阶音效、后宫位份晋升与弹窗管理。
 */
(function (root) {
  'use strict';

  const { Config, PalaceGameEngine, isVaultCell, Assets, Audio } = root.PalaceMerge;

  const engine = new PalaceGameEngine();
  const sound = new Audio.PalaceSoundManager();
  {
    const initSt = engine.getState();
    sound.configure({
      sfxEnabled: initSt.soundEnabled,
      bgmEnabled: initSt.bgmEnabled,
      voiceEnabled: initSt.voiceEnabled,
      bgmTrack: initSt.bgmTrack,
    });
  }

  // DOM 引用
  const elRankAvatarBtn = document.getElementById('rankAvatarBtn');
  const elPlayerPortrait = document.getElementById('playerPortrait');
  const elRankNum = document.getElementById('rankNum');
  const elEnergyBadge = document.getElementById('energyBadge');
  const elSilverVal = document.getElementById('silverVal');
  const elJadeVal = document.getElementById('jadeVal');
  const elBtnSound = document.getElementById('btnSound');
  const elBtnHint = document.getElementById('btnHint');
  const elBtnSettings = document.getElementById('btnSettings');

  const elRankGoalCard = document.getElementById('rankGoalCard');
  const elRankTitleTag = document.getElementById('rankTitleTag');
  const elRankEdictIcon = document.getElementById('rankEdictIcon');
  const elRankProgressFill = document.getElementById('rankProgressFill');
  const elRankProgressText = document.getElementById('rankProgressText');
  const elOrdersContainer = document.getElementById('ordersContainer');
  const elComboFill = document.getElementById('comboFill');
  const elComboText = document.getElementById('comboText');
  const elBtnEventPill = document.getElementById('btnEventPill');
  const elEventPillText = document.getElementById('eventPillText');

  const elBoardGrid = document.getElementById('boardGrid');
  const elInfoTitle = document.getElementById('infoTitle');
  const elInfoDesc = document.getElementById('infoDesc');
  const elBtnChainInfo = document.getElementById('btnChainInfo');
  const elInfoActions = document.getElementById('infoActions');
  const elBtnUpgrade = document.getElementById('btnUpgrade');
  const elUpgradeRedDot = document.getElementById('upgradeRedDot');
  const elBtnShop = document.getElementById('btnShop');

  const elDragGhost = document.getElementById('dragGhost');
  const elFxLayer = document.getElementById('fxLayer');
  const elVoiceBanner = document.getElementById('voiceBanner');
  const elToastContainer = document.getElementById('toastContainer');
  const elModalOverlay = document.getElementById('modalOverlay');
  const elModalTitle = document.getElementById('modalTitle');
  const elModalBody = document.getElementById('modalBody');
  const elModalClose = document.getElementById('modalClose');

  // 静态宫廷图标注入
  elPlayerPortrait.innerHTML = Assets.getCharacterSvg('zhenhuan');
  document.getElementById('iconEnergy').innerHTML = Assets.UI_SVGS.energy_inf;
  document.getElementById('iconSilver').innerHTML = Assets.UI_SVGS.silver_icon;
  document.getElementById('iconJade').innerHTML = Assets.UI_SVGS.jade_icon;
  document.getElementById('iconPalace').innerHTML = Assets.UI_SVGS.palace_build;
  document.getElementById('iconShop').innerHTML = Assets.UI_SVGS.shop_palace;
  elRankEdictIcon.innerHTML = Assets.UI_SVGS.edict_scroll;

  // UI 状态
  let selectedCell = null;
  let hintPair = null;
  let idleTimer = null;
  let lastAnimMap = {};
  let activeModal = null; // null | 'vault' | 'shop' | 'upgrade' | 'chain' | 'rank' | 'char' | 'edict' | 'music' | 'settings'
  let upgradeTab = 'upgrades';
  let chainModalId = null;
  let charModalId = null;
  let edictData = null;
  let dragState = null;
  let voiceBannerTimer = null;

  // 首次点击/触屏解锁浏览器音频上下文并缓启古风配乐
  const onFirstGesture = () => {
    sound.unlockOnGesture();
  };
  document.addEventListener('pointerdown', onFirstGesture, { once: true, capture: true });

  function announceVoice(charId, speakerName, line) {
    if (!line) return;
    const isEdict = charId === 'edict';
    const avatarHtml = isEdict
      ? Assets.UI_SVGS.edict_scroll
      : Assets.getCharacterSvg(charId);

    elVoiceBanner.innerHTML = `
      <div class="voice-banner-avatar">${avatarHtml}</div>
      <div class="voice-banner-content">
        <div class="voice-banner-speaker">${speakerName}</div>
        <div class="voice-banner-line">“${line}”</div>
      </div>
    `;
    elVoiceBanner.classList.remove('hidden');
    if (voiceBannerTimer) clearTimeout(voiceBannerTimer);
    voiceBannerTimer = setTimeout(() => {
      elVoiceBanner.classList.add('hidden');
    }, 3800);

    sound.speak(line, charId);
  }

  // ==================== 气泡与粒子动效 ====================
  function showToast(msg) {
    const pill = document.createElement('div');
    pill.className = 'toast-pill';
    pill.textContent = msg;
    elToastContainer.appendChild(pill);
    setTimeout(() => pill.remove(), 2350);
  }

  function getCellCenter(r, c) {
    const cellEl = (cellNodes[r] && cellNodes[r][c]) || elBoardGrid.querySelector(`.cell[data-r="${r}"][data-c="${c}"]`);
    if (!cellEl) return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const rect = cellEl.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  }

  function spawnFloatText(x, y, text, color) {
    const el = document.createElement('div');
    el.className = 'float-pop';
    el.textContent = text;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    if (color) el.style.color = color;
    elFxLayer.appendChild(el);
    setTimeout(() => el.remove(), 960);
  }

  function spawnBurst(x, y, colors) {
    const palette = colors || ['#ffd866', '#ff9eb8', '#63d9b5', '#fff6dc', '#f07178'];
    for (let i = 0; i < 10; i++) {
      const dot = document.createElement('div');
      dot.className = 'sparkle-burst';
      const angle = (Math.PI * 2 * i) / 10 + Math.random() * 0.4;
      const dist = 24 + Math.random() * 28;
      dot.style.left = x + 'px';
      dot.style.top = y + 'px';
      dot.style.background = palette[i % palette.length];
      dot.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
      dot.style.setProperty('--dy', Math.sin(angle) * dist + 'px');
      elFxLayer.appendChild(dot);
      setTimeout(() => dot.remove(), 580);
    }
  }

  // ==================== 智能合成提示 ====================
  function resetIdleTimer() {
    hintPair = null;
    if (idleTimer) clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      if (activeModal || dragState) return;
      const pair = engine.findMergeHint();
      if (pair) {
        hintPair = pair;
        applyHintClasses();
      }
    }, 4500);
  }

  function applyHintClasses() {
    elBoardGrid.querySelectorAll('.anim-hint').forEach((el) => el.classList.remove('anim-hint'));
    if (!hintPair) return;
    for (const pos of hintPair) {
      const itemEl = elBoardGrid.querySelector(`.cell[data-r="${pos.r}"][data-c="${pos.c}"] .board-item`);
      if (itemEl) itemEl.classList.add('anim-hint');
    }
  }

  // ==================== 核心引擎事件响应 ====================
  engine.on((ev) => {
    if (ev.type === 'spawn') {
      sound.playPop();
      lastAnimMap[`${ev.to.r}_${ev.to.c}`] = 'anim-pop';
    } else if (ev.type === 'chest_loot') {
      sound.playCoin();
      lastAnimMap[`${ev.to.r}_${ev.to.c}`] = 'anim-pop';
      const pt = getCellCenter(ev.to.r, ev.to.c);
      const def = Config.getItemDef(ev.item.chain, ev.item.level);
      spawnBurst(pt.x, pt.y, ['#ffd866', '#ff9eb8', '#63d9b5', '#fff']);
      spawnFloatText(pt.x, pt.y - 8, `开出【${def ? def.name : '珍宝'}】!`, '#fff3a8');
      if (ev.exhausted) {
        sound.playOrderComplete();
        showToast('宝箱珍品已全部收入囊中！');
      }
    } else if (ev.type === 'relic_used') {
      sound.playOrderComplete();
      lastAnimMap[`${ev.at.r}_${ev.at.c}`] = 'anim-merge';
      if (ev.extra) lastAnimMap[`${ev.extra.r}_${ev.extra.c}`] = 'anim-pop';
      const pt = getCellCenter(ev.at.r, ev.at.c);
      spawnBurst(pt.x, pt.y, ['#d4a6ff', '#ffd866', '#ffffff']);
      const msgMap = {
        upgrade: '玉如意点金升阶!',
        copy: '乾坤锦囊复制成功!',
        cut_curtain: '金剪破帘开宝!',
        split: '金剪一分为二!',
      };
      spawnFloatText(pt.x, pt.y - 10, msgMap[ev.action] || '奇宝显灵!', '#f2d4ff');
      showToast(`✨ ${msgMap[ev.action] || '奇宝显灵！'}`);
    } else if (ev.type === 'merge') {
      sound.playMerge(ev.item.level);
      if (ev.unlocked || (ev.openedCurtains && ev.openedCurtains.length > 0)) {
        sound.playCurtainOpen();
      }
      lastAnimMap[`${ev.to.r}_${ev.to.c}`] = 'anim-merge';
      const pt = getCellCenter(ev.to.r, ev.to.c);
      const def = Config.getItemDef(ev.item.chain, ev.item.level);
      spawnBurst(pt.x, pt.y);
      spawnFloatText(pt.x, pt.y - 10, `${def ? def.name : '雅物'} ${ev.item.level}阶`, '#fff4b8');

      if (ev.comboReward && ev.comboReward.where !== 'none') {
        if (ev.comboReward.at) lastAnimMap[`${ev.comboReward.at.r}_${ev.comboReward.at.c}`] = 'anim-pop';
        sound.playOrderComplete();
        showToast('🎁 盛宠连合达成 8 次！御赐一只【铜扣小木匣】宝箱！');
      }

      if (ev.openedCurtains && ev.openedCurtains.length > 0) {
        for (const oc of ev.openedCurtains) {
          lastAnimMap[`${oc.r}_${oc.c}`] = 'anim-pop';
          const cpt = getCellCenter(oc.r, oc.c);
          spawnBurst(cpt.x, cpt.y, ['#ffb8c9', '#ffd866', '#ffffff']);
          spawnFloatText(cpt.x, cpt.y, '锦帘揭开!', '#ffd6e0');
        }
      }
      if (ev.bonusDrop) {
        lastAnimMap[`${ev.bonusDrop.at.r}_${ev.bonusDrop.at.c}`] = 'anim-pop';
        const bpt = getCellCenter(ev.bonusDrop.at.r, ev.bonusDrop.at.c);
        spawnFloatText(bpt.x, bpt.y, '御赐掉落!', '#8ef5c8');
      }
    } else if (ev.type === 'discover') {
      const def = Config.getItemDef(ev.chain, ev.level);
      showToast(`收录宫廷新图鉴【${def ? def.name : ''}】，赏赐 +${ev.rewardJade} 玉佩`);
    } else if (ev.type === 'collect') {
      sound.playCoin();
      const pt = getCellCenter(ev.at.r, ev.at.c);
      spawnBurst(pt.x, pt.y, ['#e3edf5', '#52d1a0', '#ffd866']);
      spawnFloatText(pt.x, pt.y, `+${ev.amount} ${ev.collectType === 'silver' ? '纹银' : '玉佩'}`, '#fff5b8');
    } else if (ev.type === 'order_delivered') {
      sound.playOrderComplete();
      const rect = elOrdersContainer.getBoundingClientRect();
      spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2);
      spawnFloatText(rect.left + rect.width / 2, rect.top + 32, `+${ev.gainedSilver}纹银  +${ev.gainedJade}玉佩`, '#ffef99');
      const ch = Config.CHARACTERS.find((c) => c.id === ev.order.characterId) || Config.CHARACTERS[0];
      const line = sound.pickDeliverLine(ch.id);
      announceVoice(ch.id, `${ch.name} · ${ch.title}`, line);
      if (ev.chestDelivered && ev.chestDelivered.where !== 'none') {
        if (ev.chestDelivered.at) lastAnimMap[`${ev.chestDelivered.at.r}_${ev.chestDelivered.at.c}`] = 'anim-pop';
        showToast('🎁 御前急旨额外赏赐一只【宫廷宝箱】！双击开箱或合成大宝箱！');
      }
      if (ev.triggeredEvent) {
        setTimeout(() => {
          if (!activeModal && engine.getState().pendingEvent) {
            openModal('event');
          }
        }, 700);
      }
      if (ev.promotionReady) {
        showToast('圣旨已至！轻点左侧位份卷轴接旨晋封！');
      }
    } else if (ev.type === 'event_resolved') {
      sound.playOrderComplete();
      showToast('✨ 奇遇抉择已生效，赏赐已送至案几/百宝箱！');
    } else if (ev.type === 'promotion') {
      sound.playPromotionGong();
      const rect = elRankGoalCard.getBoundingClientRect();
      spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2);
      edictData = ev;
      openModal('edict');
      announceVoice('edict', '御前宣旨', `奉天承运，皇帝诏曰：着即晋封为${ev.rankTitle}，特赐纹银玉佩，钦此！`);
    } else if (ev.type === 'board_full') {
      sound.playError();
      showToast('桌案满啦！合成相同雅物，或拖至右下角紫檀百宝箱收纳吧~');
      const vaultEl = elBoardGrid.querySelector('.vault-cell');
      if (vaultEl) {
        vaultEl.classList.add('anim-shake');
        setTimeout(() => vaultEl.classList.remove('anim-shake'), 350);
      }
    } else if (ev.type === 'vault_full') {
      sound.playError();
      showToast('百宝箱满啦！点击右下角紫檀宝箱可取出雅物或扩容格位~');
    } else if (ev.type === 'vault_store') {
      sound.playPop();
      showToast('已妥善收纳进紫檀百宝箱 ✨');
    } else if (ev.type === 'vault_take') {
      sound.playPop();
      lastAnimMap[`${ev.to.r}_${ev.to.c}`] = 'anim-pop';
    } else if (ev.type === 'sell') {
      sound.playCoin();
      const pt = getCellCenter(ev.at.r, ev.at.c);
      spawnFloatText(pt.x, pt.y, `+${ev.silver} 纹银`, '#fff5b8');
    }
  });

  // ==================== 界面渲染 ====================
  function renderAll() {
    const state = engine.getState();
    const { orderStatuses, matchedCells } = engine.evaluateOrders();
    const rankInfo = Config.getRankInfo(state.rankLevel);

    elRankNum.textContent = state.rankLevel;
    elSilverVal.textContent = state.silver;
    elJadeVal.textContent = state.jade;
    const anyAudioOn = state.bgmEnabled || state.soundEnabled || state.voiceEnabled;
    elBtnSound.textContent = anyAudioOn ? '乐' : '静';

    const canUpgrade = Config.PALACE_UPGRADES.some(
      (u) => !state.upgrades.includes(u.id) && state.silver >= u.cost
    );
    elUpgradeRedDot.classList.toggle('hidden', !canUpgrade);

    // 位份晋升进度卡
    const pct = Math.min(100, Math.round((state.rankProgress / state.rankGoal) * 100));
    elRankProgressFill.style.width = pct + '%';
    elRankProgressText.textContent = `${Math.min(state.rankProgress, state.rankGoal)}/${state.rankGoal}`;
    const ready = state.promotionReady || state.rankProgress >= state.rankGoal;
    elRankGoalCard.classList.toggle('promo-ready', ready);
    elRankTitleTag.textContent = ready ? '奉旨晋升!' : rankInfo.title;

    // 盛宠连合进度条 & 后宫奇遇提示
    const combo = state.comboCount || 0;
    elComboFill.style.width = Math.min(100, Math.round((combo / Config.COMBO_GOAL) * 100)) + '%';
    elComboText.textContent = `${combo}/${Config.COMBO_GOAL} · 满赠宝箱`;

    const hasEvent = !!state.pendingEvent;
    elBtnEventPill.classList.toggle('event-ready', hasEvent);
    if (hasEvent) {
      elEventPillText.textContent = '✨ 突发奇遇!';
    } else {
      const rem = state.stats.orders % Config.EVENT_EVERY_ORDERS;
      elEventPillText.textContent = `奇遇 ${rem}/${Config.EVENT_EVERY_ORDERS}`;
    }

    renderOrders(orderStatuses);
    renderBoard(state, matchedCells);
    renderInfoBar(state);

    if (activeModal) renderModalContent();
    lastAnimMap = {};
  }

  let lastOrdersSig = '';
  const cellNodes = Array.from({ length: Config.GRID_ROWS }, () => Array(Config.GRID_COLS).fill(null));
  const cellSigs = Array.from({ length: Config.GRID_ROWS }, () => Array(Config.GRID_COLS).fill(''));
  let boardInitialized = false;

  function ensureBoardCells() {
    if (boardInitialized) return;
    boardInitialized = true;
    elBoardGrid.innerHTML = '';
    for (let r = 0; r < Config.GRID_ROWS; r++) {
      for (let c = 0; c < Config.GRID_COLS; c++) {
        const cell = document.createElement('div');
        cell.className = 'cell' + ((r + c) % 2 === 1 ? ' alt' : '');
        cell.dataset.r = r;
        cell.dataset.c = c;
        cell.addEventListener('pointerdown', (e) => {
          if (isVaultCell(r, c)) return;
          const it = engine.getCell(r, c);
          if (it) onCellPointerDown(e, r, c);
        });
        cell.addEventListener('click', () => {
          if (isVaultCell(r, c)) {
            sound.playClick();
            openModal('vault');
            return;
          }
          if (!engine.getCell(r, c)) {
            selectedCell = null;
            renderAll();
          }
        });
        cellNodes[r][c] = cell;
        elBoardGrid.appendChild(cell);
      }
    }
  }

  function renderOrders(orderStatuses) {
    const sig = orderStatuses
      .map((st) => `${st.order.id}:${st.ready ? 1 : 0}:${st.reqStates.map((q) => q.have).join(',')}`)
      .join('|');
    if (sig === lastOrdersSig) return;
    lastOrdersSig = sig;

    elOrdersContainer.innerHTML = '';
    for (const st of orderStatuses) {
      const { order, reqStates, ready } = st;
      const charDef = Config.CHARACTERS.find((c) => c.id === order.characterId) || Config.CHARACTERS[0];
      const card = document.createElement('div');
      card.className = 'order-card' + (ready ? ' ready' : '') + (order.isRoyal ? ' is-royal' : '');

      const reqsHtml = reqStates
        .map((rq) => {
          const def = Config.getItemDef(rq.chain, rq.level);
          return `
            <div class="order-req-slot ${rq.done ? 'done' : ''}" data-chain="${rq.chain}" title="${def ? def.name : ''} ${rq.level}阶（点击查看合成谱）">
              ${Assets.getItemSvg(rq.chain, rq.level)}
              <span class="req-count">${rq.have}/${rq.count}</span>
            </div>
          `;
        })
        .join('');

      card.innerHTML = `
        ${order.isRoyal ? `<span class="order-royal-ribbon">急旨·掉箱</span>` : ''}
        <div class="order-top">
          <div class="order-char-box" title="${charDef.name}·${charDef.title}（点击听台词）">
            <div class="order-char-avatar">${Assets.getCharacterSvg(charDef.id)}</div>
            <span class="order-char-name">${charDef.name}</span>
          </div>
          <div class="order-reqs">${reqsHtml}</div>
        </div>
        <div class="order-bottom">
          <div class="order-rewards">
            <span class="order-reward-item"><span class="mini-svg">${Assets.UI_SVGS.silver_icon}</span>${order.rewardSilver}</span>
            <span class="order-reward-item"><span class="mini-svg">${Assets.UI_SVGS.jade_icon}</span>${order.rewardJade}</span>
            ${order.rewardChest ? `<span class="order-reward-item" title="额外赏赐宝箱"><span class="mini-svg">${Assets.getItemSvg('chest', order.rewardChest)}</span></span>` : ''}
          </div>
          ${ready ? `<button class="deliver-btn" type="button">呈递!</button>` : ''}
        </div>
      `;

      card.querySelectorAll('.order-req-slot').forEach((slotEl) => {
        slotEl.addEventListener('click', (e) => {
          e.stopPropagation();
          sound.playClick();
          openChainModal(slotEl.dataset.chain);
        });
      });

      const charBox = card.querySelector('.order-char-box');
      if (charBox) {
        charBox.addEventListener('click', (e) => {
          e.stopPropagation();
          sound.playClick();
          charModalId = charDef.id;
          openModal('char');
          announceVoice(charDef.id, `${charDef.name} · ${charDef.title}`, charDef.quote);
        });
      }

      if (ready) {
        card.addEventListener('click', () => {
          const res = engine.deliverOrder(order.id);
          if (res.ok) {
            selectedCell = null;
            resetIdleTimer();
            renderAll();
          }
        });
      }

      elOrdersContainer.appendChild(card);
    }
  }

  function renderBoard(state, matchedCells) {
    ensureBoardCells();

    for (let r = 0; r < Config.GRID_ROWS; r++) {
      for (let c = 0; c < Config.GRID_COLS; c++) {
        const cell = cellNodes[r][c];
        const isAlt = (r + c) % 2 === 1;

        // 右下角紫檀百宝箱（仓库）
        if (isVaultCell(r, c)) {
          const vSig = `vault:${state.vault.length}/${state.vaultCapacity}`;
          if (cellSigs[r][c] === vSig) continue;
          cellSigs[r][c] = vSig;
          cell.className = 'cell vault-cell' + (isAlt ? ' alt' : '');
          cell.style.background = '';
          cell.innerHTML = `
            <div class="vault-wrap">
              ${Assets.UI_SVGS.vault}
              <span class="vault-count">${state.vault.length}/${state.vaultCapacity}</span>
            </div>
          `;
          continue;
        }

        const item = state.board[r][c];
        const key = `${r}_${c}`;
        const isSelected = selectedCell && selectedCell.r === r && selectedCell.c === c;
        const isMatched = matchedCells.has(key);
        const anim = lastAnimMap[key] || '';

        if (!item) {
          const eSig = 'empty';
          if (cellSigs[r][c] === eSig) continue;
          cellSigs[r][c] = eSig;
          cell.className = 'cell' + (isAlt ? ' alt' : '');
          cell.style.background = '';
          cell.innerHTML = isAlt
            ? `<div class="cell-watermark">${Assets.UI_SVGS.cloud_watermark}</div>`
            : '';
          continue;
        }

        const chgVal = typeof item.charges === 'number' ? item.charges : '';
        const sig = `${item.uid}:${item.chain}:${item.level}:${item.lockState}:${chgVal}:${isSelected ? 1 : 0}:${isMatched ? 1 : 0}:${anim}`;
        if (cellSigs[r][c] === sig && !anim) continue;
        cellSigs[r][c] = sig;

        cell.className = 'cell' + (isAlt ? ' alt' : '');
        cell.style.background = '';
        cell.innerHTML = '';

        if (isSelected) cell.classList.add('selected');
        if (isMatched && item.lockState === 'none') cell.classList.add('order-match');

        const chainDef = Config.CHAINS[item.chain];
        const itemDef = Config.getItemDef(item.chain, item.level);
        const theme = Config.getCategoryTheme(item.chain);
        const maxLvl = Config.getMaxLevel(item.chain);
        const itemEl = document.createElement('div');
        itemEl.className = 'board-item';
        if (chainDef.isGenerator && item.lockState === 'none') {
          cell.classList.add('is-generator-cell');
          itemEl.classList.add('is-generator');
        } else if (chainDef.isChest && item.lockState === 'none') {
          cell.classList.add('is-chest-cell');
          itemEl.classList.add('is-chest');
        } else if (chainDef.isRelic && item.lockState === 'none') {
          cell.classList.add('is-relic-cell');
          itemEl.classList.add('is-relic');
        } else if (item.lockState === 'none' && !isMatched) {
          cell.style.background = `linear-gradient(180deg, ${isAlt ? '#ede5d2' : '#f8f2e4'} 20%, ${theme.tileTint} 100%)`;
        }
        if (item.lockState === 'veil') itemEl.classList.add('is-veil');
        if (item.lockState === 'curtain') {
          cell.classList.add('is-curtain-cell');
          itemEl.classList.add('is-curtain');
        }
        if (item.level >= maxLvl && !chainDef.isRelic) itemEl.classList.add('is-max');
        if (anim) itemEl.classList.add(anim);

        if (item.lockState === 'curtain') {
          const rod = document.createElement('div');
          rod.className = 'curtain-rod';
          cell.appendChild(rod);
          const glow = document.createElement('div');
          glow.className = 'curtain-glow';
          cell.appendChild(glow);
        }

        itemEl.innerHTML = Assets.getItemSvg(item.chain, item.level);

        if (item.lockState === 'veil') {
          const cl = document.createElement('div');
          cl.className = 'veil-curtain-left';
          const cr = document.createElement('div');
          cr.className = 'veil-curtain-right';
          cell.appendChild(cl);
          cell.appendChild(cr);
        }

        if (item.lockState === 'curtain') {
          const lock = document.createElement('span');
          lock.className = 'curtain-lock-badge';
          lock.innerHTML = Assets.UI_SVGS.heart_lock;
          cell.appendChild(lock);
        }

        if (chainDef.isGenerator && item.lockState === 'none') {
          const bolt = document.createElement('span');
          bolt.className = 'gen-bolt-badge';
          bolt.textContent = '⚡';
          itemEl.appendChild(bolt);

          const stars = document.createElement('span');
          stars.className = 'gen-stars';
          stars.textContent = '★'.repeat(item.level);
          itemEl.appendChild(stars);
        }

        if (chainDef.isChest && item.lockState === 'none') {
          const chg = document.createElement('span');
          chg.className = 'chest-charge-badge';
          const left = typeof item.charges === 'number' ? item.charges : (itemDef ? itemDef.charges : 4);
          chg.textContent = `×${left}`;
          itemEl.appendChild(chg);
        }

        if (item.lockState === 'none' && !chainDef.isGenerator && !chainDef.isRelic && !chainDef.isChest) {
          if (item.level >= 2 || item.level >= maxLvl) {
            const pip = document.createElement('span');
            pip.className = 'tier-pip';
            pip.textContent = item.level >= maxLvl ? '★' : `${item.level}`;
            itemEl.appendChild(pip);
          }
        }

        cell.appendChild(itemEl);

        if (isMatched && item.lockState === 'none') {
          const chk = document.createElement('span');
          chk.className = 'cell-check-badge';
          chk.textContent = '✓';
          cell.appendChild(chk);
        }
      }
    }

    if (hintPair) applyHintClasses();
  }

  function renderInfoBar(state) {
    elInfoActions.innerHTML = '';

    if (!selectedCell) {
      elInfoTitle.textContent = '甄嬛传 · 宫廷合成';
      elBtnChainInfo.classList.add('hidden');
      elInfoDesc.textContent = '点击物品后在此处查阅详细信息；点击带⚡宝器免体力无限产出！';
      if (engine.lastDeleted) {
        const undoBtn = document.createElement('button');
        undoBtn.className = 'act-btn btn-undo';
        undoBtn.innerHTML = `<span>↩️</span><span>撤回</span>`;
        undoBtn.addEventListener('click', () => {
          const res = engine.undoSell();
          if (res.ok) {
            sound.playPop();
            showToast('已撤回刚刚典当的雅物');
            renderAll();
          } else {
            showToast('纹银不足或棋盘已满，无法撤回');
          }
        });
        elInfoActions.appendChild(undoBtn);
      }
      return;
    }

    const item = engine.getCell(selectedCell.r, selectedCell.c);
    if (!item) {
      selectedCell = null;
      renderInfoBar(state);
      return;
    }

    const chainDef = Config.CHAINS[item.chain];
    const itemDef = Config.getItemDef(item.chain, item.level);
    const maxLvl = Config.getMaxLevel(item.chain);

    elInfoTitle.textContent = `${itemDef.name} ${item.level}阶${item.level >= maxLvl ? '(满)' : ''}`;
    elBtnChainInfo.classList.remove('hidden');
    elBtnChainInfo.onclick = () => {
      sound.playClick();
      openChainModal(item.chain);
    };

    if (item.lockState === 'curtain') {
      elInfoDesc.textContent = `紧闭的粉金宫帘，内藏【${itemDef.name}】！在相邻格子完成任意一次合成即可自动揭帘！`;
      return;
    }
    if (item.lockState === 'veil') {
      elInfoDesc.textContent = `半掀锦帘下的【${itemDef.name}】！拖动一个相同的 ${item.level}阶物品合成即可解封！`;
      return;
    }

    elInfoDesc.textContent = itemDef.desc;

    if (chainDef.isGenerator) {
      const btn = document.createElement('button');
      btn.className = 'act-btn btn-spawn';
      btn.innerHTML = `<span>⚡</span><span>产出</span>`;
      btn.addEventListener('click', () => {
        resetIdleTimer();
        engine.spawnFromGenerator(selectedCell.r, selectedCell.c);
        renderAll();
      });
      elInfoActions.appendChild(btn);
    } else if (chainDef.isChest) {
      const btn = document.createElement('button');
      btn.className = 'act-btn btn-undo';
      const left = typeof item.charges === 'number' ? item.charges : itemDef.charges;
      btn.innerHTML = `<span>开×${left}</span><span>启匣</span>`;
      btn.addEventListener('click', () => {
        resetIdleTimer();
        const res = engine.openChest(selectedCell.r, selectedCell.c);
        if (res.ok && res.exhausted) selectedCell = null;
        renderAll();
      });
      elInfoActions.appendChild(btn);
    } else if (chainDef.isCollectible) {
      const btn = document.createElement('button');
      btn.className = 'act-btn btn-collect';
      btn.innerHTML = `<span>+${itemDef.value}</span><span>收入</span>`;
      btn.addEventListener('click', () => {
        resetIdleTimer();
        engine.collectItem(selectedCell.r, selectedCell.c);
        selectedCell = null;
        renderAll();
      });
      elInfoActions.appendChild(btn);
    } else {
      const btn = document.createElement('button');
      btn.className = 'act-btn btn-sell';
      btn.innerHTML = `${Assets.UI_SVGS.trash}<span>+${itemDef.sell}银</span>`;
      btn.title = '典当换取纹银';
      btn.addEventListener('click', () => {
        resetIdleTimer();
        engine.sellItem(selectedCell.r, selectedCell.c);
        selectedCell = null;
        renderAll();
      });
      elInfoActions.appendChild(btn);
    }
  }

  // ==================== 丝滑拖拽交互 ====================
  function onCellPointerDown(e, r, c) {
    if (e.button && e.button !== 0) return;
    const item = engine.getCell(r, c);
    if (!item) return;

    resetIdleTimer();

    if (item.lockState !== 'none') {
      selectedCell = { r, c };
      sound.playClick();
      renderAll();
      return;
    }

    e.preventDefault();
    const cellEl = cellNodes[r][c];
    const itemEl = cellEl ? cellEl.querySelector('.board-item') : null;

    dragState = {
      pointerId: e.pointerId,
      fromR: r,
      fromC: c,
      item,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
      sourceEl: itemEl,
      boardRect: elBoardGrid.getBoundingClientRect(),
      lastHoverKey: '',
      lastHoverEl: null,
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
  }

  function findCellAtPoint(x, y, cachedRect) {
    const rect = cachedRect || elBoardGrid.getBoundingClientRect();
    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) return null;
    const col = Math.floor(((x - rect.left) / rect.width) * Config.GRID_COLS);
    const row = Math.floor(((y - rect.top) / rect.height) * Config.GRID_ROWS);
    if (row < 0 || row >= Config.GRID_ROWS || col < 0 || col >= Config.GRID_COLS) return null;
    return { r: row, c: col };
  }

  function clearDragHighlights() {
    if (dragState && dragState.lastHoverEl) {
      dragState.lastHoverEl.classList.remove('drag-merge-target', 'drag-relic-target', 'drag-hover-target');
      dragState.lastHoverEl = null;
      dragState.lastHoverKey = '';
      return;
    }
    elBoardGrid.querySelectorAll('.drag-merge-target, .drag-relic-target, .drag-hover-target').forEach((el) => {
      el.classList.remove('drag-merge-target', 'drag-relic-target', 'drag-hover-target');
    });
  }

  function onPointerMove(e) {
    if (!dragState || e.pointerId !== dragState.pointerId) return;
    const dx = e.clientX - dragState.startX;
    const dy = e.clientY - dragState.startY;

    if (!dragState.moved && Math.hypot(dx, dy) >= 8) {
      dragState.moved = true;
      if (dragState.sourceEl) dragState.sourceEl.classList.add('dragging-source');
      elDragGhost.innerHTML = Assets.getItemSvg(dragState.item.chain, dragState.item.level);
      elDragGhost.classList.remove('hidden');
    }

    if (!dragState.moved) return;

    // 纯 GPU 硬件加速位移（零回流重排，手机端 60fps 丝滑跟手！）
    elDragGhost.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -62%) scale(1.14)`;

    const target = findCellAtPoint(e.clientX, e.clientY, dragState.boardRect);
    const nextKey = target ? `${target.r}_${target.c}` : '';
    if (nextKey === dragState.lastHoverKey) return;

    clearDragHighlights();
    dragState.lastHoverKey = nextKey;

    if (target && (target.r !== dragState.fromR || target.c !== dragState.fromC)) {
      const targetEl = cellNodes[target.r][target.c];
      if (!targetEl) return;
      dragState.lastHoverEl = targetEl;

      if (isVaultCell(target.r, target.c)) {
        targetEl.classList.add('drag-hover-target');
        return;
      }

      const dst = engine.getCell(target.r, target.c);
      const srcChainDef = Config.CHAINS[dragState.item.chain];

      if (srcChainDef && srcChainDef.isRelic && dst) {
        if (srcChainDef.relicAction === 'scissors' && (dst.lockState !== 'none' || dst.level >= 2)) {
          targetEl.classList.add('drag-relic-target');
          return;
        }
        if (dst.lockState === 'none') {
          const dstCh = Config.CHAINS[dst.chain];
          if (srcChainDef.relicAction === 'upgrade' && !dstCh.isRelic && dst.level < Config.getMaxLevel(dst.chain)) {
            targetEl.classList.add('drag-relic-target');
            return;
          }
          if (srcChainDef.relicAction === 'copy' && !dstCh.isRelic && !dstCh.isGenerator) {
            targetEl.classList.add('drag-relic-target');
            return;
          }
        }
      }

      if (dst && dst.lockState === 'curtain') return;
      const maxL = Config.getMaxLevel(dragState.item.chain);
      if (dst && dst.chain === dragState.item.chain && dst.level === dragState.item.level && dragState.item.level < maxL) {
        targetEl.classList.add('drag-merge-target');
      } else if (!dst || dst.lockState === 'none') {
        targetEl.classList.add('drag-hover-target');
      }
    }
  }

  function onPointerUp(e) {
    if (!dragState || e.pointerId !== dragState.pointerId) return;
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerUp);

    clearDragHighlights();
    elDragGhost.classList.add('hidden');
    if (dragState.sourceEl) dragState.sourceEl.classList.remove('dragging-source');

    const ds = dragState;
    dragState = null;

    if (!ds.moved) {
      handleCellTap(ds.fromR, ds.fromC);
      return;
    }

    const target = findCellAtPoint(e.clientX, e.clientY, ds.boardRect);
    if (target && (target.r !== ds.fromR || target.c !== ds.fromC)) {
      const res = engine.moveOrMerge(ds.fromR, ds.fromC, target.r, target.c);
      if (res.ok) {
        selectedCell = res.action === 'vault_store' ? null : { r: target.r, c: target.c };
        if (res.action === 'move' || res.action === 'swap') sound.playClick();
        renderAll();
        return;
      }
    }

    sound.playClick();
    selectedCell = { r: ds.fromR, c: ds.fromC };
    renderAll();
  }

  function handleCellTap(r, c) {
    const item = engine.getCell(r, c);
    if (!item || item.lockState !== 'none') return;
    const chainDef = Config.CHAINS[item.chain];
    const wasSelected = selectedCell && selectedCell.r === r && selectedCell.c === c;
    selectedCell = { r, c };

    if (chainDef.isGenerator) {
      engine.spawnFromGenerator(r, c);
      renderAll();
      return;
    }

    if (chainDef.isChest) {
      if (wasSelected) {
        const res = engine.openChest(r, c);
        if (res.ok && res.exhausted) selectedCell = null;
        renderAll();
      } else {
        sound.playClick();
        showToast('再点一次开箱爆宝，或拖两个同阶宝箱合成更高级大宝箱！');
        renderAll();
      }
      return;
    }

    if (chainDef.isRelic) {
      sound.playClick();
      const def = Config.getItemDef(item.chain, item.level);
      showToast(def ? def.desc : '拖动该奇宝到目标棋子上即可施展神效！');
      renderAll();
      return;
    }

    if (chainDef.isCollectible) {
      if (wasSelected) {
        engine.collectItem(r, c);
        selectedCell = null;
        renderAll();
      } else {
        sound.playClick();
        showToast('再点一次收入库房，或拖动合成更高品级宝藏！');
        renderAll();
      }
      return;
    }

    sound.playClick();
    renderAll();
  }

  // ==================== 弹窗内容渲染 ====================
  function openModal(type) {
    activeModal = type;
    elModalOverlay.classList.remove('hidden');
    renderModalContent();
  }

  function openChainModal(chainId) {
    chainModalId = chainId;
    openModal('chain');
  }

  function closeModal() {
    activeModal = null;
    elModalOverlay.classList.add('hidden');
  }

  function renderModalContent() {
    const state = engine.getState();

    if (activeModal === 'event') {
      const evDef = Config.PALACE_EVENTS.find((e) => e.id === state.pendingEvent);
      if (!evDef) {
        closeModal();
        return;
      }
      const ch = Config.CHARACTERS.find((c) => c.id === evDef.charId) || Config.CHARACTERS[0];
      elModalTitle.textContent = `后宫奇遇 · ${evDef.title}`;
      const choicesHtml = evDef.choices
        .map(
          (choice, idx) => `
          <button class="event-choice-btn" data-choice="${idx}" type="button">
            <span class="event-choice-title">${idx === 0 ? '甲：' : '乙：'}${choice.label}</span>
            <span class="event-choice-hint">${choice.hint}</span>
          </button>
        `
        )
        .join('');

      elModalBody.innerHTML = `
        <div class="event-card-box">
          <div class="event-hero-row">
            <div class="event-hero-avatar">${Assets.getCharacterSvg(ch.id)}</div>
            <div class="event-story-text">${evDef.story}</div>
          </div>
          ${choicesHtml}
        </div>
      `;

      elModalBody.querySelectorAll('button[data-choice]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const res = engine.resolveEventChoice(Number(btn.dataset.choice));
          if (res.ok) {
            closeModal();
            renderAll();
          }
        });
      });
      return;
    }

    if (activeModal === 'music') {
      elModalTitle.textContent = '紫禁乐坊 · 古典配乐与配音';
      const tracks = sound.getTracks();
      const trackHtml = tracks
        .map((tr) => {
          const active = state.bgmTrack === tr.id;
          return `
            <button class="track-card ${active ? 'active' : ''}" data-track="${tr.id}" type="button">
              <div>
                <div class="track-card-title">${tr.name}</div>
                <div class="track-card-sub">${tr.subtitle}</div>
              </div>
              <span class="track-badge">${active ? '奏乐中' : '换此曲'}</span>
            </button>
          `;
        })
        .join('');

      const voiceChips = Config.CHARACTERS.map(
        (c) => `<button class="voice-chip" data-voice="${c.id}" type="button">${c.name}</button>`
      ).join('');

      elModalBody.innerHTML = `
        <div class="audio-toggle-grid">
          <button class="audio-toggle-btn ${state.bgmEnabled ? 'on' : ''}" id="toggleBgm" type="button">
            <span>古风配乐</span>
            <span class="audio-toggle-state">${state.bgmEnabled ? '已开启' : '已静音'}</span>
          </button>
          <button class="audio-toggle-btn ${state.soundEnabled ? 'on' : ''}" id="toggleSfx" type="button">
            <span>器物雅音</span>
            <span class="audio-toggle-state">${state.soundEnabled ? '已开启' : '已静音'}</span>
          </button>
          <button class="audio-toggle-btn ${state.voiceEnabled ? 'on' : ''}" id="toggleVoice" type="button">
            <span>人物配音</span>
            <span class="audio-toggle-state">${state.voiceEnabled ? '已开启' : '已静音'}</span>
          </button>
        </div>
        <div style="font-family:var(--font-serif);font-size:13px;font-weight:700;color:var(--crimson-deep);margin-top:2px;">清宫雅乐曲目（实时民乐合奏）</div>
        <div class="track-list">${trackHtml}</div>
        <div style="font-family:var(--font-serif);font-size:13px;font-weight:700;color:var(--crimson-deep);margin-top:2px;">人物古典配音试听</div>
        <div class="voice-audition-grid">${voiceChips}</div>
        <div class="settings-box">提示：手机静音键若处于开启状态，请拨回响铃模式即可聆听完整洞箫古筝配乐与人物配音。</div>
      `;

      document.getElementById('toggleBgm').addEventListener('click', () => {
        const next = !engine.getState().bgmEnabled;
        engine.setAudioPrefs({ bgmEnabled: next });
        sound.configure({ bgmEnabled: next });
        if (next) sound.startBgm();
        renderAll();
      });
      document.getElementById('toggleSfx').addEventListener('click', () => {
        const next = !engine.getState().soundEnabled;
        engine.setAudioPrefs({ soundEnabled: next });
        sound.configure({ sfxEnabled: next });
        if (next) sound.playClick();
        renderAll();
      });
      document.getElementById('toggleVoice').addEventListener('click', () => {
        const next = !engine.getState().voiceEnabled;
        engine.setAudioPrefs({ voiceEnabled: next });
        sound.configure({ voiceEnabled: next });
        if (next) announceVoice('zhenhuan', '甄嬛 · 碎玉轩', '人物配音已开启，愿小主玩得尽兴。');
        renderAll();
      });

      elModalBody.querySelectorAll('button[data-track]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const tid = btn.dataset.track;
          engine.setAudioPrefs({ bgmTrack: tid, bgmEnabled: true });
          sound.configure({ bgmEnabled: true, bgmTrack: tid });
          sound.setTrack(tid);
          sound.playClick();
          renderAll();
        });
      });

      elModalBody.querySelectorAll('button[data-voice]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ch = Config.CHARACTERS.find((c) => c.id === btn.dataset.voice);
          if (!ch) return;
          if (!engine.getState().voiceEnabled) {
            engine.setAudioPrefs({ voiceEnabled: true });
            sound.configure({ voiceEnabled: true });
          }
          announceVoice(ch.id, `${ch.name} · ${ch.title}`, ch.quote);
          renderAll();
        });
      });
      return;
    }

    if (activeModal === 'char') {
      const ch = Config.CHARACTERS.find((c) => c.id === charModalId) || Config.CHARACTERS[0];
      elModalTitle.textContent = `宫廷人物志 · ${ch.name}`;
      elModalBody.innerHTML = `
        <div class="char-bio-card">
          <div class="char-bio-portrait">${Assets.getCharacterSvg(ch.id)}</div>
          <div class="char-bio-name">${ch.name}</div>
          <div class="char-bio-sub">居所 / 司职：${ch.title}</div>
          <div class="char-bio-quote">“${ch.quote}”</div>
          <button class="primary-btn gold-btn" id="btnReplayQuote" type="button">再听一言</button>
        </div>
      `;
      document.getElementById('btnReplayQuote').addEventListener('click', () => {
        announceVoice(ch.id, `${ch.name} · ${ch.title}`, ch.quote);
      });
      return;
    }

    if (activeModal === 'edict' && edictData) {
      elModalTitle.textContent = '奉天承运 · 晋封圣旨';
      const giftName = edictData.giftItem
        ? Config.getItemDef(edictData.giftItem.chain, edictData.giftItem.level).name
        : '额外十枚翡翠玉佩';
      elModalBody.innerHTML = `
        <div class="edict-modal-box">
          <h3>奉天承运 皇帝诏曰</h3>
          <p>兹尔温婉贤淑，协理六宫有功，深慰朕心。着即晋封为：</p>
          <div class="edict-rank-seal">${edictData.rankTitle}</div>
          <p>特赐纹银 <strong>${edictData.bonusSilver}</strong> 两、翡翠玉佩 <strong>${edictData.bonusJade}</strong> 枚，并赏宫廷宝器【<strong>${giftName}</strong>】，钦此！</p>
          <button class="primary-btn gold-btn" id="btnAcceptEdict" type="button">臣妾谢主隆恩</button>
        </div>
      `;
      document.getElementById('btnAcceptEdict').addEventListener('click', () => {
        sound.playClick();
        closeModal();
      });
      return;
    }

    if (activeModal === 'chain') {
      const chain = Config.CHAINS[chainModalId] || Config.CHAINS.makeup;
      elModalTitle.textContent = `${chain.name} · 合成谱`;
      const nodesHtml = chain.items
        .map((it) => {
          const unlocked = !!state.discovered[`${chain.id}_${it.level}`];
          return `
            <div class="chain-node ${unlocked ? '' : 'undiscovered'}">
              <div class="chain-node-icon">${Assets.getItemSvg(chain.id, it.level)}</div>
              <div class="chain-node-lvl">${it.level}阶</div>
              <div class="chain-node-name">${unlocked ? it.name : '未收录'}</div>
            </div>
          `;
        })
        .join('');

      let tip = '';
      if (chain.generatorId) {
        const gen = Config.CHAINS[chain.generatorId];
        tip = `<div class="settings-box">💡 <strong>产出宝器：</strong>点击棋盘上的【${gen.items[0].name}】系列即可免体力无限产出！</div>`;
      } else if (chain.isGenerator) {
        tip = `<div class="settings-box">⚡ <strong>宝器升阶：</strong>将两个同阶宝器合成即可晋升，高阶宝器可直接爆出2~3阶珍品！</div>`;
      }
      elModalBody.innerHTML = `<div class="chain-grid">${nodesHtml}</div>${tip}`;
      return;
    }

    if (activeModal === 'vault') {
      elModalTitle.textContent = `紫檀百宝箱 (${state.vault.length}/${state.vaultCapacity})`;
      const slots = [];
      for (let i = 0; i < state.vaultCapacity; i++) {
        const item = state.vault[i];
        if (item) {
          const def = Config.getItemDef(item.chain, item.level);
          slots.push(`
            <button class="vault-slot" data-idx="${i}" type="button" title="点击取出到棋盘">
              ${Assets.getItemSvg(item.chain, item.level)}
              <span class="vault-slot-name">${def ? def.name : ''} ${item.level}阶</span>
            </button>
          `);
        } else {
          slots.push(`<div class="vault-slot empty">空位</div>`);
        }
      }
      const canExpand = state.vaultCapacity < Config.MAX_VAULT_CAPACITY;
      const expandCost = engine.getNextVaultSlotCost();
      elModalBody.innerHTML = `
        <div class="settings-box">将任意雅物拖到右下角紫檀宝箱即可收纳，点击下方格子可随时取回案几！</div>
        <div class="vault-grid">${slots.join('')}</div>
        ${
          canExpand
            ? `<button class="primary-btn gold-btn" id="btnExpandVault" type="button" ${state.silver < expandCost ? 'disabled' : ''}>
                ➕ 扩容 1 个宝格（${expandCost} 纹银）
               </button>`
            : `<div class="settings-box" style="text-align:center;">🎉 紫檀百宝箱已扩至最大容量！</div>`
        }
      `;
      elModalBody.querySelectorAll('.vault-slot[data-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const res = engine.takeFromVault(Number(btn.dataset.idx));
          if (res.ok) renderAll();
        });
      });
      const expBtn = document.getElementById('btnExpandVault');
      if (expBtn) {
        expBtn.addEventListener('click', () => {
          const res = engine.expandVault();
          if (res.ok) {
            sound.playOrderComplete();
            showToast(`百宝箱已扩容至 ${res.capacity} 格！`);
            renderAll();
          }
        });
      }
      return;
    }

    if (activeModal === 'shop') {
      elModalTitle.textContent = '内务府宝库';
      const cards = Config.SHOP_OFFERS.map((offer) => {
        const def = Config.getItemDef(offer.chain, offer.level);
        const canAfford =
          offer.currency === 'silver' ? state.silver >= offer.price : state.jade >= offer.price;
        const icon = offer.currency === 'silver' ? Assets.UI_SVGS.silver_icon : Assets.UI_SVGS.jade_icon;
        return `
          <div class="shop-card">
            <span class="shop-tag">${offer.tag}</span>
            <div class="shop-icon">${Assets.getItemSvg(offer.chain, offer.level)}</div>
            <div class="shop-name">${def.name} ${offer.level}阶</div>
            <button class="primary-btn ${offer.currency === 'jade' ? 'jade-btn' : 'gold-btn'}" data-offer="${offer.id}" type="button" ${canAfford ? '' : 'disabled'}>
              <span class="mini-svg">${icon}</span> ${offer.price}
            </button>
          </div>
        `;
      }).join('');
      elModalBody.innerHTML = `
        <div class="settings-box">凭游戏中赚取的纹银与翡翠玉佩兑换珍奇宝器，纯单机零内购！</div>
        <div class="shop-list">${cards}</div>
      `;
      elModalBody.querySelectorAll('button[data-offer]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const res = engine.buyShopOffer(btn.dataset.offer);
          if (res.ok) {
            sound.playOrderComplete();
            const def = Config.getItemDef(res.item.chain, res.item.level);
            showToast(`兑换成功！【${def.name}】已送至${res.where === 'vault' ? '百宝箱' : '案几'}！`);
            renderAll();
          } else if (res.reason === 'no_space') {
            showToast('案几与百宝箱都满啦，请先腾出一个空位~');
          }
        });
      });
      return;
    }

    if (activeModal === 'upgrade') {
      elModalTitle.textContent = '宫殿修缮 · 六宫图鉴';
      const tabsHtml = `
        <div class="modal-tabs">
          <button class="modal-tab ${upgradeTab === 'upgrades' ? 'active' : ''}" data-tab="upgrades" type="button">宫殿修缮</button>
          <button class="modal-tab ${upgradeTab === 'handbook' ? 'active' : ''}" data-tab="handbook" type="button">六宫图鉴</button>
        </div>
      `;
      let contentHtml = '';
      if (upgradeTab === 'upgrades') {
        contentHtml = Config.PALACE_UPGRADES.map((u) => {
          const owned = state.upgrades.includes(u.id);
          const canBuy = !owned && state.silver >= u.cost;
          return `
            <div class="upgrade-row ${owned ? 'owned' : ''}">
              <div class="upgrade-info">
                <h4>${owned ? '✅ ' : '✨ '}${u.name}</h4>
                <p>${u.desc}</p>
              </div>
              <div class="upgrade-action">
                ${
                  owned
                    ? `<button class="primary-btn" disabled type="button">已修缮</button>`
                    : `<button class="primary-btn gold-btn" data-up="${u.id}" type="button" ${canBuy ? '' : 'disabled'}>🥈 ${u.cost}</button>`
                }
              </div>
            </div>
          `;
        }).join('');
      } else {
        const displayChains = ['makeup', 'food', 'herb', 'art', 'flower', 'chest', 'silver', 'jade'];
        contentHtml = displayChains
          .map((cid) => {
            const ch = Config.CHAINS[cid];
            const found = ch.items.filter((it) => state.discovered[`${cid}_${it.level}`]).length;
            const nodes = ch.items
              .map((it) => {
                const ok = !!state.discovered[`${cid}_${it.level}`];
                return `
                  <div class="chain-node ${ok ? '' : 'undiscovered'}">
                    <div class="chain-node-icon">${Assets.getItemSvg(cid, it.level)}</div>
                    <div class="chain-node-lvl">${it.level}阶</div>
                    <div class="chain-node-name">${ok ? it.name : '未收录'}</div>
                  </div>
                `;
              })
              .join('');
            return `
              <div style="font-size:13px;font-weight:900;margin-top:4px;">${ch.name} (${found}/${ch.items.length})</div>
              <div class="chain-grid">${nodes}</div>
            `;
          })
          .join('');
      }
      elModalBody.innerHTML = tabsHtml + contentHtml;
      elModalBody.querySelectorAll('.modal-tab').forEach((tb) => {
        tb.addEventListener('click', () => {
          sound.playClick();
          upgradeTab = tb.dataset.tab;
          renderModalContent();
        });
      });
      elModalBody.querySelectorAll('button[data-up]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const res = engine.buyPalaceUpgrade(btn.dataset.up);
          if (res.ok) {
            sound.playOrderComplete();
            showToast(`🎉 【${res.upgrade.name}】修缮竣工，赏赐已发放！`);
            renderAll();
          } else if (res.reason === 'no_space') {
            showToast('请先在案几或百宝箱留出一个空位领取赏赐宝器~');
          }
        });
      });
      return;
    }

    if (activeModal === 'rank') {
      const curr = Config.getRankInfo(state.rankLevel);
      elModalTitle.textContent = `后宫位份晋升谱 · ${curr.title}`;
      const rows = Config.PALACE_RANKS.map((rk) => {
        const cls = rk.rank === state.rankLevel ? 'current' : rk.rank < state.rankLevel ? 'passed' : '';
        const status = rk.rank === state.rankLevel ? '当前位份' : rk.rank < state.rankLevel ? '已晋封 ✓' : '待晋封';
        return `<div class="rank-row ${cls}"><span>第 ${rk.rank} 阶 · ${rk.title}</span><span>${status}</span></div>`;
      }).join('');
      elModalBody.innerHTML = `
        <div class="settings-box">每完成上方宫中人物需求即可积攒晋升进度，满额即可奉旨晋封并获赐纹银、玉佩与宝器礼盒！</div>
        <div class="rank-ladder">${rows}</div>
      `;
      return;
    }

    if (activeModal === 'settings') {
      elModalTitle.textContent = '宫廷札记 · 设置';
      const totalDiscovered = Object.keys(state.discovered).length;
      elModalBody.innerHTML = `
        <div class="settings-box">
          <strong>甄嬛传：宫廷合成 · 无限体力版</strong><br/>
          • <strong>免体力 · 零冷却：</strong>点击带 ⚡ 宝器即可无限次免费产出雅物。<br/>
          • <strong>粉金锦帘玩法：</strong>半掀锦帘可直接拖入相同物品合成解封；带金心锁的紧闭锦帘只需在相邻格完成任意一次合成即可揭帘！<br/>
          • <strong>位份晋升：</strong>完成甄嬛、沈眉庄、华妃等人的宫务需求，一路从【莞答应】晋升至【圣母皇太后】！
          <div class="stats-pills">
            <div class="stat-pill"><b>${state.stats.merges}</b><span>累计合成</span></div>
            <div class="stat-pill"><b>${state.stats.orders}</b><span>呈递宫务</span></div>
            <div class="stat-pill"><b>${totalDiscovered}</b><span>收录图鉴</span></div>
          </div>
        </div>
        <button class="primary-btn danger-btn" id="btnResetSave" type="button">🔄 重开一局（重回碎玉轩·莞答应）</button>
      `;
      document.getElementById('btnResetSave').addEventListener('click', () => {
        if (window.confirm('确定要清空当前宫廷进度，重新从【莞答应】开始吗？')) {
          engine.resetGame();
          selectedCell = null;
          closeModal();
          showToast('已重回碎玉轩，愿小主步步高升！');
          renderAll();
        }
      });
    }
  }

  // ==================== 按钮事件绑定 ====================
  elRankAvatarBtn.addEventListener('click', () => {
    sound.playClick();
    openModal('rank');
  });

  elEnergyBadge.addEventListener('click', () => {
    sound.playCoin();
    showToast('⚡ 本宫廷版免体力无限畅玩，所有宝器零冷却随心点！');
  });

  elBtnSound.addEventListener('click', () => {
    sound.unlockOnGesture();
    sound.playClick();
    openModal('music');
  });

  elBtnHint.addEventListener('click', () => {
    sound.playClick();
    const pair = engine.findMergeHint();
    if (pair) {
      hintPair = pair;
      applyHintClasses();
      showToast('💡 已为你高亮一组可合成雅物！');
    } else {
      showToast('案几上暂无可合成配对，点击带⚡的宫廷宝器免费产出吧！');
    }
  });

  elBtnSettings.addEventListener('click', () => {
    sound.playClick();
    openModal('settings');
  });

  elRankGoalCard.addEventListener('click', () => {
    const st = engine.getState();
    if (st.promotionReady || st.rankProgress >= st.rankGoal) {
      engine.claimPromotion();
      renderAll();
    } else {
      sound.playClick();
      showToast(`再呈递 ${st.rankGoal - st.rankProgress} 次宫务即可奉旨晋升新位份！`);
    }
  });

  elBtnEventPill.addEventListener('click', () => {
    sound.playClick();
    if (engine.getState().pendingEvent) {
      openModal('event');
    } else {
      const rem = Config.EVENT_EVERY_ORDERS - (engine.getState().stats.orders % Config.EVENT_EVERY_ORDERS);
      showToast(`再呈递 ${rem} 笔宫务即可触发一次《甄嬛传》后宫奇遇事件！`);
    }
  });

  elBtnUpgrade.addEventListener('click', () => {
    sound.playClick();
    openModal('upgrade');
  });

  elBtnShop.addEventListener('click', () => {
    sound.playClick();
    openModal('shop');
  });

  elModalClose.addEventListener('click', () => {
    sound.playClick();
    closeModal();
  });
  elModalOverlay.addEventListener('click', (e) => {
    if (e.target === elModalOverlay) closeModal();
  });

  // ==================== 精确 1:1 正方格自适应计算 ====================
  function fitBoardSquare() {
    const wrapper = elBoardGrid.parentElement && elBoardGrid.parentElement.parentElement;
    const frame = elBoardGrid.parentElement;
    if (!wrapper || !frame) return;
    const availW = Math.max(180, wrapper.clientWidth - 14);
    const availH = Math.max(180, wrapper.clientHeight - 4);
    const padAndBorder = 12; // 4px*2 padding + 2px*2 border
    const gapW = (Config.GRID_COLS - 1) * 2;
    const gapH = (Config.GRID_ROWS - 1) * 2;
    const cellSize = Math.floor(Math.min((availW - padAndBorder - gapW) / Config.GRID_COLS, (availH - padAndBorder - gapH) / Config.GRID_ROWS));
    frame.style.width = cellSize * Config.GRID_COLS + gapW + padAndBorder + 'px';
    frame.style.height = cellSize * Config.GRID_ROWS + gapH + padAndBorder + 'px';
  }
  window.addEventListener('resize', fitBoardSquare);

  // ==================== 启动 ====================
  fitBoardSquare();
  renderAll();
  resetIdleTimer();
  requestAnimationFrame(fitBoardSquare);
})(typeof globalThis !== 'undefined' ? globalThis : window);
