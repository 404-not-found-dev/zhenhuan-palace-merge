/**
 * 甄嬛传：紫禁雅合 — 古典宫廷民乐合奏 & 人物配音引擎
 *
 * 1. 古风配乐 BGM（Web Audio API 多乐器实时合奏，带宫殿混响回声，100% 离线）：
 *    - 《碎玉梅影》：洞箫 + 古筝 + 玉磬，清幽婉约（D羽调）
 *    - 《凤仪宫宴》：古筝琶音 + 编钟 + 竹笛，雍容华贵（C宫调）
 *    - 《长相思曲》：丝竹弦音 + 碧玉长笛 + 缓拍古筝，深情绵长（A羽调）
 * 2. 人物古典配音（Web Speech API 中文语音 + 角色声线定制 + 经典台词库）
 * 3. 拟真宫廷器物音效（玉珠落盘、古筝滑音、丝绸揭帘、碎银叮当、堂鼓编钟）
 * 4. 预留外置 MP3 音频挂载口（若后续放自定义 mp3 至 assets/audio/ 可无缝替换）
 */
(function (root) {
  'use strict';

  // 音高频率映射表 (Hz)
  const N = {
    _: 0,
    G3: 196.00, A3: 220.00, B3: 246.94,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, B5: 987.77,
    C6: 1046.50, D6: 1174.66, E6: 1318.51, G6: 1567.98,
  };

  // 五声音阶（供合成递进音效使用）
  const PENTATONIC = [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6];

  // 三首原创清宫古风曲目（乐句编排：旋律 flute/erhu + 古筝伴奏 zheng + 玉磬/低音 bass）
  const BGM_TRACKS = [
    {
      id: 'suiyu',
      name: '《碎玉梅影》',
      subtitle: '洞箫古筝 · 倚梅园清幽雅调',
      bpm: 68,
      leadType: 'xiao',
      // 32 拍一循环（每步为半拍 = 8分音符，优雅留白，百听不腻）
      melody: [
        'A4','_','C5','D5',  'E5','_','D5','C5',  'A4','_','G4','_',  'A4','_','_','_',
        'D5','_','E5','G5',  'A5','_','G5','E5',  'D5','_','C5','D5', 'E5','_','_','_',
        'G5','_','A5','G5',  'E5','_','D5','C5',  'D5','_','E5','D5', 'C5','_','A4','_',
        'G4','_','A4','C5',  'D5','_','C5','A4',  'G4','_','E4','_',  'A4','_','_','_',
      ],
      zheng: [
        'A3','E4','A4','_',  'C4','G4','C5','_',  'G3','D4','G4','_',  'A3','E4','A4','E4',
        'D4','A4','D5','_',  'A3','E4','A4','_',  'G3','D4','G4','_',  'E4','B4','E5','_',
        'C4','G4','C5','_',  'A3','E4','A4','_',  'D4','A4','D5','_',  'A3','E4','A4','_',
        'G3','D4','G4','_',  'D4','A4','D5','_',  'E4','B4','E5','_',  'A3','E4','A4','_',
      ],
      chime: [
        'A5','_','_','_',    '_','_','_','_',     'G5','_','_','_',    '_','_','_','_',
        'D6','_','_','_',    '_','_','_','_',     '_','_','_','_',     'E5','_','_','_',
        'C6','_','_','_',    '_','_','_','_',     'D6','_','_','_',    '_','_','_','_',
        'G5','_','_','_',    '_','_','_','_',     '_','_','_','_',     'A5','_','_','_',
      ],
    },
    {
      id: 'fengyi',
      name: '《凤仪宫宴》',
      subtitle: '古筝编钟 · 紫禁盛世华彩',
      bpm: 80,
      leadType: 'dizi',
      melody: [
        'G4','_','A4','C5',  'D5','_','E5','_',   'G5','_','E5','D5',  'C5','_','_','_',
        'A4','_','C5','D5',  'E5','_','G5','_',   'A5','_','G5','E5',  'D5','_','_','_',
        'E5','_','G5','A5',  'C6','_','A5','G5',  'E5','_','D5','C5',  'D5','_','_','_',
        'C5','_','D5','E5',  'G5','_','E5','D5',  'C5','_','A4','G4',  'C5','_','_','_',
      ],
      zheng: [
        'C4','G4','C5','E5', 'G3','D4','G4','B4', 'C4','G4','C5','_',  'C4','E4','G4','C5',
        'A3','E4','A4','C5', 'E4','G4','B4','_',  'A3','E4','A4','_',  'G3','D4','G4','D5',
        'C4','G4','C5','_',  'A3','E4','A4','_',  'C4','G4','C5','_',  'G3','D4','G4','_',
        'C4','G4','C5','_',  'G3','D4','G4','_',  'A3','E4','A4','_',  'C4','G4','C5','_',
      ],
      chime: [
        'C6','_','_','_',    '_','_','_','_',     'G5','_','_','_',    '_','_','_','_',
        'A5','_','_','_',    '_','_','_','_',     '_','_','_','_',     'D6','_','_','_',
        'C6','_','_','_',    '_','_','_','_',     'E6','_','_','_',    '_','_','_','_',
        'G5','_','_','_',    '_','_','_','_',     '_','_','_','_',     'C6','_','_','_',
      ],
    },
    {
      id: 'xiangsi',
      name: '《长相思曲》',
      subtitle: '丝竹玉笛 · 清凉台月下绵情',
      bpm: 62,
      leadType: 'erhu',
      melody: [
        'E5','_','D5','E5',  'G5','_','E5','_',   'D5','_','C5','A4',  'C5','_','_','_',
        'D5','_','E5','D5',  'C5','_','A4','G4',  'A4','_','C5','D5',  'E5','_','_','_',
        'A5','_','G5','E5',  'D5','_','E5','G5',  'E5','_','D5','C5',  'A4','_','_','_',
        'C5','_','D5','C5',  'A4','_','G4','E4',  'G4','_','A4','_',   'A4','_','_','_',
      ],
      zheng: [
        'A3','E4','A4','_',  'C4','G4','C5','_',  'G3','D4','G4','_',  'A3','E4','A4','_',
        'D4','A4','D5','_',  'A3','E4','A4','_',  'G3','D4','G4','_',  'E4','B4','E5','_',
        'A3','E4','A4','_',  'D4','A4','D5','_',  'C4','G4','C5','_',  'A3','E4','A4','_',
        'F4','C5','_','_',   'G3','D4','G4','_',  'E4','B4','_','_',   'A3','E4','A4','_',
      ],
      chime: [
        'E6','_','_','_',    '_','_','_','_',     '_','_','_','_',     'A5','_','_','_',
        'D6','_','_','_',    '_','_','_','_',     'G5','_','_','_',    '_','_','_','_',
        'A5','_','_','_',    '_','_','_','_',     'E5','_','_','_',    '_','_','_','_',
        '_','_','_','_',     'G5','_','_','_',    '_','_','_','_',     'A5','_','_','_',
      ],
    },
  ];

  // 《甄嬛传》各角色声线参数与典雅古风配音台词库
  const VOICE_PROFILES = {
    zhenhuan: {
      pitch: 1.12,
      rate: 0.90,
      preferMale: false,
      deliverLines: [
        '甚好，这物件倒合了本宫的心意。',
        '有劳费心了，且收下内务府的赏银吧。',
        '逆风如解意，容易莫摧残，多谢相助。',
      ],
    },
    huafei: {
      pitch: 1.18,
      rate: 0.98,
      preferMale: false,
      deliverLines: [
        '哼，这般成色，倒还入得了本宫的眼。',
        '赏你的！日后伺候妥当了，少不了你的好处。',
        '翊坤宫要的东西，自然要顶顶精致的才行。',
      ],
    },
    meizhuang: {
      pitch: 0.98,
      rate: 0.86,
      preferMale: false,
      deliverLines: [
        '清雅温润，正是我素日里最喜欢的。',
        '妹妹这份心意，我定会好好珍藏。',
        '宁可枝头抱香死，何曾吹落北风中。',
      ],
    },
    lingrong: {
      pitch: 1.24,
      rate: 0.84,
      preferMale: false,
      deliverLines: [
        '姐姐待我这样好，陵容铭记于心。',
        '如此雅致之物，真是辛苦了。',
        '若能常伴左右，陵容便心满意足了。',
      ],
    },
    jinxi: {
      pitch: 0.94,
      rate: 0.90,
      preferMale: false,
      deliverLines: [
        '小主放心，奴婢已将物件妥善收好了。',
        '此事办得甚是周全，真是妥帖。',
        '后宫之中步步为营，有备方能无患。',
      ],
    },
    wenshichu: {
      pitch: 0.82,
      rate: 0.88,
      preferMale: true,
      deliverLines: [
        '只要你平安无事，实初便心安了。',
        '这味药材来得正是时候，多谢。',
        '微臣定当竭尽全力，护小主周全。',
      ],
    },
    guojunwang: {
      pitch: 0.85,
      rate: 0.86,
      preferMale: true,
      deliverLines: [
        '清风明月，长相守兮不相忘。',
        '如此风雅之物，正宜月下共赏。',
        '知音难觅，能得此佳物，甚幸。',
      ],
    },
    edict: {
      pitch: 0.78,
      rate: 0.84,
      preferMale: true,
    },
  };

  class PalaceSoundManager {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.bgmGain = null;
      this.sfxGain = null;
      this.reverbInput = null;

      this.sfxEnabled = true;
      this.bgmEnabled = true;
      this.voiceEnabled = true;
      this.currentTrackId = 'suiyu';

      this._bgmTimer = null;
      this._bgmStep = 0;
      this._bgmPlaying = false;
      this._cachedVoices = [];

      // 预加载浏览器中文语音列表
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const loadVoices = () => {
          try {
            this._cachedVoices = window.speechSynthesis.getVoices() || [];
          } catch (e) {
            this._cachedVoices = [];
          }
        };
        loadVoices();
        if (window.speechSynthesis.onvoiceschanged !== undefined) {
          window.speechSynthesis.onvoiceschanged = loadVoices;
        }
      }
    }

    configure(prefs) {
      if (!prefs) return;
      if (typeof prefs.sfxEnabled === 'boolean') this.sfxEnabled = prefs.sfxEnabled;
      if (typeof prefs.bgmEnabled === 'boolean') this.bgmEnabled = prefs.bgmEnabled;
      if (typeof prefs.voiceEnabled === 'boolean') this.voiceEnabled = prefs.voiceEnabled;
      if (prefs.bgmTrack) this.currentTrackId = prefs.bgmTrack;
      this._syncGains();
      if (this.bgmEnabled && this.ctx && !this._bgmPlaying) {
        this.startBgm();
      } else if (!this.bgmEnabled) {
        this.stopBgm();
      }
    }

    setEnabled(val) {
      this.sfxEnabled = !!val;
      this.bgmEnabled = !!val;
      if (!val) this.stopBgm();
      else this.startBgm();
    }

    getTracks() {
      return BGM_TRACKS;
    }

    getCurrentTrack() {
      return BGM_TRACKS.find((t) => t.id === this.currentTrackId) || BGM_TRACKS[0];
    }

    setTrack(trackId) {
      if (!BGM_TRACKS.some((t) => t.id === trackId)) return;
      this.currentTrackId = trackId;
      this._bgmStep = 0;
      if (this.bgmEnabled) {
        this.stopBgm();
        this.startBgm();
      }
    }

    /**
     * 在用户首次触摸/点击页面时解锁 AudioContext 并淡入古风配乐
     */
    unlockOnGesture() {
      const ctx = this._ensureCtx();
      if (ctx && this.bgmEnabled && !this._bgmPlaying) {
        this.startBgm();
      }
    }

    _ensureCtx() {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        if (!this.ctx) {
          this.ctx = new AudioCtx();
          this.masterGain = this.ctx.createGain();
          this.masterGain.gain.value = 0.92;
          this.masterGain.connect(this.ctx.destination);

          this.bgmGain = this.ctx.createGain();
          this.bgmGain.gain.value = this.bgmEnabled ? 0.42 : 0.0001;
          this.bgmGain.connect(this.masterGain);

          this.sfxGain = this.ctx.createGain();
          this.sfxGain.gain.value = this.sfxEnabled ? 0.85 : 0.0001;
          this.sfxGain.connect(this.masterGain);

          // 典雅宫廷殿堂混响网络（双延迟柔和回声，让古筝与洞箫充满空间雅韵）
          const d1 = this.ctx.createDelay(1.0);
          const d2 = this.ctx.createDelay(1.0);
          d1.delayTime.value = 0.24;
          d2.delayTime.value = 0.37;
          const lp = this.ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.value = 2100;
          const fb = this.ctx.createGain();
          fb.gain.value = 0.34;
          const wet = this.ctx.createGain();
          wet.gain.value = 0.38;

          this.reverbInput = this.ctx.createGain();
          this.reverbInput.gain.value = 1.0;
          this.reverbInput.connect(d1);
          d1.connect(lp);
          lp.connect(d2);
          d2.connect(fb);
          fb.connect(d1);
          lp.connect(wet);
          d2.connect(wet);
          wet.connect(this.bgmGain);
        }
        if (this.ctx.state === 'suspended') {
          this.ctx.resume();
        }
        return this.ctx;
      } catch (e) {
        return null;
      }
    }

    _syncGains() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      if (this.bgmGain) {
        this.bgmGain.gain.cancelScheduledValues(now);
        this.bgmGain.gain.setTargetAtTime(this.bgmEnabled ? 0.42 : 0.0001, now, 0.15);
      }
      if (this.sfxGain) {
        this.sfxGain.gain.cancelScheduledValues(now);
        this.sfxGain.gain.setTargetAtTime(this.sfxEnabled ? 0.85 : 0.0001, now, 0.05);
      }
    }

    // ==================== 民乐乐器合成器 ====================

    /** 古筝拨弦（清亮泛音起振 + 低通自然衰减 + 柔和混响） */
    _playGuzheng(freq, duration, volume, delay, toBgm) {
      const ctx = this._ensureCtx();
      if (!ctx || !freq) return;
      const now = ctx.currentTime + (delay || 0);
      const dur = duration || 1.25;

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = 'triangle';
      osc2.type = 'sawtooth';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2.002, now); // 微失谐产生真弦共鸣

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(5200, freq * 7), now);
      filter.frequency.exponentialRampToValueAtTime(Math.max(420, freq * 1.4), now + dur * 0.8);

      const g1 = ctx.createGain();
      const g2 = ctx.createGain();
      g1.gain.value = 0.78;
      g2.gain.value = 0.18;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(volume || 0.14, now + 0.009);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc1.connect(g1);
      osc2.connect(g2);
      g1.connect(filter);
      g2.connect(filter);
      filter.connect(env);

      if (toBgm) {
        env.connect(this.bgmGain);
        if (this.reverbInput) env.connect(this.reverbInput);
      } else {
        env.connect(this.sfxGain);
        if (this.reverbInput) env.connect(this.reverbInput);
      }

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + dur + 0.04);
      osc2.stop(now + dur + 0.04);
    }

    /** 洞箫 / 竹笛 / 柔弦二胡主奏（柔和起音 + 自然吟揉颤音） */
    _playWindLead(freq, duration, volume, style) {
      const ctx = this._ensureCtx();
      if (!ctx || !freq) return;
      const now = ctx.currentTime;
      const dur = duration || 0.9;

      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      if (style === 'erhu') {
        osc.type = 'sawtooth';
        overtone.type = 'triangle';
      } else if (style === 'dizi') {
        osc.type = 'sine';
        overtone.type = 'triangle';
      } else {
        // 洞箫：温润空灵
        osc.type = 'sine';
        overtone.type = 'sine';
      }

      // 细微古风滑音入调
      osc.frequency.setValueAtTime(freq * 0.985, now);
      osc.frequency.exponentialRampToValueAtTime(freq, now + 0.09);
      overtone.frequency.setValueAtTime(freq * 2, now);

      // 自然吟揉颤音 (LFO 5.2Hz)
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = style === 'erhu' ? 5.6 : 4.8;
      lfoGain.gain.setValueAtTime(0.0, now);
      lfoGain.gain.linearRampToValueAtTime(freq * (style === 'erhu' ? 0.011 : 0.007), now + 0.28);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = style === 'erhu' ? 1450 : style === 'dizi' ? 2400 : 1200;

      const gMain = ctx.createGain();
      const gOver = ctx.createGain();
      gMain.gain.value = 0.85;
      gOver.gain.value = style === 'dizi' ? 0.22 : 0.14;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(volume || 0.11, now + 0.14);
      env.gain.setValueAtTime((volume || 0.11) * 0.85, now + dur * 0.72);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.16);

      osc.connect(gMain);
      overtone.connect(gOver);
      gMain.connect(filter);
      gOver.connect(filter);
      filter.connect(env);

      env.connect(this.bgmGain);
      if (this.reverbInput) env.connect(this.reverbInput);

      osc.start(now);
      overtone.start(now);
      lfo.start(now);
      osc.stop(now + dur + 0.2);
      overtone.stop(now + dur + 0.2);
      lfo.stop(now + dur + 0.2);
    }

    /** 玉磬 / 编钟清响 */
    _playJadeChime(freq, duration, volume, delay, toBgm) {
      const ctx = this._ensureCtx();
      if (!ctx || !freq) return;
      const now = ctx.currentTime + (delay || 0);
      const dur = duration || 1.6;

      const o1 = ctx.createOscillator();
      const o2 = ctx.createOscillator();
      o1.type = 'sine';
      o2.type = 'sine';
      o1.frequency.setValueAtTime(freq, now);
      o2.frequency.setValueAtTime(freq * 2.756, now); // 玉磬非整数泛音

      const g2 = ctx.createGain();
      g2.gain.value = 0.16;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(volume || 0.08, now + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      o1.connect(env);
      o2.connect(g2);
      g2.connect(env);

      const dest = toBgm ? this.bgmGain : this.sfxGain;
      env.connect(dest);
      if (this.reverbInput) env.connect(this.reverbInput);

      o1.start(now);
      o2.start(now);
      o1.stop(now + dur + 0.04);
      o2.stop(now + dur + 0.04);
    }

    /** 丝绸揭帘轻拂声（带通柔和粉红风声） */
    _playSilkSwish() {
      const ctx = this._ensureCtx();
      if (!ctx || !this.sfxEnabled) return;
      const dur = 0.28;
      const bufSize = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / bufSize);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(900, ctx.currentTime);
      bp.frequency.exponentialRampToValueAtTime(2400, ctx.currentTime + dur);
      bp.Q.value = 1.8;

      const gain = ctx.createGain();
      gain.gain.value = 0.16;

      src.connect(bp);
      bp.connect(gain);
      gain.connect(this.sfxGain);
      src.start();
    }

    // ==================== BGM 循环演奏引擎 ====================
    startBgm() {
      if (!this.bgmEnabled) return;
      const ctx = this._ensureCtx();
      if (!ctx) return;
      if (this._bgmPlaying) return;

      const track = this.getCurrentTrack();
      const stepMs = Math.round((60 / track.bpm / 2) * 1000); // 八分音符步长
      this._bgmPlaying = true;
      this._syncGains();

      const tick = () => {
        if (!this._bgmPlaying || !this.bgmEnabled) return;
        const tr = this.getCurrentTrack();
        const i = this._bgmStep % tr.melody.length;

        const mNote = tr.melody[i];
        const zNote = tr.zheng[i];
        const cNote = tr.chime[i];

        // 计算主旋律持续步数（遇 '_' 延音）
        if (mNote && mNote !== '_' && N[mNote]) {
          let hold = 1;
          while (hold < 4 && tr.melody[(i + hold) % tr.melody.length] === '_') hold++;
          const durSec = (hold * stepMs) / 1000;
          this._playWindLead(N[mNote], durSec * 0.96, 0.115, tr.leadType);
        }

        if (zNote && zNote !== '_' && N[zNote]) {
          this._playGuzheng(N[zNote], 1.45, 0.105, 0, true);
        }

        if (cNote && cNote !== '_' && N[cNote]) {
          this._playJadeChime(N[cNote], 2.2, 0.055, 0, true);
        }

        this._bgmStep = (this._bgmStep + 1) % tr.melody.length;
      };

      tick();
      this._bgmTimer = setInterval(tick, stepMs);
    }

    stopBgm() {
      this._bgmPlaying = false;
      if (this._bgmTimer) {
        clearInterval(this._bgmTimer);
        this._bgmTimer = null;
      }
    }

    // ==================== 宫廷器物拟真音效 ====================
    playPop() {
      if (!this.sfxEnabled) return;
      this._playGuzheng(N.E5, 0.28, 0.13, 0, false);
    }

    playMerge(level) {
      if (!this.sfxEnabled) return;
      const idx = Math.min(PENTATONIC.length - 2, Math.max(0, (level || 2) - 2));
      this._playGuzheng(PENTATONIC[idx], 0.42, 0.15, 0, false);
      this._playGuzheng(PENTATONIC[idx + 1], 0.55, 0.14, 0.07, false);
      if (level >= 4) {
        this._playJadeChime(PENTATONIC[Math.min(PENTATONIC.length - 1, idx + 2)], 0.95, 0.09, 0.12, false);
      }
    }

    playCurtainOpen() {
      if (!this.sfxEnabled) return;
      this._playSilkSwish();
      this._playJadeChime(N.D5, 0.65, 0.09, 0.04, false);
      this._playJadeChime(N.G5, 0.8, 0.1, 0.11, false);
      this._playJadeChime(N.C6, 1.1, 0.11, 0.19, false);
    }

    playCoin() {
      if (!this.sfxEnabled) return;
      this._playJadeChime(N.A5, 0.42, 0.11, 0, false);
      this._playJadeChime(N.E6, 0.62, 0.11, 0.07, false);
    }

    playOrderComplete() {
      if (!this.sfxEnabled) return;
      // 华丽古筝上行五声轮指 + 玉磬尾韵
      [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6].forEach((f, idx) => {
        this._playGuzheng(f, 0.65, 0.13, idx * 0.06, false);
      });
      this._playJadeChime(N.C6, 1.4, 0.11, 0.34, false);
    }

    playPromotionGong() {
      if (!this.sfxEnabled) return;
      // 圣旨宣读前的庄严编钟合鸣
      this._playJadeChime(N.C4, 2.2, 0.18, 0, false);
      this._playJadeChime(N.G4, 2.0, 0.14, 0.08, false);
      this._playJadeChime(N.C5, 1.8, 0.13, 0.18, false);
      [N.E5, N.G5, N.C6].forEach((f, i) => {
        this._playGuzheng(f, 0.9, 0.14, 0.25 + i * 0.08, false);
      });
    }

    playClick() {
      if (!this.sfxEnabled) return;
      this._playGuzheng(N.C5, 0.16, 0.08, 0, false);
    }

    playError() {
      if (!this.sfxEnabled) return;
      this._playGuzheng(N.G3, 0.3, 0.11, 0, false);
    }

    // ==================== 甄嬛传人物古典配音引擎 ====================
    pickDeliverLine(charId) {
      const prof = VOICE_PROFILES[charId] || VOICE_PROFILES.zhenhuan;
      const list = prof.deliverLines || VOICE_PROFILES.zhenhuan.deliverLines;
      return list[Math.floor(Math.random() * list.length)];
    }

    speak(text, charId) {
      if (!this.voiceEnabled || !text) return false;
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
      try {
        const synth = window.speechSynthesis;
        synth.cancel();

        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'zh-CN';

        const prof = VOICE_PROFILES[charId] || VOICE_PROFILES.zhenhuan;
        utter.pitch = prof.pitch || 1.05;
        utter.rate = prof.rate || 0.9;
        utter.volume = 0.95;

        // 优先挑选自然的中文语音（区分男女声线）
        const voices = this._cachedVoices.length ? this._cachedVoices : synth.getVoices();
        const zhVoices = voices.filter((v) => /zh|cmn|chinese/i.test(v.lang));
        if (zhVoices.length > 0) {
          let chosen = null;
          if (prof.preferMale) {
            chosen = zhVoices.find((v) => /yun|kangkang|male|yunjian|yunxi|danny|zhiwei/i.test(v.name));
          } else {
            chosen = zhVoices.find((v) => /xiaoxiao|xiaoyi|yaoyao|huihui|ting-ting|tingting|meijia|female/i.test(v.name));
          }
          utter.voice = chosen || zhVoices[0];
        }

        // 说话期间微幅压低配乐，说完缓缓恢复（电影级 ducking！）
        utter.onstart = () => {
          if (this.ctx && this.bgmGain && this.bgmEnabled) {
            this.bgmGain.gain.setTargetAtTime(0.18, this.ctx.currentTime, 0.12);
          }
        };
        const restoreBgm = () => {
          if (this.ctx && this.bgmGain && this.bgmEnabled) {
            this.bgmGain.gain.setTargetAtTime(0.42, this.ctx.currentTime, 0.25);
          }
        };
        utter.onend = restoreBgm;
        utter.onerror = restoreBgm;

        synth.speak(utter);
        return true;
      } catch (e) {
        return false;
      }
    }
  }

  const Audio = { PalaceSoundManager, BGM_TRACKS, VOICE_PROFILES };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Audio;
  } else {
    root.PalaceMerge = root.PalaceMerge || {};
    root.PalaceMerge.Audio = Audio;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
