/**
 * 甄嬛传：紫禁雅合 · 无限体力版 — 核心游戏引擎 (v2 丰富玩法版 · ZERO DOM)
 * 新增：
 *  - 可合成连点开启的【宫廷宝箱】(chest Lv.1~3, 带剩余次数 charges)
 *  - 3 大宫廷奇宝交互（点金玉如意升阶 / 乾坤锦囊复制 / 破帘金剪剪帘或拆分）
 *  - 【盛宠连击】满 8 次自动赏赐免费宝箱
 *  - 【御前急旨】订单必掉宝箱
 *  - 【《甄嬛传》后宫奇遇】每完成 3 笔宫务触发一次二选一剧情事件
 */
(function (root) {
  'use strict';

  const Config = (typeof module !== 'undefined' && module.exports)
    ? require('./config.js')
    : root.PalaceMerge.Config;

  const Storage = (typeof module !== 'undefined' && module.exports)
    ? require('./storage.js')
    : root.PalaceMerge.Storage;

  let _uidSeq = 1;
  function makeUid() {
    _uidSeq += 1;
    return 'pm_' + Date.now().toString(36) + '_' + _uidSeq.toString(36);
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function isVaultCell(r, c) {
    return r === Config.VAULT_CELL.row && c === Config.VAULT_CELL.col;
  }

  function createItem(chain, level, lockState) {
    const it = {
      uid: makeUid(),
      chain,
      level,
      lockState: lockState || 'none',
    };
    const chainDef = Config.CHAINS[chain];
    if (chainDef && chainDef.isChest) {
      const def = Config.getItemDef(chain, level);
      it.charges = def && def.charges ? def.charges : 4;
    }
    return it;
  }

  class PalaceGameEngine {
    constructor(storageAdapter) {
      this.storage = storageAdapter || Storage.createDefaultAdapter();
      this.listeners = [];
      this.state = null;
      this.lastDeleted = null;
      this.loadOrInit();
    }

    on(fn) {
      this.listeners.push(fn);
      return () => {
        this.listeners = this.listeners.filter((l) => l !== fn);
      };
    }

    emit(ev) {
      for (const fn of this.listeners) {
        try {
          fn(ev, this.state);
        } catch (err) {
          console.error('[PalaceEngine listener error]', err);
        }
      }
    }

    save() {
      this.storage.save(this.state);
    }

    loadOrInit() {
      const saved = this.storage.load();
      if (
        saved &&
        Array.isArray(saved.board) &&
        saved.board.length === Config.GRID_ROWS &&
        Array.isArray(saved.board[0]) &&
        saved.board[0].length === Config.GRID_COLS &&
        saved.version >= 3
      ) {
        this.state = saved;
        if (!this.state.vault) this.state.vault = [];
        if (!this.state.vaultCapacity) this.state.vaultCapacity = Config.INITIAL_VAULT_CAPACITY;
        if (!this.state.discovered) this.state.discovered = {};
        if (!this.state.upgrades) this.state.upgrades = [];
        if (!this.state.stats) this.state.stats = { merges: 0, orders: 0, spawns: 0, curtainsOpened: 0, chestsOpened: 0 };
        if (typeof this.state.bgmEnabled !== 'boolean') this.state.bgmEnabled = true;
        if (typeof this.state.voiceEnabled !== 'boolean') this.state.voiceEnabled = true;
        if (!this.state.bgmTrack) this.state.bgmTrack = 'suiyu';
        if (typeof this.state.comboCount !== 'number') this.state.comboCount = 0;
        if (typeof this.state.eventCursor !== 'number') this.state.eventCursor = 0;
        if (!this.state.orders || this.state.orders.length === 0) {
          this.state.orders = [];
          this._fillOrders();
        }
        return;
      }
      // 从旧版 7x9 平滑迁移到全新 6x7 大正方格（保留银两、玉佩、位份、修缮与音效设置！）
      const carry = saved && typeof saved.silver === 'number' ? saved : null;
      this.resetGame();
      if (carry) {
        this.state.silver = Math.max(this.state.silver, carry.silver || 120);
        this.state.jade = Math.max(this.state.jade, carry.jade || 18);
        this.state.rankLevel = carry.rankLevel || 1;
        this.state.rankGoal = Config.getRankInfo(this.state.rankLevel).goal;
        if (Array.isArray(carry.upgrades)) this.state.upgrades = carry.upgrades;
        if (carry.discovered) this.state.discovered = { ...this.state.discovered, ...carry.discovered };
        if (typeof carry.bgmEnabled === 'boolean') this.state.bgmEnabled = carry.bgmEnabled;
        if (typeof carry.soundEnabled === 'boolean') this.state.soundEnabled = carry.soundEnabled;
        if (typeof carry.voiceEnabled === 'boolean') this.state.voiceEnabled = carry.voiceEnabled;
        if (carry.bgmTrack) this.state.bgmTrack = carry.bgmTrack;
        this.save();
      }
    }

    resetGame() {
      const board = Array.from({ length: Config.GRID_ROWS }, () =>
        Array.from({ length: Config.GRID_COLS }, () => null)
      );

      // 6x7 大正方格开局布局：顶部居中 4 大特色发射器 + 迎新宝箱 & 玉如意！
      board[0][0] = createItem('chest', 1, 'none');
      board[0][1] = createItem('gen_makeup', 1, 'none');
      board[0][2] = createItem('gen_food', 1, 'none');
      board[0][3] = createItem('gen_herb', 1, 'none');
      board[0][4] = createItem('gen_art', 1, 'none');
      board[0][5] = createItem('relic_upgrade', 1, 'none');

      // 隐藏在粉金宫帘中的大惊喜（第5发射器青花御花盆 + 2阶大宝箱 + 破帘金剪 + 官银）
      board[4][5] = createItem('gen_flower', 1, 'curtain');
      board[5][0] = createItem('relic_scissors', 1, 'curtain');
      board[6][0] = createItem('chest', 2, 'curtain');
      board[6][2] = createItem('jade', 2, 'curtain');

      // 棋盘中央展示高清工笔重彩雅物 + 半掀锦帘，开局 3 秒即刻畅快合成！
      board[2][1] = createItem('makeup', 1, 'none');
      board[3][1] = createItem('makeup', 1, 'veil');
      board[2][2] = createItem('makeup', 2, 'none');

      board[2][3] = createItem('food', 1, 'none');
      board[3][3] = createItem('food', 1, 'veil');
      board[2][4] = createItem('food', 2, 'none');

      board[4][1] = createItem('herb', 1, 'none');
      board[4][2] = createItem('herb', 2, 'none');
      board[4][3] = createItem('herb', 1, 'veil');

      board[5][2] = createItem('art', 1, 'none');
      board[5][3] = createItem('art', 1, 'none');
      board[5][4] = createItem('silver', 2, 'none');

      const discovered = {};
      for (let r = 0; r < Config.GRID_ROWS; r++) {
        for (let c = 0; c < Config.GRID_COLS; c++) {
          const it = board[r][c];
          if (it && it.lockState === 'none') {
            discovered[`${it.chain}_${it.level}`] = true;
          }
        }
      }

      const rankInfo = Config.getRankInfo(1);
      this.state = {
        version: 3,
        rankLevel: 1,
        rankProgress: 0,
        rankGoal: rankInfo.goal,
        promotionReady: false,
        silver: 120,
        jade: 18,
        comboCount: 0,
        pendingEvent: null,
        eventCursor: 0,
        board,
        vault: [],
        vaultCapacity: Config.INITIAL_VAULT_CAPACITY,
        orders: [],
        discovered,
        upgrades: [],
        stats: { merges: 0, orders: 0, spawns: 0, curtainsOpened: 0, chestsOpened: 0 },
        soundEnabled: true,
        bgmEnabled: true,
        voiceEnabled: true,
        bgmTrack: 'suiyu',
      };

      // 开局 3 组订单（含 1 组【御前急旨·必掉宝箱】！）
      this.state.orders = [
        {
          id: makeUid(),
          characterId: 'zhenhuan',
          isRoyal: true,
          rewardChest: 1,
          reqs: [{ chain: 'makeup', level: 3, count: 1 }],
          rewardSilver: 58,
          rewardJade: 2,
        },
        {
          id: makeUid(),
          characterId: 'meizhuang',
          isRoyal: false,
          reqs: [
            { chain: 'food', level: 2, count: 1 },
            { chain: 'herb', level: 2, count: 1 },
          ],
          rewardSilver: 72,
          rewardJade: 3,
        },
        {
          id: makeUid(),
          characterId: 'huafei',
          isRoyal: true,
          rewardChest: 1,
          reqs: [
            { chain: 'makeup', level: 4, count: 1 },
            { chain: 'art', level: 2, count: 1 },
          ],
          rewardSilver: 118,
          rewardJade: 4,
        },
      ];

      this.lastDeleted = null;
      this.save();
      this.emit({ type: 'reset' });
    }

    getState() {
      return this.state;
    }

    getCell(r, c) {
      if (r < 0 || r >= Config.GRID_ROWS || c < 0 || c >= Config.GRID_COLS) return null;
      return this.state.board[r][c];
    }

    findEmptyCells() {
      const cells = [];
      for (let r = 0; r < Config.GRID_ROWS; r++) {
        for (let c = 0; c < Config.GRID_COLS; c++) {
          if (isVaultCell(r, c)) continue;
          if (!this.state.board[r][c]) cells.push({ r, c });
        }
      }
      return cells;
    }

    findNearestEmptyCell(originR, originC) {
      const empties = this.findEmptyCells();
      if (empties.length === 0) return null;
      empties.sort((a, b) => {
        const da = (a.r - originR) ** 2 + (a.c - originC) ** 2;
        const db = (b.r - originR) ** 2 + (b.c - originC) ** 2;
        if (da !== db) return da - db;
        return a.r !== b.r ? a.r - b.r : a.c - b.c;
      });
      return empties[0];
    }

    _deliverItemToBoardOrVault(item, nearR, nearC) {
      this._markDiscovered(item.chain, item.level);
      const empty = this.findNearestEmptyCell(nearR != null ? nearR : 4, nearC != null ? nearC : 3);
      if (empty) {
        this.state.board[empty.r][empty.c] = item;
        return { where: 'board', at: empty, item };
      }
      if (this.state.vault.length < this.state.vaultCapacity) {
        this.state.vault.push(item);
        return { where: 'vault', item };
      }
      return { where: 'none' };
    }

    _markDiscovered(chain, level) {
      const key = `${chain}_${level}`;
      if (!this.state.discovered[key]) {
        this.state.discovered[key] = true;
        if (level >= 2) {
          this.state.jade += 1;
          this.emit({ type: 'discover', chain, level, rewardJade: 1 });
        }
        return true;
      }
      return false;
    }

    _openAdjacentCurtains(r, c) {
      const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
      const opened = [];
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        const adj = this.getCell(nr, nc);
        if (adj && adj.lockState === 'curtain') {
          adj.lockState = 'none';
          this._markDiscovered(adj.chain, adj.level);
          this.state.stats.curtainsOpened += 1;
          opened.push({ r: nr, c: nc, item: adj });
        }
      }
      return opened;
    }

    /**
     * 点击发射宝器产出棋子 — 零体力，零冷却！
     */
    spawnFromGenerator(r, c) {
      const item = this.getCell(r, c);
      if (!item || item.lockState !== 'none') return { ok: false, reason: 'invalid' };
      const chainDef = Config.CHAINS[item.chain];
      if (!chainDef || !chainDef.isGenerator) return { ok: false, reason: 'not_generator' };

      const target = this.findNearestEmptyCell(r, c);
      if (!target) {
        this.emit({ type: 'board_full' });
        return { ok: false, reason: 'board_full' };
      }

      const itemDef = Config.getItemDef(item.chain, item.level);
      const roll = Math.random();
      let acc = 0;
      let spawnLevel = 1;
      for (const [lvl, prob] of itemDef.dropTable) {
        acc += prob;
        if (roll <= acc) {
          spawnLevel = lvl;
          break;
        }
      }

      const spawned = createItem(chainDef.produces, spawnLevel, 'none');
      this.state.board[target.r][target.c] = spawned;
      this.state.stats.spawns += 1;
      this._markDiscovered(spawned.chain, spawned.level);
      this.save();

      this.emit({ type: 'spawn', from: { r, c }, to: target, item: spawned });
      return { ok: true, to: target, item: spawned };
    }

    /**
     * 创新核心玩法：连续点击开启【宫廷宝箱】爆出宝器、银玉与奇宝神物！
     */
    openChest(r, c) {
      const item = this.getCell(r, c);
      if (!item || item.lockState !== 'none') return { ok: false, reason: 'invalid' };
      const chainDef = Config.CHAINS[item.chain];
      if (!chainDef || !chainDef.isChest) return { ok: false, reason: 'not_chest' };

      const target = this.findNearestEmptyCell(r, c);
      if (!target) {
        this.emit({ type: 'board_full' });
        return { ok: false, reason: 'board_full' };
      }

      const def = Config.getItemDef(item.chain, item.level);
      if (typeof item.charges !== 'number') item.charges = def ? def.charges : 4;

      // 按宝箱品阶抽取丰厚奖励
      const loot = this._rollChestLoot(item.level);
      this.state.board[target.r][target.c] = loot;
      this._markDiscovered(loot.chain, loot.level);

      item.charges -= 1;
      let exhausted = false;
      if (item.charges <= 0) {
        this.state.board[r][c] = null;
        this.state.stats.chestsOpened += 1;
        exhausted = true;
      }

      this.save();
      this.emit({
        type: 'chest_loot',
        from: { r, c },
        to: target,
        chestLevel: item.level,
        remaining: Math.max(0, item.charges),
        exhausted,
        item: loot,
      });
      return { ok: true, to: target, item: loot, exhausted };
    }

    _rollChestLoot(chestLevel) {
      const genPool = ['gen_makeup', 'gen_food', 'gen_herb', 'gen_art', 'gen_flower'];
      const relicPool = ['relic_upgrade', 'relic_copy', 'relic_scissors'];
      const r = Math.random();

      if (chestLevel >= 3) {
        if (r < 0.34) return createItem(relicPool[Math.floor(Math.random() * relicPool.length)], 1, 'none');
        if (r < 0.68) return createItem(genPool[Math.floor(Math.random() * genPool.length)], Math.random() < 0.35 ? 2 : 1, 'none');
        if (r < 0.86) return createItem('jade', 2, 'none');
        return createItem('silver', 3, 'none');
      }
      if (chestLevel === 2) {
        if (r < 0.24) return createItem(relicPool[Math.floor(Math.random() * relicPool.length)], 1, 'none');
        if (r < 0.56) return createItem(genPool[Math.floor(Math.random() * genPool.length)], 1, 'none');
        if (r < 0.78) return createItem('jade', Math.random() < 0.4 ? 2 : 1, 'none');
        return createItem('silver', 2, 'none');
      }
      // 1阶铜扣小木匣
      if (r < 0.12) return createItem(relicPool[Math.floor(Math.random() * relicPool.length)], 1, 'none');
      if (r < 0.42) return createItem(genPool[Math.floor(Math.random() * genPool.length)], 1, 'none');
      if (r < 0.68) return createItem('silver', Math.random() < 0.5 ? 2 : 1, 'none');
      return createItem('jade', 1, 'none');
    }

    collectItem(r, c) {
      const item = this.getCell(r, c);
      if (!item || item.lockState !== 'none') return { ok: false, reason: 'invalid' };
      const chainDef = Config.CHAINS[item.chain];
      if (!chainDef || !chainDef.isCollectible) return { ok: false, reason: 'not_collectible' };

      const def = Config.getItemDef(item.chain, item.level);
      const amount = def ? def.value : 1;
      if (chainDef.collectType === 'silver') this.state.silver += amount;
      else if (chainDef.collectType === 'jade') this.state.jade += amount;

      this.state.board[r][c] = null;
      this.save();
      this.emit({ type: 'collect', at: { r, c }, collectType: chainDef.collectType, amount, item });
      return { ok: true, collectType: chainDef.collectType, amount };
    }

    countGeneratorsOfChain(genChain) {
      let total = 0;
      for (let r = 0; r < Config.GRID_ROWS; r++) {
        for (let c = 0; c < Config.GRID_COLS; c++) {
          const it = this.state.board[r][c];
          if (it && it.chain === genChain) total += 1;
        }
      }
      for (const it of this.state.vault) {
        if (it.chain === genChain) total += 1;
      }
      return total;
    }

    /**
     * 处理 3 大清宫奇宝（玉如意升阶 / 乾坤锦囊复制 / 破帘金剪）
     */
    _applyRelic(src, fromR, fromC, dst, toR, toC) {
      const srcDef = Config.CHAINS[src.chain];
      if (!srcDef || !srcDef.isRelic) return null;

      // 1. 破帘金剪：可剪开任意锦帘，或把 Lv.2+ 棋子一分为二
      if (srcDef.relicAction === 'scissors') {
        if (dst.lockState === 'curtain' || dst.lockState === 'veil') {
          dst.lockState = 'none';
          this.state.board[fromR][fromC] = null;
          this.state.stats.curtainsOpened += 1;
          this._markDiscovered(dst.chain, dst.level);
          this.save();
          this.emit({ type: 'relic_used', action: 'cut_curtain', at: { r: toR, c: toC }, item: dst });
          return { ok: true, action: 'relic' };
        }
        if (dst.lockState === 'none' && dst.level >= 2) {
          const dstChain = Config.CHAINS[dst.chain];
          if (dstChain.isRelic) return null;
          const empty = this.findNearestEmptyCell(toR, toC);
          if (!empty) {
            this.emit({ type: 'board_full' });
            return { ok: false, reason: 'board_full' };
          }
          const half1 = createItem(dst.chain, dst.level - 1, 'none');
          const half2 = createItem(dst.chain, dst.level - 1, 'none');
          this.state.board[toR][toC] = half1;
          this.state.board[empty.r][empty.c] = half2;
          this.state.board[fromR][fromC] = null;
          this.save();
          this.emit({ type: 'relic_used', action: 'split', at: { r: toR, c: toC }, extra: empty, item: half1 });
          return { ok: true, action: 'relic' };
        }
        return null;
      }

      if (dst.lockState !== 'none') return null;
      const dstChain = Config.CHAINS[dst.chain];
      if (!dstChain || dstChain.isRelic) return null;

      // 2. 点金玉如意：直接升 1 阶（支持普通雅物、发射宝器、宝箱、银玉！）
      if (srcDef.relicAction === 'upgrade') {
        const maxL = Config.getMaxLevel(dst.chain);
        if (dst.level >= maxL) return null;
        const upgraded = createItem(dst.chain, dst.level + 1, 'none');
        this.state.board[toR][toC] = upgraded;
        this.state.board[fromR][fromC] = null;
        this._markDiscovered(upgraded.chain, upgraded.level);
        this.save();
        this.emit({ type: 'relic_used', action: 'upgrade', at: { r: toR, c: toC }, item: upgraded });
        return { ok: true, action: 'relic' };
      }

      // 3. 乾坤锦囊：凭空复制出一件一模一样的棋子（非发射器）
      if (srcDef.relicAction === 'copy') {
        if (dstChain.isGenerator) return null;
        const empty = this.findNearestEmptyCell(toR, toC);
        if (!empty) {
          this.emit({ type: 'board_full' });
          return { ok: false, reason: 'board_full' };
        }
        const copy = createItem(dst.chain, dst.level, 'none');
        this.state.board[empty.r][empty.c] = copy;
        this.state.board[fromR][fromC] = null;
        this.save();
        this.emit({ type: 'relic_used', action: 'copy', at: empty, item: copy });
        return { ok: true, action: 'relic' };
      }

      return null;
    }

    /**
     * 移动 / 合成 / 奇宝交互 / 互换 / 收纳进紫檀百宝箱
     */
    moveOrMerge(fromR, fromC, toR, toC) {
      if (fromR === toR && fromC === toC) return { ok: false, reason: 'same_cell' };
      const src = this.getCell(fromR, fromC);
      if (!src || src.lockState !== 'none') return { ok: false, reason: 'invalid_source' };

      if (isVaultCell(toR, toC)) {
        return this.storeInVault(fromR, fromC);
      }

      if (toR < 0 || toR >= Config.GRID_ROWS || toC < 0 || toC >= Config.GRID_COLS) {
        return { ok: false, reason: 'out_of_bounds' };
      }

      const dst = this.getCell(toR, toC);

      if (!dst) {
        this.state.board[toR][toC] = src;
        this.state.board[fromR][fromC] = null;
        this.save();
        this.emit({ type: 'move', from: { r: fromR, c: fromC }, to: { r: toR, c: toC }, item: src });
        return { ok: true, action: 'move' };
      }

      // 优先检查奇宝道具作用！
      const relicRes = this._applyRelic(src, fromR, fromC, dst, toR, toC);
      if (relicRes) return relicRes;

      if (dst.lockState === 'curtain') {
        return { ok: false, reason: 'target_curtain' };
      }

      // 合成检查（含同阶宝箱合高阶大宝箱！）
      const maxLevel = Config.getMaxLevel(src.chain);
      if (dst.chain === src.chain && dst.level === src.level && src.level < maxLevel) {
        const wasVeil = dst.lockState === 'veil';
        const merged = createItem(src.chain, src.level + 1, 'none');
        this.state.board[toR][toC] = merged;
        this.state.board[fromR][fromC] = null;
        this.state.stats.merges += 1;
        if (wasVeil) this.state.stats.curtainsOpened += 1;

        const isNew = this._markDiscovered(merged.chain, merged.level);
        const openedCurtains = this._openAdjacentCurtains(toR, toC);

        // 盛宠连击计数：满 8 连合自动掉落 1 个免费宝箱！
        this.state.comboCount = (this.state.comboCount || 0) + 1;
        let comboReward = null;
        if (this.state.comboCount >= Config.COMBO_GOAL) {
          this.state.comboCount = 0;
          const giftChest = createItem('chest', 1, 'none');
          comboReward = this._deliverItemToBoardOrVault(giftChest, toR, toC);
        }

        // 高阶合成额外掉落纹银或翡翠佩
        let bonusDrop = null;
        const chainDef = Config.CHAINS[merged.chain];
        if (!chainDef.isGenerator && !chainDef.isCollectible && !chainDef.isChest && merged.level >= 4) {
          const emptyNear = this.findNearestEmptyCell(toR, toC);
          if (emptyNear) {
            const roll = Math.random();
            if (merged.level >= 6 && roll < 0.18) {
              const bItem = createItem('jade', 1, 'none');
              this.state.board[emptyNear.r][emptyNear.c] = bItem;
              this._markDiscovered('jade', 1);
              bonusDrop = { at: emptyNear, item: bItem };
            } else if (roll < 0.34) {
              const bItem = createItem('silver', 1, 'none');
              this.state.board[emptyNear.r][emptyNear.c] = bItem;
              this._markDiscovered('silver', 1);
              bonusDrop = { at: emptyNear, item: bItem };
            }
          }
        }

        this.save();
        this.emit({
          type: 'merge',
          from: { r: fromR, c: fromC },
          to: { r: toR, c: toC },
          item: merged,
          unlocked: wasVeil,
          openedCurtains,
          isNew,
          bonusDrop,
          comboCount: this.state.comboCount,
          comboReward,
        });
        return { ok: true, action: 'merge', item: merged };
      }

      if (dst.lockState !== 'none') {
        return { ok: false, reason: 'target_locked' };
      }

      // 开放物品互换位置
      this.state.board[toR][toC] = src;
      this.state.board[fromR][fromC] = dst;
      this.save();
      this.emit({ type: 'swap', from: { r: fromR, c: fromC }, to: { r: toR, c: toC } });
      return { ok: true, action: 'swap' };
    }

    storeInVault(r, c) {
      const item = this.getCell(r, c);
      if (!item || item.lockState !== 'none') return { ok: false, reason: 'invalid' };
      if (this.state.vault.length >= this.state.vaultCapacity) {
        this.emit({ type: 'vault_full' });
        return { ok: false, reason: 'vault_full' };
      }
      this.state.vault.push(item);
      this.state.board[r][c] = null;
      this.save();
      this.emit({ type: 'vault_store', from: { r, c }, item });
      return { ok: true, action: 'vault_store' };
    }

    takeFromVault(index) {
      if (index < 0 || index >= this.state.vault.length) return { ok: false, reason: 'invalid' };
      const target = this.findNearestEmptyCell(Config.VAULT_CELL.row, Config.VAULT_CELL.col);
      if (!target) {
        this.emit({ type: 'board_full' });
        return { ok: false, reason: 'board_full' };
      }
      const [item] = this.state.vault.splice(index, 1);
      this.state.board[target.r][target.c] = item;
      this.save();
      this.emit({ type: 'vault_take', to: target, item });
      return { ok: true, to: target, item };
    }

    getNextVaultSlotCost() {
      return Config.VAULT_SLOT_COST + (this.state.vaultCapacity - Config.INITIAL_VAULT_CAPACITY) * 20;
    }

    expandVault() {
      if (this.state.vaultCapacity >= Config.MAX_VAULT_CAPACITY) return { ok: false, reason: 'max_capacity' };
      const cost = this.getNextVaultSlotCost();
      if (this.state.silver < cost) return { ok: false, reason: 'insufficient_silver', cost };
      this.state.silver -= cost;
      this.state.vaultCapacity += 1;
      this.save();
      this.emit({ type: 'vault_expand', capacity: this.state.vaultCapacity });
      return { ok: true, capacity: this.state.vaultCapacity };
    }

    sellItem(r, c) {
      const item = this.getCell(r, c);
      if (!item || item.lockState !== 'none') return { ok: false, reason: 'invalid' };
      const chainDef = Config.CHAINS[item.chain];
      if (chainDef.isGenerator && this.countGeneratorsOfChain(item.chain) <= 1) {
        return { ok: false, reason: 'last_generator' };
      }
      const def = Config.getItemDef(item.chain, item.level);
      const silver = def ? (def.sell || 2) : 2;
      this.lastDeleted = { r, c, item: clone(item), silver };
      this.state.board[r][c] = null;
      this.state.silver += silver;
      this.save();
      this.emit({ type: 'sell', at: { r, c }, item, silver });
      return { ok: true, silver };
    }

    undoSell() {
      if (!this.lastDeleted) return { ok: false, reason: 'nothing_to_undo' };
      const { r, c, item, silver } = this.lastDeleted;
      if (this.state.silver < silver) return { ok: false, reason: 'insufficient_silver' };
      const target = !this.state.board[r][c] && !isVaultCell(r, c) ? { r, c } : this.findNearestEmptyCell(r, c);
      if (!target) return { ok: false, reason: 'board_full' };
      this.state.silver -= silver;
      this.state.board[target.r][target.c] = item;
      this.lastDeleted = null;
      this.save();
      this.emit({ type: 'undo_sell', at: target, item });
      return { ok: true, at: target, item };
    }

    evaluateOrders() {
      const boardCounts = {};
      for (let r = 0; r < Config.GRID_ROWS; r++) {
        for (let c = 0; c < Config.GRID_COLS; c++) {
          const it = this.state.board[r][c];
          if (it && it.lockState === 'none') {
            const k = `${it.chain}_${it.level}`;
            if (!boardCounts[k]) boardCounts[k] = [];
            boardCounts[k].push({ r, c });
          }
        }
      }

      const matchedCells = new Set();
      const orderStatuses = this.state.orders.map((order) => {
        const usedInOrder = {};
        let ready = true;
        const reqStates = order.reqs.map((req) => {
          const k = `${req.chain}_${req.level}`;
          const list = boardCounts[k] || [];
          const prevUsed = usedInOrder[k] || 0;
          const avail = Math.max(0, list.length - prevUsed);
          const have = Math.min(req.count, avail);
          usedInOrder[k] = prevUsed + have;
          if (have < req.count) ready = false;
          for (let i = 0; i < Math.min(list.length, prevUsed + req.count); i++) {
            matchedCells.add(`${list[i].r}_${list[i].c}`);
          }
          return { ...req, have, done: have >= req.count };
        });
        return { order, reqStates, ready };
      });

      return { orderStatuses, matchedCells };
    }

    deliverOrder(orderId) {
      const idx = this.state.orders.findIndex((o) => o.id === orderId);
      if (idx === -1) return { ok: false, reason: 'not_found' };
      const order = this.state.orders[idx];

      const toConsume = [];
      const claimed = new Set();
      for (const req of order.reqs) {
        let needed = req.count;
        for (let r = 0; r < Config.GRID_ROWS && needed > 0; r++) {
          for (let c = 0; c < Config.GRID_COLS && needed > 0; c++) {
            const key = `${r}_${c}`;
            if (claimed.has(key)) continue;
            const it = this.state.board[r][c];
            if (it && it.lockState === 'none' && it.chain === req.chain && it.level === req.level) {
              claimed.add(key);
              toConsume.push({ r, c, item: it });
              needed -= 1;
            }
          }
        }
        if (needed > 0) return { ok: false, reason: 'incomplete' };
      }

      for (const cell of toConsume) {
        this.state.board[cell.r][cell.c] = null;
      }

      let silverMult = 1;
      for (const upId of this.state.upgrades) {
        const up = Config.PALACE_UPGRADES.find((u) => u.id === upId);
        if (up && up.reward && up.reward.silverBonus) silverMult += up.reward.silverBonus;
      }

      const gainedSilver = Math.round(order.rewardSilver * silverMult);
      const gainedJade = order.rewardJade;
      this.state.silver += gainedSilver;
      this.state.jade += gainedJade;
      this.state.stats.orders += 1;
      this.state.rankProgress += 1;
      if (this.state.rankProgress >= this.state.rankGoal) {
        this.state.promotionReady = true;
      }

      // 若是【御前急旨】订单，必定赏赐一个宝箱！
      let chestDelivered = null;
      if (order.rewardChest) {
        chestDelivered = this._deliverItemToBoardOrVault(createItem('chest', order.rewardChest, 'none'), 2, 3);
      }

      // 每完成 3 笔宫务，触发一次《甄嬛传》后宫奇遇事件！
      let triggeredEvent = null;
      if (!this.state.pendingEvent && this.state.stats.orders % Config.EVENT_EVERY_ORDERS === 0) {
        const evDef = Config.PALACE_EVENTS[this.state.eventCursor % Config.PALACE_EVENTS.length];
        this.state.eventCursor += 1;
        this.state.pendingEvent = evDef.id;
        triggeredEvent = evDef;
      }

      this.state.orders.splice(idx, 1);
      this._fillOrders();
      this.lastDeleted = null;
      this.save();

      this.emit({
        type: 'order_delivered',
        order,
        gainedSilver,
        gainedJade,
        chestDelivered,
        triggeredEvent,
        promotionReady: this.state.promotionReady,
      });
      return { ok: true, gainedSilver, gainedJade, chestDelivered, triggeredEvent };
    }

    /**
     * 处理《甄嬛传》后宫奇遇抉择并派发奖励
     */
    resolveEventChoice(choiceIdx) {
      if (!this.state.pendingEvent) return { ok: false, reason: 'no_event' };
      const evDef = Config.PALACE_EVENTS.find((e) => e.id === this.state.pendingEvent);
      if (!evDef || !evDef.choices[choiceIdx]) return { ok: false, reason: 'invalid_choice' };

      const choice = evDef.choices[choiceIdx];
      if (choice.silver) this.state.silver += choice.silver;
      if (choice.jade) this.state.jade += choice.jade;

      const delivered = [];
      if (Array.isArray(choice.rewards)) {
        for (const r of choice.rewards) {
          delivered.push(this._deliverItemToBoardOrVault(createItem(r.chain, r.level, 'none'), 3, 3));
        }
      }

      this.state.pendingEvent = null;
      this.save();
      this.emit({ type: 'event_resolved', event: evDef, choice, delivered });
      return { ok: true, choice, delivered };
    }

    claimPromotion() {
      if (!this.state.promotionReady && this.state.rankProgress < this.state.rankGoal) {
        return { ok: false, reason: 'not_ready' };
      }
      const bonusSilver = 95 + this.state.rankLevel * 30;
      const bonusJade = 6 + Math.min(12, this.state.rankLevel);
      this.state.silver += bonusSilver;
      this.state.jade += bonusJade;
      this.state.rankLevel += 1;
      const nextRank = Config.getRankInfo(this.state.rankLevel);
      this.state.rankProgress = 0;
      this.state.rankGoal = nextRank.goal;
      this.state.promotionReady = false;

      // 晋升必赏：1个2阶描金朱漆宝匣 + 1个随机宝器！
      const genChains = ['gen_makeup', 'gen_food', 'gen_herb', 'gen_art', 'gen_flower'];
      const giftChain = genChains[(this.state.rankLevel - 2) % genChains.length];
      const giftGen = createItem(giftChain, 1, 'none');
      this._deliverItemToBoardOrVault(giftGen, 1, 3);
      this._deliverItemToBoardOrVault(createItem('chest', 2, 'none'), 2, 3);

      this.save();
      this.emit({
        type: 'promotion',
        rankLevel: this.state.rankLevel,
        rankTitle: nextRank.title,
        bonusSilver,
        bonusJade,
        giftItem: giftGen,
      });
      return { ok: true, rankTitle: nextRank.title, bonusSilver, bonusJade };
    }

    buyShopOffer(offerId) {
      const offer = Config.SHOP_OFFERS.find((o) => o.id === offerId);
      if (!offer) return { ok: false, reason: 'not_found' };
      if (offer.currency === 'silver' && this.state.silver < offer.price) return { ok: false, reason: 'insufficient_silver' };
      if (offer.currency === 'jade' && this.state.jade < offer.price) return { ok: false, reason: 'insufficient_jade' };

      const target = this.findNearestEmptyCell(4, 3);
      if (!target && this.state.vault.length >= this.state.vaultCapacity) return { ok: false, reason: 'no_space' };

      if (offer.currency === 'silver') this.state.silver -= offer.price;
      else this.state.jade -= offer.price;

      const item = createItem(offer.chain, offer.level, 'none');
      const res = this._deliverItemToBoardOrVault(item, 4, 3);
      this.save();
      this.emit({ type: 'shop_buy', offer, item, where: res.where, target: res.at });
      return { ok: true, item, where: res.where };
    }

    buyPalaceUpgrade(upgradeId) {
      if (this.state.upgrades.includes(upgradeId)) return { ok: false, reason: 'already_owned' };
      const up = Config.PALACE_UPGRADES.find((u) => u.id === upgradeId);
      if (!up) return { ok: false, reason: 'not_found' };
      if (this.state.silver < up.cost) return { ok: false, reason: 'insufficient_silver' };

      this.state.silver -= up.cost;
      this.state.upgrades.push(upgradeId);

      if (up.reward) {
        if (up.reward.jade) this.state.jade += up.reward.jade;
        const rewardItems = up.reward.items || (up.reward.item ? [up.reward.item] : []);
        for (const ri of rewardItems) {
          this._deliverItemToBoardOrVault(createItem(ri.chain, ri.level, 'none'), 2, 3);
        }
      }

      this.save();
      this.emit({ type: 'upgrade_bought', upgrade: up });
      return { ok: true, upgrade: up };
    }

    findMergeHint() {
      const openByKey = {};
      const veilByKey = {};

      for (let r = 0; r < Config.GRID_ROWS; r++) {
        for (let c = 0; c < Config.GRID_COLS; c++) {
          const it = this.state.board[r][c];
          if (!it || it.lockState === 'curtain') continue;
          if (it.level >= Config.getMaxLevel(it.chain)) continue;
          const k = `${it.chain}_${it.level}`;
          if (it.lockState === 'veil') {
            if (!veilByKey[k]) veilByKey[k] = [];
            veilByKey[k].push({ r, c });
          } else {
            if (!openByKey[k]) openByKey[k] = [];
            openByKey[k].push({ r, c });
          }
        }
      }

      for (const k of Object.keys(openByKey)) {
        if (veilByKey[k] && veilByKey[k].length > 0) return [openByKey[k][0], veilByKey[k][0]];
      }
      for (const k of Object.keys(openByKey)) {
        if (openByKey[k].length >= 2) return [openByKey[k][0], openByKey[k][1]];
      }
      return null;
    }

    setSoundEnabled(enabled) {
      this.state.soundEnabled = !!enabled;
      this.save();
    }

    setAudioPrefs(prefs) {
      if (typeof prefs.soundEnabled === 'boolean') this.state.soundEnabled = prefs.soundEnabled;
      if (typeof prefs.bgmEnabled === 'boolean') this.state.bgmEnabled = prefs.bgmEnabled;
      if (typeof prefs.voiceEnabled === 'boolean') this.state.voiceEnabled = prefs.voiceEnabled;
      if (prefs.bgmTrack) this.state.bgmTrack = prefs.bgmTrack;
      this.save();
    }

    _fillOrders() {
      const ownedChains = [];
      const genMap = {
        gen_makeup: 'makeup',
        gen_food: 'food',
        gen_herb: 'herb',
        gen_art: 'art',
        gen_flower: 'flower',
      };
      for (const [gen, ch] of Object.entries(genMap)) {
        if (this.countGeneratorsOfChain(gen) > 0) ownedChains.push(ch);
      }
      if (ownedChains.length === 0) ownedChains.push('makeup', 'food');

      const usedChars = new Set(this.state.orders.map((o) => o.characterId));
      while (this.state.orders.length < 3) {
        const poolChars = Config.CHARACTERS.filter((c) => !usedChars.has(c.id));
        const ch = (poolChars.length > 0 ? poolChars : Config.CHARACTERS)[
          Math.floor(Math.random() * (poolChars.length > 0 ? poolChars.length : Config.CHARACTERS.length))
        ];
        usedChars.add(ch.id);

        const rank = this.state.rankLevel;
        const reqCount = Math.random() < (rank >= 2 ? 0.65 : 0.45) ? 2 : 1;
        const reqs = [];
        const picked = new Set();

        for (let i = 0; i < reqCount; i++) {
          const cPool = ownedChains.filter((c) => !picked.has(c));
          const chain = (cPool.length > 0 ? cPool : ownedChains)[
            Math.floor(Math.random() * (cPool.length > 0 ? cPool : ownedChains).length)
          ];
          picked.add(chain);
          const maxL = Config.getMaxLevel(chain);
          const minL = Math.min(maxL - 1, Math.max(2, Math.floor(rank / 2) + 1));
          const capL = Math.min(maxL, minL + 2 + (rank >= 3 ? 1 : 0));
          const level = minL + Math.floor(Math.random() * (capL - minL + 1));
          reqs.push({ chain, level, count: 1 });
        }

        let score = 0;
        for (const req of reqs) score += Math.pow(2, req.level - 1) * 16;
        const rewardSilver = Math.max(38, Math.round(score * (0.9 + Math.random() * 0.25)));
        const rewardJade = Math.max(1, Math.min(9, Math.floor(score / 62) + 1));

        // 40% 概率刷出【御前急旨·必掉宝箱】！
        const isRoyal = Math.random() < 0.42;
        this.state.orders.push({
          id: makeUid(),
          characterId: ch.id,
          isRoyal,
          rewardChest: isRoyal ? (score >= 160 ? 2 : 1) : 0,
          reqs,
          rewardSilver,
          rewardJade,
        });
      }
    }
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PalaceGameEngine, isVaultCell };
  } else {
    root.PalaceMerge = root.PalaceMerge || {};
    root.PalaceMerge.PalaceGameEngine = PalaceGameEngine;
    root.PalaceMerge.isVaultCell = isVaultCell;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
