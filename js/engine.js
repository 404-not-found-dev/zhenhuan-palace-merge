/**
 * 甄嬛传：宫廷合成 · 无限体力版 — 纯无头核心引擎 (ZERO DOM)
 * 支持：
 *  - 免体力/零冷却宝器产出
 *  - 经典 7x9 棋盘：普通格 + 粉色半掀锦帘格(合成解封) + 宫廷封锁锦帘(相邻合成自动揭帘！)
 *  - 甄嬛传后宫位份晋升体系 + 宫务订单 + 紫檀百宝箱收纳 + 内务府宝库 + 宫殿修缮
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

  /**
   * lockState:
   *  - 'none': 完全开放可拖动
   *  - 'veil': 半掀粉金锦帘（可看清物品，拖相同物品过来合成即可解封！）
   *  - 'curtain': 紧闭宫廷锦帘（在相邻格子完成一次合成，自动掀开变为可用/半掀！）
   */
  function createItem(chain, level, lockState) {
    return {
      uid: makeUid(),
      chain,
      level,
      lockState: lockState || 'none',
    };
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
      if (saved && Array.isArray(saved.board) && saved.board.length === Config.GRID_ROWS) {
        this.state = saved;
        if (!this.state.vault) this.state.vault = [];
        if (!this.state.vaultCapacity) this.state.vaultCapacity = Config.INITIAL_VAULT_CAPACITY;
        if (!this.state.discovered) this.state.discovered = {};
        if (!this.state.upgrades) this.state.upgrades = [];
        if (!this.state.stats) this.state.stats = { merges: 0, orders: 0, spawns: 0, curtainsOpened: 0 };
        if (typeof this.state.bgmEnabled !== 'boolean') this.state.bgmEnabled = true;
        if (typeof this.state.voiceEnabled !== 'boolean') this.state.voiceEnabled = true;
        if (!this.state.bgmTrack) this.state.bgmTrack = 'suiyu';
        if (!this.state.orders || this.state.orders.length === 0) {
          this.state.orders = [];
          this._fillOrders();
        }
        return;
      }
      this.resetGame();
    }

    resetGame() {
      const board = Array.from({ length: Config.GRID_ROWS }, () =>
        Array.from({ length: Config.GRID_COLS }, () => null)
      );

      // 四大宫廷产出宝器置于棋盘上方，开局即刻免费无限畅点！
      board[0][1] = createItem('gen_makeup', 1, 'none');
      board[0][2] = createItem('gen_food', 1, 'none');
      board[0][4] = createItem('gen_herb', 1, 'none');
      board[0][5] = createItem('gen_art', 1, 'none');

      // 还原《甄嬛传：归来》标志性的角落粉金秘宝帘（挂着金心锁的赏赐宝藏，在旁边合成即可揭帘！）
      board[0][0] = createItem('silver', 2, 'curtain');
      board[0][6] = createItem('jade', 2, 'curtain');
      board[8][0] = createItem('silver', 3, 'curtain');
      board[8][3] = createItem('jade', 2, 'curtain');
      board[7][0] = createItem('makeup', 3, 'curtain');
      board[7][6] = createItem('food', 3, 'curtain');

      // 半掀锦帘格（还原截图第5行第2列那种半掀帘效果！拖动相同物品即可合成揭开！）
      board[4][1] = createItem('makeup', 1, 'none');
      board[5][1] = createItem('makeup', 1, 'veil'); // 拖(4,1)到(5,1)瞬间合成2级玫瑰胭脂！
      board[3][2] = createItem('makeup', 2, 'none');
      board[4][3] = createItem('food', 1, 'none');
      board[5][3] = createItem('food', 1, 'veil');
      board[3][4] = createItem('food', 2, 'none');
      board[4][5] = createItem('herb', 1, 'none');
      board[5][5] = createItem('herb', 1, 'veil');
      board[6][2] = createItem('art', 1, 'none');
      board[6][3] = createItem('art', 1, 'none');
      board[6][4] = createItem('silver', 2, 'none'); // 迎新银锭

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
        version: 1,
        rankLevel: 1,
        rankProgress: 0,
        rankGoal: rankInfo.goal,
        promotionReady: false,
        silver: 120,
        jade: 18,
        board,
        vault: [],
        vaultCapacity: Config.INITIAL_VAULT_CAPACITY,
        orders: [],
        discovered,
        upgrades: [],
        stats: { merges: 0, orders: 0, spawns: 0, curtainsOpened: 0 },
        soundEnabled: true,
        bgmEnabled: true,
        voiceEnabled: true,
        bgmTrack: 'suiyu',
      };

      // 开局 3 组甄嬛传经典宫务订单（第一单很快即可完成！）
      this.state.orders = [
        {
          id: makeUid(),
          characterId: 'zhenhuan',
          reqs: [
            { chain: 'makeup', level: 3, count: 1 }, // 粉瓷妆刷筒（呼应截图桌案上的妆刷筒！）
          ],
          rewardSilver: 56,
          rewardJade: 2,
        },
        {
          id: makeUid(),
          characterId: 'meizhuang',
          reqs: [
            { chain: 'food', level: 2, count: 1 }, // 枣泥山药糕
            { chain: 'herb', level: 2, count: 1 }, // 凝露合欢花
          ],
          rewardSilver: 72,
          rewardJade: 3,
        },
        {
          id: makeUid(),
          characterId: 'huafei',
          reqs: [
            { chain: 'makeup', level: 4, count: 1 }, // 碧玉步摇
            { chain: 'art', level: 2, count: 1 }, // 巧手剪纸小像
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

    /**
     * 在相邻格子完成合成时，自动揭开紧闭的粉色宫廷锦帘 (curtain -> none)！
     */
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
     * 点击宝器产出物品 — 零体力消耗，零冷却等待！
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
     * 收取纹银或翡翠玉佩
     */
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
     * 移动 / 合成 / 互换 / 收纳进紫檀百宝箱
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

      // 移入空格
      if (!dst) {
        this.state.board[toR][toC] = src;
        this.state.board[fromR][fromC] = null;
        this.save();
        this.emit({ type: 'move', from: { r: fromR, c: fromC }, to: { r: toR, c: toC }, item: src });
        return { ok: true, action: 'move' };
      }

      // 紧闭锦帘不能直接拖放合成（需在相邻格合成来揭帘）
      if (dst.lockState === 'curtain') {
        return { ok: false, reason: 'target_curtain' };
      }

      // 检查是否可合成（支持与半掀锦帘格 'veil' 合成并揭帘！）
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

        // 高阶雅物合成额外掉落纹银或玉佩！
        let bonusDrop = null;
        const chainDef = Config.CHAINS[merged.chain];
        if (!chainDef.isGenerator && !chainDef.isCollectible && merged.level >= 4) {
          const emptyNear = this.findNearestEmptyCell(toR, toC);
          if (emptyNear) {
            const roll = Math.random();
            if (merged.level >= 6 && roll < 0.15) {
              const bItem = createItem('jade', 1, 'none');
              this.state.board[emptyNear.r][emptyNear.c] = bItem;
              this._markDiscovered('jade', 1);
              bonusDrop = { at: emptyNear, item: bItem };
            } else if (roll < 0.30) {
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
        });
        return { ok: true, action: 'merge', item: merged, unlocked: wasVeil, openedCurtains, bonusDrop };
      }

      if (dst.lockState !== 'none') {
        return { ok: false, reason: 'target_locked' };
      }

      // 两个开放物品互换位置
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
      if (this.state.vaultCapacity >= Config.MAX_VAULT_CAPACITY) {
        return { ok: false, reason: 'max_capacity' };
      }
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

      this.state.orders.splice(idx, 1);
      this._fillOrders();
      this.lastDeleted = null;
      this.save();

      this.emit({
        type: 'order_delivered',
        order,
        gainedSilver,
        gainedJade,
        promotionReady: this.state.promotionReady,
      });
      return { ok: true, gainedSilver, gainedJade, promotionReady: this.state.promotionReady };
    }

    /**
     * 奉旨晋升位份！领取圣旨赏赐（纹银 + 玉佩 + 宝器礼盒）
     */
    claimPromotion() {
      if (!this.state.promotionReady && this.state.rankProgress < this.state.rankGoal) {
        return { ok: false, reason: 'not_ready' };
      }
      const bonusSilver = 90 + this.state.rankLevel * 30;
      const bonusJade = 6 + Math.min(12, this.state.rankLevel);
      this.state.silver += bonusSilver;
      this.state.jade += bonusJade;
      this.state.rankLevel += 1;
      const nextRank = Config.getRankInfo(this.state.rankLevel);
      this.state.rankProgress = 0;
      this.state.rankGoal = nextRank.goal;
      this.state.promotionReady = false;

      const genChains = ['gen_makeup', 'gen_food', 'gen_herb', 'gen_art'];
      const giftChain = genChains[(this.state.rankLevel - 2) % genChains.length];
      const giftItem = createItem(giftChain, 1, 'none');
      const empty = this.findNearestEmptyCell(1, 3);
      let deliveredTo = 'board';
      if (empty) {
        this.state.board[empty.r][empty.c] = giftItem;
      } else if (this.state.vault.length < this.state.vaultCapacity) {
        this.state.vault.push(giftItem);
        deliveredTo = 'vault';
      } else {
        this.state.jade += 10;
        deliveredTo = 'jade';
      }

      this.save();
      this.emit({
        type: 'promotion',
        rankLevel: this.state.rankLevel,
        rankTitle: nextRank.title,
        bonusSilver,
        bonusJade,
        giftItem: deliveredTo !== 'jade' ? giftItem : null,
        deliveredTo,
      });
      return { ok: true, rankTitle: nextRank.title, bonusSilver, bonusJade };
    }

    buyShopOffer(offerId) {
      const offer = Config.SHOP_OFFERS.find((o) => o.id === offerId);
      if (!offer) return { ok: false, reason: 'not_found' };
      if (offer.currency === 'silver' && this.state.silver < offer.price) {
        return { ok: false, reason: 'insufficient_silver' };
      }
      if (offer.currency === 'jade' && this.state.jade < offer.price) {
        return { ok: false, reason: 'insufficient_jade' };
      }
      const target = this.findNearestEmptyCell(4, 3);
      if (!target && this.state.vault.length >= this.state.vaultCapacity) {
        return { ok: false, reason: 'no_space' };
      }

      if (offer.currency === 'silver') this.state.silver -= offer.price;
      else this.state.jade -= offer.price;

      const item = createItem(offer.chain, offer.level, 'none');
      this._markDiscovered(item.chain, item.level);
      let where = 'board';
      if (target) this.state.board[target.r][target.c] = item;
      else {
        this.state.vault.push(item);
        where = 'vault';
      }

      this.save();
      this.emit({ type: 'shop_buy', offer, item, where, target });
      return { ok: true, item, where, target };
    }

    buyPalaceUpgrade(upgradeId) {
      if (this.state.upgrades.includes(upgradeId)) return { ok: false, reason: 'already_owned' };
      const up = Config.PALACE_UPGRADES.find((u) => u.id === upgradeId);
      if (!up) return { ok: false, reason: 'not_found' };
      if (this.state.silver < up.cost) return { ok: false, reason: 'insufficient_silver' };

      if (up.reward && up.reward.item) {
        const empty = this.findNearestEmptyCell(1, 3);
        if (!empty && this.state.vault.length >= this.state.vaultCapacity) {
          return { ok: false, reason: 'no_space' };
        }
      }

      this.state.silver -= up.cost;
      this.state.upgrades.push(upgradeId);

      if (up.reward) {
        if (up.reward.jade) this.state.jade += up.reward.jade;
        if (up.reward.item) {
          const item = createItem(up.reward.item.chain, up.reward.item.level, 'none');
          this._markDiscovered(item.chain, item.level);
          const empty = this.findNearestEmptyCell(1, 3);
          if (empty) this.state.board[empty.r][empty.c] = item;
          else this.state.vault.push(item);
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

      // 优先提示能解开半掀锦帘的配对！
      for (const k of Object.keys(openByKey)) {
        if (veilByKey[k] && veilByKey[k].length > 0) {
          return [openByKey[k][0], veilByKey[k][0]];
        }
      }
      for (const k of Object.keys(openByKey)) {
        if (openByKey[k].length >= 2) {
          return [openByKey[k][0], openByKey[k][1]];
        }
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
        const rewardSilver = Math.max(36, Math.round(score * (0.9 + Math.random() * 0.25)));
        const rewardJade = Math.max(1, Math.min(9, Math.floor(score / 65) + 1));

        this.state.orders.push({
          id: makeUid(),
          characterId: ch.id,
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
