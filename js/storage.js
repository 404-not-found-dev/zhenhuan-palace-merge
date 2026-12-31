/**
 * 甄嬛传：宫廷合成 — 跨平台存储适配层
 * 自动适配浏览器 localStorage / 微信小程序 wx.setStorageSync / uni-app
 */
(function (root) {
  'use strict';

  const DEFAULT_KEY = 'zhenhuan_palace_merge_save_v1';

  function createDefaultAdapter(storageKey) {
    const key = storageKey || DEFAULT_KEY;
    let memoryFallback = null;

    return {
      load() {
        try {
          if (typeof wx !== 'undefined' && typeof wx.getStorageSync === 'function') {
            const raw = wx.getStorageSync(key);
            return raw ? (typeof raw === 'string' ? JSON.parse(raw) : raw) : null;
          }
          if (typeof localStorage !== 'undefined') {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : null;
          }
        } catch (e) {
          console.warn('[Storage] load failed, fallback to memory:', e);
        }
        return memoryFallback;
      },
      save(data) {
        try {
          const serialized = JSON.stringify(data);
          if (typeof wx !== 'undefined' && typeof wx.setStorageSync === 'function') {
            wx.setStorageSync(key, serialized);
            return true;
          }
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem(key, serialized);
            return true;
          }
        } catch (e) {
          console.warn('[Storage] save failed, fallback to memory:', e);
        }
        memoryFallback = JSON.parse(JSON.stringify(data));
        return false;
      },
      clear() {
        try {
          if (typeof wx !== 'undefined' && typeof wx.removeStorageSync === 'function') {
            wx.removeStorageSync(key);
          } else if (typeof localStorage !== 'undefined') {
            localStorage.removeItem(key);
          }
        } catch (e) {
          // ignore
        }
        memoryFallback = null;
      },
    };
  }

  const Storage = { DEFAULT_KEY, createDefaultAdapter };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Storage;
  } else {
    root.PalaceMerge = root.PalaceMerge || {};
    root.PalaceMerge.Storage = Storage;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
