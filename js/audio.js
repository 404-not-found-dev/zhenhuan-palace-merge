/**
 * 甄嬛传：宫廷合成 — 古风五声音阶合成音效 (宫商角徵羽)
 * Web Audio API 实时合成清脆古筝/玉磬音色，零外部音频文件！
 */
(function (root) {
  'use strict';

  // 五声音阶频率表 (C5, D5, E5, G5, A5, C6, D6, E6)
  const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

  class PalaceSoundManager {
    constructor() {
      this.ctx = null;
      this.enabled = true;
    }

    setEnabled(val) {
      this.enabled = !!val;
    }

    _ensureCtx() {
      if (!this.enabled) return null;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        if (!this.ctx) this.ctx = new AudioCtx();
        if (this.ctx.state === 'suspended') this.ctx.resume();
        return this.ctx;
      } catch (e) {
        return null;
      }
    }

    // 古筝拨弦质感
    _pluck(freq, duration, volume, delay) {
      const ctx = this._ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime + (delay || 0);
      const osc = ctx.createOscillator();
      const harm = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      harm.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      harm.frequency.setValueAtTime(freq * 2, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume || 0.13, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + (duration || 0.28));

      const harmGain = ctx.createGain();
      harmGain.gain.setValueAtTime(0.35, now);

      osc.connect(gain);
      harm.connect(harmGain);
      harmGain.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      harm.start(now);
      osc.stop(now + (duration || 0.28) + 0.03);
      harm.stop(now + (duration || 0.28) + 0.03);
    }

    playPop() {
      this._pluck(659.25, 0.14, 0.1, 0);
    }

    playMerge(level) {
      const idx = Math.min(PENTATONIC.length - 2, Math.max(0, (level || 2) - 2));
      this._pluck(PENTATONIC[idx], 0.22, 0.12, 0);
      this._pluck(PENTATONIC[idx + 1], 0.3, 0.11, 0.065);
    }

    playCurtainOpen() {
      this._pluck(587.33, 0.2, 0.1, 0);
      this._pluck(783.99, 0.24, 0.11, 0.06);
      this._pluck(1046.5, 0.32, 0.12, 0.12);
    }

    playCoin() {
      this._pluck(880.0, 0.16, 0.1, 0);
      this._pluck(1318.51, 0.24, 0.1, 0.06);
    }

    playOrderComplete() {
      // 典雅古筝上行五声琶音
      [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => {
        this._pluck(f, 0.34, 0.11, i * 0.065);
      });
    }

    playClick() {
      this._pluck(523.25, 0.08, 0.06, 0);
    }

    playError() {
      this._pluck(261.63, 0.18, 0.08, 0);
    }
  }

  const Audio = { PalaceSoundManager };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Audio;
  } else {
    root.PalaceMerge = root.PalaceMerge || {};
    root.PalaceMerge.Audio = Audio;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
