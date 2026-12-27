/* Exile's Ledger — macOS Edition (v1.0 / PoE 2 v13 Full Pack)
 * Combines: PoE 2 v12 Sculpted UI + Dual Glass Orbs + 852Hz Lo-Fi
 *         + 6 New Kill VFX (ElevenLabs Thunder/Blood) + NeverSink Loot Drop System
 */
(() => {
  'use strict';

  const SAVE_KEY = 'exiles_ledger_mac_v13';
  const SCALE_STEPS = [1.0, 1.15, 1.3];
  const MAC_BRIDGE = (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.macHost) || null;
  function macSend(cmd, extra = {}) {
    if (!MAC_BRIDGE) return;
    try { MAC_BRIDGE.postMessage(Object.assign({ cmd }, extra)); } catch (_) {}
  }

  /* ===== 1. Catalogs (exact parity with ExilesLedgerApp.cs) ===== */
  const RARITIES = {
    normal: { key: 'normal', label: '普通', flag: '普通', gem: 'assets/gem_normal.png', xp: 15, minLoot: 1, maxLoot: 2, burstMs: 140 },
    magic:  { key: 'magic',  label: '魔法', flag: '魔法', gem: 'assets/gem_magic.png',  xp: 25, minLoot: 2, maxLoot: 3, burstMs: 300 },
    rare:   { key: 'rare',   label: '稀有', flag: '稀有', gem: 'assets/gem_rare.png',   xp: 45, minLoot: 3, maxLoot: 5, burstMs: 380 },
    unique: { key: 'unique', label: '傳奇 Boss', flag: 'BOSS', gem: 'assets/gem_unique.png', xp: 85, minLoot: 6, maxLoot: 9, burstMs: 700 }
  };

  const LEVELS = [
    { level: 1, xp: 0, title: '流亡新手' },
    { level: 2, xp: 100, title: '瓦爾獵手' },
    { level: 3, xp: 250, title: '異界行者' },
    { level: 4, xp: 480, title: '輿圖征服者' },
    { level: 5, xp: 820, title: '巔峰斬首者' },
    { level: 6, xp: 1300, title: '魔鏡傳奇' }
  ];

  const CHALLENGES = [
    { id: 'first_slay', icon: '⚔', title: '踏足瓦爾克拉斯', desc: '斬殺第 1 個契約目標', xp: 30, check: s => s.stats.totalCompleted >= 1 },
    { id: 'rampage_3',  icon: '✦', title: '三連暴走',       desc: '達成 3 連殺 Rampage', xp: 55, check: s => s.stats.bestCombo >= 3 },
    { id: 'pinnacle',   icon: '♛', title: '巔峰首領殺手',   desc: '擊敗 1 個傳奇 Boss',  xp: 75, check: s => s.stats.bossCompleted >= 1 },
    { id: 'map_clear',  icon: '★', title: '地圖全清',       desc: '清空整張任務卷軸',    xp: 90, check: s => s.stats.allClears >= 1 },
    { id: 'ten_slain',  icon: '◆', title: '異界十連斬',     desc: '累計斬殺 10 個目標',  xp: 90, check: s => s.stats.totalCompleted >= 10 },
    { id: 'divination', icon: '✴', title: '命運占卜師',     desc: '完成占卜欽點目標',    xp: 50, check: s => s.stats.spinCompleted >= 1 },
    { id: 'mana_spring',icon: '💧',title: '魔力泉源',       desc: '今日飲水達標 (Mana)', xp: 50, check: s => s.waterCupsToday >= (s.waterGoalCups || 8) }
  ];

  const POOL_NORMAL = [
    { name: '混沌石', sound: '2currency', tier: 'normal', holdMs: 1300, bagKey: 'chaos' },
    { name: '點金石', sound: '2currency', tier: 'normal', holdMs: 1300, bagKey: 'chaos' },
    { name: '改造石', sound: '2currency', tier: 'normal', holdMs: 1300, bagKey: 'chaos' }
  ];
  const POOL_RARE = [
    { name: '崇高石', sound: '3uniques', tier: 'rare', holdMs: 1550, bagKey: 'exalted' },
    { name: '機會石', sound: '3uniques', tier: 'rare', holdMs: 1550, bagKey: 'exalted' },
    { name: '富豪石', sound: '1maybevaluable', tier: 'valuable', holdMs: 1600, bagKey: 'exalted' }
  ];
  const ITEM_DIVINE = { name: '神聖石', en: 'Divine Orb', sound: '6veryvaluable', tier: 'divine', holdMs: 2200, isS: true, bagKey: 'divine' };
  const ITEM_MIRROR = { name: '卡蘭德的魔鏡', en: 'Mirror of Kalandra', sound: '6veryvaluable', tier: 'mirror', holdMs: 2400, isS: true, bagKey: 'mirror' };

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function createDemoState() {
    const now = Date.now();
    return {
      activeListId: 'today',
      vfxMode: 'auto',
      soundOn: true,
      sfxVolume: 25,
      bgmStyle: 'off',
      bgmVolume: 25,
      completedExpanded: false,
      topmost: true,
      opacity: 100,
      uiScaleIdx: 0,
      mini: false,
      reducedMotion: false,
      lowPerf: false,
      waterCupsToday: 1,
      waterGoalCups: 8,
      waterDrainMins: 60,
      waterDate: todayStr(),
      lastDrinkAt: now - 15 * 60 * 1000,
      stats: {
        xp: 40, totalCompleted: 2, bossCompleted: 0, bestCombo: 1,
        allClears: 0, spinCompleted: 0, waterTotalCups: 1,
        currency: { chaos: 2, exalted: 0, divine: 0, mirror: 0 }
      },
      unlockedAchievements: ['first_slay'],
      lists: [
        {
          id: 'today', name: '今日契約',
          items: [
            { id: 't1', text: '去銀行搞手續 (uncle bank)', rarity: 'rare', completed: false, createdAt: now - 50000 },
            { id: 't2', text: '準備 Vietnam trip (sim card)', rarity: 'magic', completed: false, createdAt: now - 40000 },
            { id: 't3', text: '討伐今日份重頭 Work', rarity: 'unique', completed: false, createdAt: now - 30000 },
            { id: 't4', text: '收好 mimi receipt', rarity: 'normal', completed: false, createdAt: now - 20000 },
            { id: 't5', text: 'take Taobao 拆戰利品', rarity: 'magic', completed: true, createdAt: now - 90000, completedAt: now - 60000 },
            { id: 't6', text: '飲今朝第一口生命藥水', rarity: 'normal', completed: true, createdAt: now - 100000, completedAt: now - 70000 }
          ]
        },
        {
          id: 'expedition', name: '旅行遠征',
          items: [
            { id: 'tr1', text: '檢查護照卷軸有效期', rarity: 'magic', completed: false, createdAt: now - 30000 },
            { id: 'tr2', text: '購買遠征旅遊保險', rarity: 'rare', completed: false, createdAt: now - 20000 },
            { id: 'tr3', text: '整理行囊與充電裝備', rarity: 'unique', completed: false, createdAt: now - 10000 }
          ]
        }
      ]
    };
  }

  let state = loadState();
  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const s = JSON.parse(raw);
        if (s && Array.isArray(s.lists) && s.lists.length > 0) {
          s.stats = s.stats || { xp: 0, totalCompleted: 0, bossCompleted: 0, bestCombo: 0, allClears: 0, spinCompleted: 0, waterTotalCups: 0, currency: { chaos: 0, exalted: 0, divine: 0, mirror: 0 } };
          s.stats.currency = s.stats.currency || { chaos: 0, exalted: 0, divine: 0, mirror: 0 };
          s.unlockedAchievements = s.unlockedAchievements || [];
          if (!s.waterGoalCups) s.waterGoalCups = 8;
          if (!s.waterDrainMins) s.waterDrainMins = 60;
          if (s.waterDate !== todayStr()) { s.waterDate = todayStr(); s.waterCupsToday = 0; }
          return s;
        }
      }
    } catch (_) {}
    return createDemoState();
  }
  function saveState() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (_) {}
  }

  /* ===== 2. Audio Engine: WebAudio v2 Bus + ElevenLabs + NeverSink + 852Hz Lo-Fi ===== */
  let ac = null, _master = null, _sfxGain = null, _bgmGain = null, _verb = null;
  let _bgmSrc = null, _bgmPlayingStyle = 'off';
  const _bgmBuffers = {};
  const RAW_AUDIO = {};
  const DECODED = {};
  let decodeStarted = false;

  if (window.EXILE_AUDIO_B64) {
    Object.entries(window.EXILE_AUDIO_B64).forEach(([k, b64]) => {
      const bin = atob(b64), arr = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      RAW_AUDIO[k] = arr.buffer;
    });
  }

  function ensureAudio() {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const comp = ac.createDynamicsCompressor();
      comp.threshold.value = -14; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.24;
      _master = ac.createGain(); _master.gain.value = 0.95;
      _sfxGain = ac.createGain(); _sfxGain.gain.value = state.soundOn ? (state.sfxVolume / 100) : 0;
      _bgmGain = ac.createGain(); _bgmGain.gain.value = state.soundOn ? (state.bgmVolume / 100) : 0;

      const len = Math.floor(ac.sampleRate * 2.2);
      const imp = ac.createBuffer(2, len, ac.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = imp.getChannelData(ch);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
      }
      _verb = ac.createConvolver(); _verb.buffer = imp;
      const wet = ac.createGain(); wet.gain.value = 0.5;
      _verb.connect(wet).connect(_sfxGain);
      _sfxGain.connect(_master);
      _bgmGain.connect(_master);
      _master.connect(comp).connect(ac.destination);
    }
    if (ac.state === 'suspended') ac.resume();
    if (!decodeStarted) {
      decodeStarted = true;
      Object.keys(RAW_AUDIO).forEach(k => {
        ac.decodeAudioData(RAW_AUDIO[k].slice(0)).then(ab => { DECODED[k] = ab; }).catch(() => {});
      });
    }
    return ac;
  }

  function applyAudioGains() {
    if (!_sfxGain || !_bgmGain) return;
    _sfxGain.gain.value = state.soundOn ? (state.sfxVolume / 100) * 1.65 : 0;
    _bgmGain.gain.value = state.soundOn ? (state.bgmVolume / 100) * 0.9 : 0;
  }

  function sendSfx(node, wetAmt) {
    node.connect(_sfxGain);
    if (wetAmt > 0) {
      const g = ac.createGain(); g.gain.value = wetAmt;
      node.connect(g).connect(_verb);
    }
  }
  function vNoise(dur, brown) {
    const c = ensureAudio(), b = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * dur)), c.sampleRate);
    const d = b.getChannelData(0); let last = 0;
    for (let i = 0; i < d.length; i++) {
      const w = Math.random() * 2 - 1;
      if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; } else d[i] = w;
    }
    const s = c.createBufferSource(); s.buffer = b; return s;
  }
  function vEnv(g, t, peak, a, d) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }
  function vTone(type, f0, f1, t, peak, a, d, wet, lpFreq) {
    const c = ensureAudio(), o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(f1, 1), t + a + d);
    vEnv(g, t, peak, a, d);
    if (lpFreq) {
      const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lpFreq;
      o.connect(f).connect(g);
    } else o.connect(g);
    sendSfx(g, wet || 0); o.start(t); o.stop(t + a + d + 0.1);
  }
  function vNoiseHit(t, dur, fType, f0, f1, peak, a, wet, Q, brown) {
    const c = ensureAudio(), n = vNoise(dur, brown), f = c.createBiquadFilter(), g = c.createGain();
    f.type = fType; f.Q.value = Q || 0.8; f.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) f.frequency.exponentialRampToValueAtTime(Math.max(f1, 10), t + dur);
    vEnv(g, t, peak, a, Math.max(dur - a, 0.01));
    n.connect(f).connect(g); sendSfx(g, wet || 0); n.start(t);
  }
  function subDrop(t, f0, f1, peak, dur) {
    vTone('sine', f0, f1, t, peak, 0.008, dur, 0.12);
    vTone('triangle', f0 * 2, f1 * 2, t, peak * 0.28, 0.005, dur * 0.6, 0.1);
  }
  function glassTink(t, base, peak) {
    [1, 3.01, 6.7].forEach((m, i) => vTone('sine', base * m, null, t, peak / (i + 1), 0.002, 0.35 / (i + 1), 0.6));
  }
  function metalClink(t, base, peak) {
    [1, 2.76, 5.4].forEach((m, i) => vTone('sine', base * m, null, t, peak / (i + 1), 0.002, 0.28 / (i + 1), 0.55));
  }

  function playSample(name, peak = 1.0, wet = 0.0, rawBypassVerb = false) {
    if (!state.soundOn || !RAW_AUDIO[name]) return;
    const c = ensureAudio();
    const go = ab => {
      const s = c.createBufferSource(), g = c.createGain();
      s.buffer = ab; g.gain.value = peak;
      s.connect(g);
      if (rawBypassVerb) g.connect(_sfxGain);
      else sendSfx(g, wet);
      s.start(0);
    };
    if (DECODED[name]) go(DECODED[name]);
    else c.decodeAudioData(RAW_AUDIO[name].slice(0)).then(ab => { DECODED[name] = ab; go(ab); }).catch(() => {});
  }

  /* BGM Synthesizer (exact 852Hz Solfeggio Lo-Fi formula from ExilesLedgerApp.cs!) */
  function hashNoise(i) {
    let n = (i * 374761393) ^ 0x5bd1e995;
    n = (n ^ (n >>> 13)) * 1274126177;
    return (((n ^ (n >>> 16)) & 0xFFFF) / 32768.0) - 1.0;
  }
  function buildBgmBuffer(style) {
    const c = ensureAudio(), sr = c.sampleRate, dur = 16.0, len = Math.floor(sr * dur);
    const buf = c.createBuffer(1, len, sr), d = buf.getChannelData(0);
    if (style === 'lofi852') {
      const R = 213.0;
      const chords = [
        [R, R * 1.1892, R * 1.4983, R * 1.7818, R * 2.2449],
        [R * 0.7937, R, R * 1.1892, R * 1.4983, R * 1.7818],
        [R * 1.1892, R * 1.4983, R * 1.7818, R * 2.2449, R * 2.6697],
        [R * 0.8909, R * 1.1225, R * 1.3348, R * 1.7818, R * 2.0]
      ];
      for (let i = 0; i < len; i++) {
        const t = i / sr, bar = Math.min(3, Math.floor(t / 4.0)), bt = t - bar * 4.0;
        const beat = bt - Math.floor(bt), bi = Math.floor(bt);
        const breath = 0.75 + 0.25 * Math.sin(2 * Math.PI * (3 / dur) * t);
        const aura = (Math.sin(2 * Math.PI * 852 * t) + 0.30 * Math.sin(2 * Math.PI * 426 * t)) * 0.015 * breath;
        const ch = chords[bar];
        const env1 = Math.min(1, bt / 0.055) * Math.exp(-bt * 0.52);
        const sT = bt - 2.5, env2 = sT >= 0 ? Math.min(1, sT / 0.04) * Math.exp(-sT * 1.35) * 0.52 : 0;
        let pad = 0;
        for (let k = 0; k < ch.length; k++) {
          const f = ch[k];
          pad += (Math.sin(2 * Math.PI * f * t) + 0.14 * Math.sin(2 * Math.PI * f * 2 * t) * Math.exp(-bt * 1.6)) * 0.12;
        }
        pad *= (env1 + env2);
        const sub = Math.sin(2 * Math.PI * (ch[0] * 0.5) * t) * Math.min(1, bt / 0.06) * Math.exp(-bt * 0.65) * 0.20;
        const bell = ((bar === 0 || bar === 2) && bt >= 2) ? Math.sin(2 * Math.PI * 852 * (bt - 2)) * Math.min(1, (bt - 2) / 0.02) * Math.exp(-(bt - 2) * 2.2) * 0.022 : 0;
        let drums = 0;
        if ((bi === 0 || bi === 3) && beat < 0.20) drums += Math.sin(2 * Math.PI * (102 * Math.exp(-beat * 18) + 42) * beat) * Math.exp(-beat * 15) * 0.32;
        if (bi === 2 && beat < 0.13) drums += (hashNoise(i) + hashNoise(i - 1)) * 0.10 * Math.exp(-beat * 26);
        d[i] = Math.tanh((pad + sub + aura + bell + drums + hashNoise(i) * 0.011) * 0.94);
      }
    } else if (style === 'lofi') {
      const chords = [
        [293.66, 349.23, 440.0, 523.25], [196.0, 293.66, 349.23, 440.0],
        [261.63, 329.63, 392.0, 493.88], [220.0, 277.18, 329.63, 392.0]
      ];
      for (let i = 0; i < len; i++) {
        const t = i / sr, bar = Math.min(3, Math.floor(t / 4)), bt = t - bar * 4, beat = bt - Math.floor(bt), bi = Math.floor(bt);
        const ch = chords[bar], env = Math.min(1, bt / 0.06) * Math.exp(-bt * 0.55);
        let pad = 0; for (let k = 0; k < ch.length; k++) pad += Math.sin(2 * Math.PI * ch[k] * t) * 0.13;
        pad *= env;
        const sub = Math.sin(2 * Math.PI * (ch[0] * 0.5) * t) * Math.exp(-bt * 0.7) * 0.18;
        let drums = 0;
        if ((bi === 0 || bi === 2) && beat < 0.18) drums += Math.sin(2 * Math.PI * (96 * Math.exp(-beat * 18) + 44) * beat) * Math.exp(-beat * 16) * 0.28;
        d[i] = Math.tanh((pad + sub + drums + hashNoise(i) * 0.012) * 0.9);
      }
    } else {
      // Dark PoE 2 atmospheric cathedral drone
      for (let i = 0; i < len; i++) {
        const t = i / sr, lfo = 0.65 + 0.35 * Math.sin(2 * Math.PI * (2 / dur) * t);
        const dr = (Math.sin(2 * Math.PI * 55 * t) * 0.32 + Math.sin(2 * Math.PI * 82.41 * t) * 0.18 + Math.sin(2 * Math.PI * 110.2 * t) * 0.12) * lfo;
        const air = Math.sin(2 * Math.PI * 220.4 * t) * (0.04 + 0.03 * Math.sin(2 * Math.PI * (1 / dur) * t));
        d[i] = Math.tanh((dr + air + hashNoise(i) * 0.008) * 0.85);
      }
    }
    return buf;
  }
  function updateBgm() {
    if (state.bgmStyle === 'off' || !state.soundOn) {
      if (_bgmSrc) { try { _bgmSrc.stop(); } catch (_) {} _bgmSrc = null; }
      _bgmPlayingStyle = 'off';
      return;
    }
    const c = ensureAudio();
    applyAudioGains();
    if (_bgmPlayingStyle === state.bgmStyle && _bgmSrc) return;
    if (_bgmSrc) { try { _bgmSrc.stop(); } catch (_) {} _bgmSrc = null; }
    if (!_bgmBuffers[state.bgmStyle]) _bgmBuffers[state.bgmStyle] = buildBgmBuffer(state.bgmStyle);
    const s = c.createBufferSource();
    s.buffer = _bgmBuffers[state.bgmStyle];
    s.loop = true;
    s.connect(_bgmGain);
    s.start(0);
    _bgmSrc = s;
    _bgmPlayingStyle = state.bgmStyle;
  }

  /* SFX wrappers */
  function sfxClick() { if (!state.soundOn) return; ensureAudio(); vTone('triangle', 260, 120, ac.currentTime, 0.08, 0.003, 0.05, 0.1); }
  function sfxAdd() { if (!state.soundOn) return; ensureAudio(); vTone('sine', 420, 620, ac.currentTime, 0.07, 0.005, 0.09, 0.25); }
  function sfxWater(isMax) {
    if (!state.soundOn) return;
    const c = ensureAudio(), t = c.currentTime;
    vTone('sine', 520, 980, t, 0.14, 0.01, 0.16, 0.45);
    vTone('sine', 780, 1320, t + 0.08, 0.1, 0.01, 0.18, 0.5);
    if (isMax) [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => vTone('sine', f, f, t + 0.12 + i * 0.06, 0.08, 0.01, 0.55, 0.7));
  }
  function sfxIceFreeze() {
    if (!state.soundOn) return; const c = ensureAudio(), t = c.currentTime;
    for (let i = 0; i < 18; i++) vNoiseHit(t + Math.random() * 0.28, 0.03, 'highpass', 5200 + Math.random() * 4000, null, 0.04, 0.002, 0.3);
  }
  function sfxIceBoom(ch) {
    if (!state.soundOn) return; const c = ensureAudio(), t = c.currentTime;
    subDrop(t, 105, 40, 0.4, 0.5);
    vNoiseHit(t, 0.42, 'highpass', 1600, null, 0.3, 0.003, 0.5);
    const base = 1500 * Math.pow(1.26, ch - 1);
    for (let i = 0; i < 14; i++) glassTink(t + Math.random() * 0.38, base * (0.8 + Math.random() * 1.4), 0.05);
  }
  function sfxStormGather() {
    if (!state.soundOn) return; const c = ensureAudio(), t = c.currentTime;
    vTone('sawtooth', 110, 118, t, 0.08, 0.18, 0.26, 0.35, 900);
    vTone('sine', 440, 1320, t + 0.08, 0.035, 0.3, 0.1, 0.5);
  }
  function sfxThunderCrack() { playSample('elevenlabs_thunder_trim', 1.15, 0.15); }
  function sfxNightfowlInhale() {
    if (!state.soundOn) return; const c = ensureAudio(), t = c.currentTime;
    vNoiseHit(t, 0.4, 'bandpass', 2400, 300, 0.15, 0.34, 0.4, 1.5);
    vTone('sine', 196, 49, t, 0.2, 0.32, 0.12, 0.35);
  }
  function sfxNightfowlBoom() {
    if (!state.soundOn) return; const c = ensureAudio(), t = c.currentTime;
    subDrop(t, 130, 36, 0.56, 0.65);
    vNoiseHit(t, 0.38, 'highpass', 2600, null, 0.18, 0.004, 0.45);
    for (let i = 0; i < 8; i++) glassTink(t + Math.random() * 0.22, 2100 + Math.random() * 2200, 0.045);
    for (let i = 0; i < 7; i++) vNoiseHit(t + 0.07 + i * 0.06, 0.1, 'bandpass', 520 + Math.random() * 400, 300, 0.14, 0.03, 0.3, 1.1);
    vTone('sine', 1318, null, t + 0.55, 0.065, 0.01, 1.0, 0.8);
  }
  function sfxSupernovaGrow() {
    if (!state.soundOn) return; const c = ensureAudio(), t = c.currentTime;
    for (let i = 0; i < 10; i++) { const p = i / 9; glassTink(t + p * p * 0.46, 1100 + i * 190, 0.03 + p * 0.025); }
    vTone('sine', 160, 420, t + 0.08, 0.1, 0.4, 0.08, 0.4);
  }
  function sfxSupernovaBoom() {
    if (!state.soundOn) return; const c = ensureAudio(), t = c.currentTime;
    subDrop(t, 118, 28, 0.65, 0.95);
    vNoiseHit(t, 0.48, 'bandpass', 2200, 420, 0.32, 0.004, 0.55, 0.9);
    for (let i = 0; i < 12; i++) glassTink(t + 0.03 + Math.random() * 0.4, 1600 + Math.random() * 2400, 0.045);
  }
  function sfxBloodHeartbeat() {
    if (!state.soundOn) return; const c = ensureAudio(), t = c.currentTime;
    [0, 0.19].forEach((off, i) => vTone('sine', 76, 42, t + off, i % 2 ? 0.3 : 0.48, 0.01, 0.18, 0.15));
    vTone('sine', 58, 58, t, 0.2, 0.25, 0.55, 0.25);
  }
  function sfxBloodSlash() { playSample('elevenlabs_blood_trim', 1.15, 0.18); }
  function sfxSoulChant() {
    if (!state.soundOn) return; const c = ensureAudio(), t = c.currentTime;
    [98, 147, 196].forEach(fr => vTone('sawtooth', fr, null, t, 0.045, 0.35, 0.6, 0.65, 340));
    vNoiseHit(t + 0.25, 0.6, 'bandpass', 280, 2600, 0.12, 0.5, 0.45, 2.2);
  }
  function sfxSoulSlash() {
    if (!state.soundOn) return; const c = ensureAudio(), t = c.currentTime;
    vNoiseHit(t, 0.24, 'bandpass', 5600, 620, 0.35, 0.014, 0.4, 1.3);
    metalClink(t + 0.02, 3200, 0.055);
  }
  function sfxSoulBoom() {
    if (!state.soundOn) return; const c = ensureAudio(), t = c.currentTime;
    subDrop(t, 115, 34, 0.52, 0.8);
    [261.6, 311.1, 392, 523.3].forEach((fr, i) => vTone('triangle', fr, null, t + 0.06 + i * 0.09, 0.048, 0.08, 1.1, 0.85));
  }

  /* ===== 3. Preload & Edge-Feather All 6 1600x1600 WebP Sprite Sheets ===== */
  const SHEET_FILES = {
    ice: 'assets/vfx/herald_of_ice_sprite_sheet.webp',
    thunder: 'assets/vfx/herald_of_thunder_sprite_sheet.webp',
    nightfowl: 'assets/vfx/nightfowl_eclipse_sprite_sheet.webp',
    supernova: 'assets/vfx/singularity_supernova_sprite_sheet.webp',
    blood: 'assets/vfx/crimson_pact_sprite_sheet.webp',
    soul: 'assets/vfx/soul_harvest_sprite_sheet.webp'
  };
  const IMGS = {};
  function featherSheet(img) {
    const c = document.createElement('canvas'); c.width = 1600; c.height = 1600;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    for (let r = 0; r < 4; r++) {
      const y0 = r * 400;
      for (let col = 0; col < 8; col++) {
        const x0 = col * 200;
        const gL = g.createLinearGradient(x0, 0, x0 + 18, 0);
        gL.addColorStop(0, 'rgba(0,0,0,1)'); gL.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gL; g.fillRect(x0, y0, 18, 400);
        const gR = g.createLinearGradient(x0 + 200, 0, x0 + 182, 0);
        gR.addColorStop(0, 'rgba(0,0,0,1)'); gR.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gR; g.fillRect(x0 + 182, y0, 18, 400);
        const gT = g.createLinearGradient(0, y0, 0, y0 + 24);
        gT.addColorStop(0, 'rgba(0,0,0,1)'); gT.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gT; g.fillRect(x0, y0, 200, 24);
        const gB = g.createLinearGradient(0, y0 + 400, 0, y0 + 376);
        gB.addColorStop(0, 'rgba(0,0,0,1)'); gB.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gB; g.fillRect(x0, y0 + 376, 200, 24);
      }
    }
    c._ready = true;
    return c;
  }
  Object.entries(SHEET_FILES).forEach(([k, src]) => {
    const img = new Image();
    img.onload = () => { IMGS[k] = featherSheet(img); };
    img.src = src;
  });

  /* ===== 4. 6-VFX Canvas Engine ===== */
  const widgetShell = document.getElementById('widgetShell');
  const cv = document.getElementById('vfxCanvas');
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, 2);
  function resizeCv() {
    W = widgetShell.offsetWidth || 422;
    H = widgetShell.offsetHeight || 680;
    cv.width = Math.max(1, Math.floor(W * dpr));
    cv.height = Math.max(1, Math.floor(H * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resizeCv);

  const fx = [];
  let shake = 0, hitStop = 0, lastT = performance.now(), iceChain = 0, lastIceAt = 0;
  let bossAlt = 0, rareAlt = 0, slowFrames = 0, autoLowPerf = false;
  const lastTrig = {};

  function isLow() { return state.lowPerf || autoLowPerf; }
  function cell(sheet, row, col, x, y, w, alpha, rot, flip, squashY) {
    const img = IMGS[sheet]; if (!img || !img._ready || alpha <= 0.01) return;
    const h = w * 2;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.translate(x, y); if (rot) ctx.rotate(rot); if (flip) ctx.scale(-1, 1); if (squashY) ctx.scale(1, squashY);
    ctx.drawImage(img, col * 200, row * 400, 200, 400, -w / 2, -h / 2, w, h);
    ctx.restore();
  }

  function resolveVfxKey(rarity) {
    if (state.vfxMode && state.vfxMode !== 'auto') return state.vfxMode;
    if (rarity === 'normal') return 'ice';
    if (rarity === 'magic') return 'ice';
    if (rarity === 'rare') { rareAlt = (rareAlt + 1) % 2; return rareAlt === 0 ? 'nightfowl' : 'thunder'; }
    // Boss rotates Supernova / Crimson Pact / Soul Harvest
    const pick = ['supernova', 'blood', 'soul'][bossAlt % 3];
    bossAlt++;
    return pick;
  }

  function triggerVfx(key, x, y, rowEl = null) {
    const now = performance.now();
    if (now - (lastTrig[key] || 0) < 280) return 260;
    lastTrig[key] = now;
    const red = state.reducedMotion;
    resizeCv();

    if (key === 'ice') {
      iceChain = (now - lastIceAt < 2000) ? Math.min(3, iceChain + 1) : 1;
      lastIceAt = now;
      const mult = [1, 1, 1.32, 1.6][iceChain];
      if (rowEl) { rowEl.classList.add('frost-hit'); setTimeout(() => rowEl.classList.remove('frost-hit'), 480); }
      fx.push({ type: 'iceCore', x, y, age: 0, mult, chain: iceChain, reduced: red });
      sfxIceFreeze();
      setTimeout(() => { if (!red) shake = Math.max(shake, 2.4 * mult); sfxIceBoom(iceChain); }, 300);
      if (!red) {
        const n = Math.round((isLow() ? 8 : 16) * mult);
        for (let i = 0; i < n; i++) {
          const a = Math.random() * Math.PI * 2, sp = (120 + Math.random() * 190) * mult;
          fx.push({ type: 'shard', sheet: 'ice', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 25, rot: Math.random() * 6.28, vrot: (Math.random() - 0.5) * 9, col: i % 8, age: 0, delay: 0.3, dur: 0.65 + Math.random() * 0.3, size: (24 + Math.random() * 20) * mult });
        }
      }
      return 300;
    }
    if (key === 'thunder') {
      fx.push({ type: 'thunderCore', x, y, age: 0, reduced: red });
      sfxStormGather();
      setTimeout(() => { if (!red) shake = Math.max(shake, 5.5); sfxThunderCrack(); }, 420);
      if (!red) {
        [-54, 54].forEach((dy, i) => fx.push({ type: 'arc', x: Math.min(W - 95, x + 115), y: y + dy / 2, age: 0, delay: 0.5 + i * 0.13, dur: 0.48, flip: dy < 0 }));
        const n = isLow() ? 5 : 9;
        for (let i = 0; i < n; i++) {
          const a = Math.random() * Math.PI * 2, sp = 85 + Math.random() * 150;
          fx.push({ type: 'orb', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 20, col: i % 8, age: 0, delay: 0.42, dur: 0.65 + Math.random() * 0.25, size: 36 + Math.random() * 22 });
        }
      }
      return 420;
    }
    if (key === 'nightfowl') {
      fx.push({ type: 'eclipse', x, y, age: 0, reduced: red });
      sfxNightfowlInhale();
      setTimeout(() => { if (!red) shake = Math.max(shake, 3.8); sfxNightfowlBoom(); }, 360);
      if (!red) {
        const rn = isLow() ? 4 : 7, fn = isLow() ? 6 : 12;
        for (let i = 0; i < rn; i++) {
          const a = -Math.PI * 0.92 + i * (Math.PI * 0.84 / Math.max(1, rn - 1)) + (Math.random() - 0.5) * 0.2;
          const sp = 115 + Math.random() * 100;
          fx.push({ type: 'raven', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 35, tx: (Math.cos(a) >= 0 ? -1 : 1) * (25 + Math.random() * 35), age: 0, delay: 0.42 + i * 0.05, dur: 1.0 + Math.random() * 0.25, phase: Math.random() * 6.28, size: 70 + Math.random() * 22 });
        }
        for (let i = 0; i < fn; i++) fx.push({ type: 'feather', x: x + (Math.random() - 0.5) * 50, y: y - 16, vx: (Math.random() - 0.5) * 140, vy: -45 - Math.random() * 55, age: 0, delay: 0.4 + Math.random() * 0.15, dur: 1.05 + Math.random() * 0.3, phase: Math.random() * 6.28, size: 30 + Math.random() * 16 });
      }
      return 360;
    }
    if (key === 'supernova') {
      fx.push({ type: 'supernovaCore', x, y, age: 0, hitStopped: false, reduced: red });
      sfxSupernovaGrow();
      setTimeout(() => { if (!red) shake = Math.max(shake, 5.8); sfxSupernovaBoom(); }, 700);
      if (!red) {
        const n = isLow() ? 12 : 24;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2, sp = 130 + Math.random() * 190;
          fx.push({ type: 'superShard', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 12, rot: Math.random() * 6.28, vrot: (Math.random() - 0.5) * 10, col: i % 8, age: 0, delay: 0.7, dur: 0.9 + Math.random() * 0.25, size: 26 + Math.random() * 20 });
        }
      }
      return 700;
    }
    if (key === 'blood') {
      fx.push({ type: 'bloodCore', x, y, age: 0, reduced: red });
      sfxBloodHeartbeat();
      setTimeout(() => { if (!red) shake = Math.max(shake, 4.5); sfxBloodSlash(); }, 560);
      if (!red) {
        const n = isLow() ? 6 : 10;
        for (let i = 0; i < n; i++) fx.push({ type: 'bloodOrb', cx: x, cy: y, ang: (i / n) * Math.PI * 2, r: 110 + Math.random() * 35, col: i % 8, age: 0, delay: 0.15 + i * 0.035, dur: 0.72, size: 40 + Math.random() * 18 });
      }
      return 560;
    }
    // soul
    fx.push({ type: 'soulCore', x, y, age: 0, hitStopped: false, reduced: red });
    sfxSoulChant();
    if (!red) {
      const n = isLow() ? 4 : 8;
      for (let i = 0; i < n; i++) fx.push({ type: 'wisp', cx: x, cy: y, ang: (i / n) * Math.PI * 2, r: 125 + Math.random() * 30, col: i % 8, age: 0, delay: 0.25 + i * 0.04, dur: 0.6, size: 46 + Math.random() * 16 });
    }
    setTimeout(() => { if (!red) shake = Math.max(shake, 4.8); sfxSoulSlash(); }, 820);
    setTimeout(() => sfxSoulBoom(), 900);
    return 820;
  }

  function tick(now) {
    const rawMs = now - lastT; lastT = now;
    const realDt = Math.min(0.05, rawMs / 1000);
    if (rawMs > 22 && fx.length > 0) { if (++slowFrames >= 30) autoLowPerf = true; } else slowFrames = Math.max(0, slowFrames - 1);
    let dt = realDt;
    if (hitStop > 0) { hitStop = Math.max(0, hitStop - realDt); dt = 0; }

    ctx.clearRect(0, 0, W, H);
    ctx.save();
    if (!state.reducedMotion && shake > 0.15) {
      ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      shake *= Math.pow(0.84, realDt * 60);
    } else shake = 0;

    for (let i = fx.length - 1; i >= 0; i--) {
      const a = fx[i];
      if (a.delay > 0) { a.delay -= dt; continue; }
      a.age += dt; const t = a.age;

      if (a.type === 'iceCore') {
        if (t > 1.2) { fx.splice(i, 1); continue; }
        if (t < 0.3) cell('ice', 0, Math.min(7, Math.floor(t / 0.3 * 8)), a.x, a.y, 140 * a.mult, 1);
        else if (!a.reduced) {
          const bt = (t - 0.3) / 0.7;
          if (bt < 1) {
            cell('ice', 1, Math.min(7, Math.floor(bt * 8)), a.x, a.y, (190 + bt * 140) * a.mult, 1 - bt * 0.72);
            cell('ice', 3, Math.min(7, Math.floor(bt * 8)), a.x, a.y, (160 + bt * 260) * a.mult, Math.sin(bt * Math.PI) * 0.85);
            if (a.chain >= 3) { ctx.fillStyle = `rgba(190,230,255,${Math.max(0, 0.16 - bt * 0.16)})`; ctx.fillRect(0, 0, W, H); }
          }
        }
      } else if (a.type === 'thunderCore') {
        if (t > 1.45) { fx.splice(i, 1); continue; }
        if (t < 0.42) {
          const p = t / 0.42;
          if (!a.reduced) { ctx.fillStyle = `rgba(8,10,22,${p * 0.36})`; ctx.fillRect(0, 0, W, H); }
          cell('thunder', 0, Math.min(3, Math.floor(p * 4)), a.x, a.y - 60, 195, p);
        } else {
          const p = (t - 0.42) / 0.92;
          if (!a.reduced && p < 0.12) { ctx.fillStyle = `rgba(255,252,220,${0.48 * (1 - p / 0.12)})`; ctx.fillRect(0, 0, W, H); }
          cell('thunder', 0, 4 + Math.min(3, Math.floor(p * 4)), a.x, a.y - 50, 215, 1 - p * 0.65);
          if (!a.reduced && p < 1) cell('thunder', 3, Math.min(7, Math.floor(p * 8)), a.x, a.y + 22, 175 + p * 240, Math.sin(p * Math.PI) * 0.88);
        }
      } else if (a.type === 'arc') {
        const p = t / a.dur; if (p >= 1) { fx.splice(i, 1); continue; }
        cell('thunder', 1, Math.min(7, Math.floor(p * 8)), a.x, a.y, 230, Math.sin(p * Math.PI), 0, a.flip);
      } else if (a.type === 'orb') {
        const p = t / a.dur; if (p >= 1) { fx.splice(i, 1); continue; }
        const drag = Math.pow(0.92, dt * 60); a.vx *= drag; a.vy = a.vy * drag + 140 * dt; a.x += a.vx * dt; a.y += a.vy * dt;
        cell('thunder', 2, a.col, a.x, a.y, a.size, p > 0.6 ? 1 - (p - 0.6) / 0.4 : 1);
      } else if (a.type === 'eclipse') {
        if (t > 1.2) { fx.splice(i, 1); continue; }
        if (!a.reduced) {
          const dark = t < 0.36 ? t / 0.36 * 0.38 : Math.max(0, 0.38 - (t - 0.36) * 0.72);
          ctx.fillStyle = `rgba(2,4,12,${dark})`; ctx.fillRect(0, 0, W, H);
        }
        cell('nightfowl', 0, Math.min(7, Math.floor(t / 1.15 * 8)), a.x, a.y, t < 0.36 ? 165 : 220, t > 0.92 ? 1 - (t - 0.92) / 0.28 : 1);
        if (!a.reduced && t >= 0.36 && t < 1.02) {
          const rt = (t - 0.36) / 0.66;
          cell('nightfowl', 3, Math.min(7, Math.floor(rt * 8)), a.x, a.y, 140 + rt * 230, Math.sin(rt * Math.PI) * 0.88);
        }
      } else if (a.type === 'raven') {
        const p = t / a.dur; if (p >= 1) { fx.splice(i, 1); continue; }
        const drag = Math.pow(0.975, dt * 60); a.vx = a.vx * drag + a.tx * dt; a.vy = a.vy * drag - 50 * dt; a.x += a.vx * dt; a.y += a.vy * dt;
        cell('nightfowl', 1, Math.floor((t * 11 + a.phase) % 8), a.x, a.y, a.size * (0.65 + p * 0.4), p < 0.15 ? p / 0.15 : (p > 0.65 ? 1 - (p - 0.65) / 0.35 : 1), 0, a.vx < 0);
      } else if (a.type === 'feather') {
        const p = t / a.dur; if (p >= 1) { fx.splice(i, 1); continue; }
        a.vx *= Math.pow(0.94, dt * 60); a.vy += 88 * dt; a.x += (a.vx + Math.sin(t * 5 + a.phase) * 40) * dt; a.y += a.vy * dt;
        cell('nightfowl', 2, Math.min(7, Math.floor(p * 8)), a.x, a.y, a.size, p > 0.75 ? 1 - (p - 0.75) / 0.25 : 1, Math.sin(t * 3 + a.phase) * 0.5);
      } else if (a.type === 'supernovaCore') {
        if (t > 1.8) { fx.splice(i, 1); continue; }
        if (!a.reduced && !a.hitStopped && t >= 0.62) { a.hitStopped = true; hitStop = 0.08; }
        if (t < 0.5) cell('supernova', 0, Math.min(3, Math.floor(t / 0.5 * 4)), a.x, a.y, 165 + t * 80, 1);
        else if (t < 0.7) cell('supernova', 0, 4 + Math.min(2, Math.floor((t - 0.5) / 0.2 * 3)), a.x, a.y, 210, 1);
        else {
          const bt = (t - 0.7) / 0.58;
          if (!a.reduced && bt < 0.18) { ctx.fillStyle = `rgba(255,244,255,${0.44 * (1 - bt / 0.18)})`; ctx.fillRect(0, 0, W, H); }
          if (!a.reduced && bt < 1) cell('supernova', 1, Math.min(7, Math.floor(bt * 8)), a.x, a.y, 155 + bt * 300, 1 - bt * 0.72);
          if (!a.reduced && t >= 1.05 && t < 1.8) { const d2 = (t - 1.05) / 0.75; cell('supernova', 3, Math.min(7, Math.floor(d2 * 8)), a.x, a.y, 210 + d2 * 110, Math.sin(d2 * Math.PI) * 0.85, d2 * 1.3); }
        }
      } else if (a.type === 'superShard') {
        const p = t / a.dur; if (p >= 1) { fx.splice(i, 1); continue; }
        const drag = Math.pow(p > 0.55 ? 0.86 : 0.94, dt * 60);
        a.vx *= drag; a.vy = a.vy * drag + (p > 0.55 ? 16 : 85) * dt; a.x += a.vx * dt; a.y += a.vy * dt; a.rot += a.vrot * dt;
        cell('supernova', 2, a.col, a.x, a.y, a.size * (1 - p * 0.25), p > 0.68 ? 1 - (p - 0.68) / 0.32 : 1, a.rot);
      } else if (a.type === 'bloodCore') {
        if (t > 1.85) { fx.splice(i, 1); continue; }
        if (!a.reduced) {
          const vg = t < 0.5 ? t / 0.5 * 0.26 : Math.max(0, 0.26 - (t - 0.5) * 0.26);
          ctx.fillStyle = `rgba(70,4,4,${vg})`; ctx.fillRect(0, 0, W, H);
          if (t > 0.1 && t < 1.45) { const p = (t - 0.1) / 1.35; cell('blood', 1, Math.min(7, Math.floor(p * 8)), a.x, a.y, 240, Math.sin(p * Math.PI) * 0.88, t * 0.7); }
        }
        cell('blood', 0, Math.min(7, Math.floor(Math.min(1, t / 1.2) * 8)), a.x, a.y, 210, t > 1.35 ? 1 - (t - 1.35) / 0.5 : 1);
        if (!a.reduced && t > 0.45 && t < 1.55) { const p = (t - 0.45) / 1.1; cell('blood', 3, Math.min(7, Math.floor(p * 8)), a.x, a.y, 260, Math.sin(p * Math.PI) * 0.9); }
      } else if (a.type === 'bloodOrb') {
        const p = t / a.dur; if (p >= 1) { fx.splice(i, 1); continue; }
        const ang = a.ang + p * 3.6, r = a.r * (1 - p * p * 0.85);
        cell('blood', 2, a.col, a.cx + Math.cos(ang) * r, a.cy + Math.sin(ang) * r * 0.75, a.size * (1 - p * 0.4), Math.sin(p * Math.PI));
      } else if (a.type === 'soulCore') {
        if (t > 1.85) { fx.splice(i, 1); continue; }
        if (!a.reduced && !a.hitStopped && t >= 0.8) { a.hitStopped = true; hitStop = 0.06; }
        if (!a.reduced) {
          cell('soul', 3, Math.min(7, Math.floor(Math.min(1, t / 1.65) * 8)), a.x, a.y + 28, 250, t > 1.45 ? 1 - (t - 1.45) / 0.4 : 0.9, 0, false, 0.42);
          const vg = t < 0.4 ? t / 0.4 * 0.22 : Math.max(0, 0.22 - (t - 0.4) * 0.22);
          ctx.fillStyle = `rgba(10,60,35,${vg})`; ctx.fillRect(0, 0, W, H);
        }
        if (t > 0.25 && t < 0.9) cell('soul', 0, Math.min(5, Math.floor((t - 0.25) / 0.65 * 6)), a.x, a.y, 160, 1);
        if (t >= 0.8 && t < 1.05) cell('soul', 0, 6 + Math.min(1, Math.floor((t - 0.8) / 0.25 * 2)), a.x, a.y, 265, 1);
        if (!a.reduced && t >= 0.88 && t < 1.72) { const bt = (t - 0.88) / 0.84; cell('soul', 1, Math.min(7, Math.floor(bt * 8)), a.x, a.y, 200 + bt * 150, 1 - bt * 0.75); }
      } else if (a.type === 'shard') {
        const p = t / a.dur; if (p >= 1) { fx.splice(i, 1); continue; }
        const drag = Math.pow(0.93, dt * 60); a.vx *= drag; a.vy = a.vy * drag + 240 * dt; a.x += a.vx * dt; a.y += a.vy * dt; a.rot += a.vrot * dt;
        cell(a.sheet, 2, a.col, a.x, a.y, a.size, p > 0.65 ? 1 - (p - 0.65) / 0.35 : 1, a.rot);
      } else if (a.type === 'wisp') {
        const p = t / a.dur; if (p >= 1) { fx.splice(i, 1); continue; }
        const ang = a.ang + p * 4.2, r = a.r * (1 - p * p);
        cell('soul', 2, a.col, a.cx + Math.cos(ang) * r, a.cy + Math.sin(ang) * r * 0.72, a.size * (1 - p * 0.45), Math.sin(p * Math.PI));
      } else if (a.type === 'waterRipple') {
        const p = t / a.dur; if (p >= 1) { fx.splice(i, 1); continue; }
        ctx.save(); ctx.strokeStyle = `rgba(110,205,255,${1 - p})`; ctx.lineWidth = 2.5 * (1 - p * 0.5);
        ctx.beginPath(); ctx.arc(a.x, a.y, 16 + p * 58, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
    }
    ctx.restore();
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  /* ===== 5. NeverSink Loot Drop System ===== */
  const lootLayer = document.getElementById('lootLayer');
  const toastLayer = document.getElementById('toastLayer');

  function showToast(text, cls = '') {
    const el = document.createElement('div');
    el.className = 'toast ' + cls;
    el.textContent = text;
    toastLayer.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 340); }, 2150);
  }

  function rollLoot(rarity) {
    const cfg = RARITIES[rarity] || RARITIES.normal;
    let count = cfg.minLoot + Math.floor(Math.random() * (cfg.maxLoot - cfg.minLoot + 1));
    if (state.reducedMotion) count = Math.max(1, Math.ceil(count * 0.55));
    const items = [];
    for (let i = 0; i < count; i++) {
      if (rarity === 'unique' && i === count - 1) {
        items.push(Math.random() < 0.22 ? ITEM_MIRROR : ITEM_DIVINE);
      } else {
        const r = Math.random();
        if (r < 0.62) items.push(POOL_NORMAL[Math.floor(Math.random() * POOL_NORMAL.length)]);
        else if (r < 0.92) items.push(POOL_RARE[Math.floor(Math.random() * POOL_RARE.length)]);
        else items.push(ITEM_DIVINE);
      }
    }
    return items;
  }

  function spawnLootLabel(item, ox, oy, idx) {
    const tx = Math.max(82, Math.min(W - 82, 86 + ((idx * 98 + (Math.random() - 0.5) * 38) % Math.max(120, W - 150))));
    const ty = Math.max(105, Math.min(H - 105, oy + ((idx % 3) * 26 - 18) + (Math.random() - 0.5) * 12));
    const wrap = document.createElement('div');
    wrap.className = 'loot-wrap';
    wrap.style.left = `${ox}px`; wrap.style.top = `${oy}px`;

    const lbl = document.createElement('div');
    lbl.className = `loot-label tier-${item.tier}`;
    lbl.style.setProperty('--dx', `${Math.round(tx - ox)}px`);
    lbl.style.setProperty('--dy', `${Math.round(ty - oy)}px`);
    lbl.style.setProperty('--sc', item.isS ? '1.14' : '1');
    lbl.innerHTML = `<span class="orb-dot"></span><span>${item.name}</span>`;
    if (!state.reducedMotion && (item.isS || item.tier === 'rare' || item.tier === 'valuable')) {
      const bm = document.createElement('div');
      bm.className = 'loot-beam ' + (item.tier === 'mirror' ? 'mirror-beam' : item.isS ? 'divine-beam' : 'rare-beam');
      lbl.appendChild(bm);
    }
    wrap.appendChild(lbl);
    lootLayer.appendChild(wrap);

    playSample(item.sound, item.isS ? 1.15 : 0.9, 0.0, true);
    if (item.isS) {
      showToast(`★ 稀有掉落 · ${item.name}（${item.en || ''}）`);
      if (!state.reducedMotion) shake = Math.max(shake, item.tier === 'mirror' ? 5.2 : 3.8);
    }
    requestAnimationFrame(() => requestAnimationFrame(() => lbl.classList.add('landed')));
    setTimeout(() => { lbl.classList.add('fading'); setTimeout(() => wrap.remove(), 380); }, item.holdMs);
  }

  function scheduleLootSequence(rarity, ox, oy, burstMs) {
    const items = rollLoot(rarity);
    const bagDelta = { chaos: 0, exalted: 0, divine: 0, mirror: 0 };
    items.forEach(it => {
      if (it.bagKey) bagDelta[it.bagKey]++;
      state.stats.currency[it.bagKey] = (state.stats.currency[it.bagKey] || 0) + 1;
    });
    const firstDelay = burstMs + 350;
    items.forEach((it, i) => {
      setTimeout(() => spawnLootLabel(it, ox, oy, i), firstDelay + i * 260);
    });
    return bagDelta;
  }

  /* ===== 6. Gameplay Logic: Lists, Tasks, Combo, Undo, Water, Challenges ===== */
  let selectedRarity = 'normal';
  let comboCount = 0, lastSlayAt = 0, spunTaskId = null;
  let lastUndo = null, undoTimer = null;

  function activeList() {
    let l = state.lists.find(x => x.id === state.activeListId);
    if (!l) { l = state.lists[0]; state.activeListId = l.id; }
    return l;
  }
  function getLevelInfo(xp) {
    let cur = LEVELS[0], next = LEVELS[1];
    for (let i = 0; i < LEVELS.length; i++) {
      if (xp >= LEVELS[i].xp) { cur = LEVELS[i]; next = LEVELS[i + 1] || null; }
    }
    return { cur, next };
  }
  function awardXp(amount) {
    const before = getLevelInfo(state.stats.xp).cur.level;
    state.stats.xp += amount;
    const after = getLevelInfo(state.stats.xp).cur;
    if (after.level > before) {
      playSample('12leveling', 1.0, 0.0, true);
      showToast(`★ 升級！Lv.${after.level} ${after.title}`, 'gold');
    }
  }
  function checkChallenges() {
    CHALLENGES.forEach(ch => {
      if (!state.unlockedAchievements.includes(ch.id) && ch.check(state)) {
        state.unlockedAchievements.push(ch.id);
        awardXp(ch.xp);
        showToast(`${ch.icon} 成就解鎖：${ch.title} (+${ch.xp} XP)`, 'gold');
      }
    });
  }

  function completeTask(item, rowEl) {
    ensureAudio();
    const rar = RARITIES[item.rarity] || RARITIES.normal;
    const sr = widgetShell.getBoundingClientRect();
    const gemEl = rowEl ? rowEl.querySelector('.gem-btn') : null;
    const gr = gemEl ? gemEl.getBoundingClientRect() : sr;
    const ox = gemEl ? (gr.left - sr.left + gr.width / 2) : (W * 0.14);
    const oy = gemEl ? (gr.top - sr.top + gr.height / 2) : (H * 0.38);

    const now = Date.now();
    comboCount = (now - lastSlayAt < 4500) ? comboCount + 1 : 1;
    lastSlayAt = now;
    if (comboCount > state.stats.bestCombo) state.stats.bestCombo = comboCount;

    const bonusXp = comboCount >= 3 ? Math.round(rar.xp * 0.25) : 0;
    const gainedXp = rar.xp + bonusXp;
    item.completed = true;
    item.completedAt = now;
    state.stats.totalCompleted++;
    if (item.rarity === 'unique') state.stats.bossCompleted++;
    if (spunTaskId === item.id) { state.stats.spinCompleted++; spunTaskId = null; }

    const vfxKey = resolveVfxKey(item.rarity);
    const burstMs = triggerVfx(vfxKey, ox, oy, rowEl);
    const bagDelta = scheduleLootSequence(item.rarity, ox, oy, burstMs);
    awardXp(gainedXp);

    const list = activeList();
    if (list.items.length > 0 && list.items.every(t => t.completed)) {
      state.stats.allClears++;
      showToast('★ 地圖全清 MAP CLEARED！+40 XP', 'gold');
      awardXp(40);
    }
    checkChallenges();
    saveState();
    renderAll();

    // Undo toast (Spec: Undo preserves already-dropped visual labels, deducts XP/currency/stats!)
    lastUndo = { itemId: item.id, listId: list.id, xp: gainedXp, isBoss: item.rarity === 'unique', bagDelta };
    document.getElementById('undoMsg').textContent = `已斬殺「${item.text.slice(0, 14)}」(+${gainedXp} XP)`;
    const ut = document.getElementById('undoToast');
    ut.classList.remove('hidden');
    clearTimeout(undoTimer);
    undoTimer = setTimeout(() => { ut.classList.add('hidden'); lastUndo = null; }, 5200);
  }

  function performUndo() {
    if (!lastUndo) return;
    const list = state.lists.find(l => l.id === lastUndo.listId);
    const it = list ? list.items.find(x => x.id === lastUndo.itemId) : null;
    if (it) {
      it.completed = false;
      it.completedAt = 0;
      state.stats.xp = Math.max(0, state.stats.xp - lastUndo.xp);
      state.stats.totalCompleted = Math.max(0, state.stats.totalCompleted - 1);
      if (lastUndo.isBoss) state.stats.bossCompleted = Math.max(0, state.stats.bossCompleted - 1);
      Object.entries(lastUndo.bagDelta || {}).forEach(([k, v]) => {
        state.stats.currency[k] = Math.max(0, (state.stats.currency[k] || 0) - v);
      });
      saveState();
      renderAll();
      showToast('已還原任務（視覺掉落保留，統計已扣返）', 'gold');
    }
    document.getElementById('undoToast').classList.add('hidden');
    lastUndo = null;
  }

  function drinkWater() {
    ensureAudio();
    if (state.waterDate !== todayStr()) { state.waterDate = todayStr(); state.waterCupsToday = 0; }
    state.waterCupsToday++;
    state.stats.waterTotalCups++;
    state.lastDrinkAt = Date.now();
    const isMax = state.waterCupsToday >= state.waterGoalCups;
    sfxWater(isMax);
    const orb = document.getElementById('manaOrbSlot').getBoundingClientRect();
    const sr = widgetShell.getBoundingClientRect();
    fx.push({ type: 'waterRipple', x: orb.left - sr.left + orb.width / 2, y: orb.top - sr.top + orb.height / 2, age: 0, dur: 0.6 });
    if (state.waterCupsToday === state.waterGoalCups) showToast('💧 今日魔力泉源達標！', 'gold');
    checkChallenges();
    saveState();
    renderOrbs();
  }
  function undoWater() {
    if (state.waterCupsToday <= 0) return;
    state.waterCupsToday--;
    state.stats.waterTotalCups = Math.max(0, state.stats.waterTotalCups - 1);
    saveState(); renderOrbs(); sfxClick();
  }

  /* Hourly Mana Hydration Drain */
  function waterFillFraction() {
    if (!state.lastDrinkAt || state.waterCupsToday <= 0) return 0;
    const elapsedMins = (Date.now() - state.lastDrinkAt) / 60000;
    return Math.max(0, Math.min(1, 1 - elapsedMins / (state.waterDrainMins || 60)));
  }

  /* ===== 7. UI Rendering ===== */
  function renderAll() {
    renderHeader();
    renderTabs();
    renderTasks();
    renderOrbs();
    renderWindowState();
    if (!document.getElementById('stashModal').classList.contains('hidden')) renderStash();
  }

  function renderHeader() {
    const info = getLevelInfo(state.stats.xp);
    document.getElementById('lvlBadge').textContent = `Lv.${info.cur.level} · ${info.cur.title}`;
    const cp = document.getElementById('comboPill');
    if (comboCount >= 2 && Date.now() - lastSlayAt < 4500) {
      cp.textContent = `✦ ${comboCount} 連殺`;
      cp.classList.remove('hidden');
    } else cp.classList.add('hidden');
    document.getElementById('btnMuteQuick').textContent = state.soundOn ? '🔊' : '🔇';
    document.getElementById('btnBgmQuick').classList.toggle('active', state.bgmStyle === 'lofi852' && state.soundOn);
    document.getElementById('btnPin').classList.toggle('active', state.topmost);
  }

  function renderTabs() {
    const rail = document.getElementById('tabRail');
    rail.innerHTML = '';
    state.lists.forEach(list => {
      const pending = list.items.filter(t => !t.completed).length;
      const b = document.createElement('button');
      b.className = 'qtab' + (list.id === state.activeListId ? ' active' : '');
      b.innerHTML = `<span class="tl"></span><span class="tm">${escapeHtml(list.name)}<span class="qtab-count">${pending}</span></span><span class="tr"></span>`;
      b.onclick = () => { sfxClick(); state.activeListId = list.id; saveState(); renderAll(); };
      rail.appendChild(b);
    });
  }

  function buildTaskRow(item, isDone) {
    const rar = RARITIES[item.rarity] || RARITIES.normal;
    const row = document.createElement('div');
    row.className = `task-row r-${item.rarity}` + (isDone ? ' done' : '') + (spunTaskId === item.id && !isDone ? ' spin-hit' : '');
    row.innerHTML = `
      <span class="row-l"></span>
      <span class="row-m">
        <span class="gem-btn"><img src="${isDone ? 'assets/done_check_gold.png' : rar.gem}" alt=""></span>
        <span class="task-meta">
          <span class="task-text">${escapeHtml(item.text)}</span>
          <span class="task-sub"><span class="rtag">${rar.flag}</span><span>+${rar.xp} XP</span>${spunTaskId === item.id && !isDone ? '<span style="color:#ffe08a">★ 占卜欽點</span>' : ''}</span>
        </span>
        <button class="row-del" title="刪除">✕</button>
      </span>
      <span class="row-r"></span>
    `;
    row.querySelector('.row-del').addEventListener('click', e => {
      e.stopPropagation();
      const l = activeList();
      l.items = l.items.filter(x => x.id !== item.id);
      saveState(); renderAll(); sfxClick();
    });
    row.addEventListener('click', () => {
      if (isDone) {
        item.completed = false; item.completedAt = 0; saveState(); renderAll(); sfxClick();
      } else {
        completeTask(item, row);
      }
    });
    return row;
  }

  function renderTasks() {
    const list = activeList();
    const pending = list.items.filter(t => !t.completed);
    const done = list.items.filter(t => t.completed);

    const pBox = document.getElementById('pendingList');
    const cBox = document.getElementById('completedList');
    pBox.innerHTML = ''; cBox.innerHTML = '';
    pending.forEach(it => pBox.appendChild(buildTaskRow(it, false)));
    done.forEach(it => cBox.appendChild(buildTaskRow(it, true)));

    document.getElementById('allClearCard').classList.toggle('hidden', !(pending.length === 0 && done.length > 0));
    document.getElementById('emptyCard').classList.toggle('hidden', list.items.length > 0);
    document.getElementById('completedSection').classList.toggle('hidden', done.length === 0);
    document.getElementById('completedCount').textContent = done.length;
    document.getElementById('completedArrow').textContent = state.completedExpanded ? '▾' : '▸';
    cBox.classList.toggle('hidden', !state.completedExpanded);
    document.getElementById('completedFooter').classList.toggle('hidden', !state.completedExpanded);
    document.getElementById('miniSummary').textContent = `${list.name} · ${pending.length} 項待辦 ｜ 水 ${state.waterCupsToday}/${state.waterGoalCups}`;
  }

  function renderOrbs() {
    const info = getLevelInfo(state.stats.xp);
    let xpFrac = 1;
    if (info.next) {
      xpFrac = Math.max(0.08, Math.min(1, (state.stats.xp - info.cur.xp) / (info.next.xp - info.cur.xp)));
    }
    document.getElementById('lifeLiquidImg').style.clipPath = `inset(${Math.round((1 - xpFrac) * 100)}% 0 0 0)`;
    document.getElementById('lifeVal').textContent = info.next ? `${state.stats.xp - info.cur.xp}/${info.next.xp - info.cur.xp}` : 'MAX';
    document.getElementById('lifeLbl').textContent = `Lv.${info.cur.level}`;

    const wf = waterFillFraction();
    document.getElementById('manaLiquidImg').style.clipPath = `inset(${Math.round((1 - wf) * 100)}% 0 0 0)`;
    document.getElementById('manaVal').textContent = `${state.waterCupsToday}/${state.waterGoalCups}`;
    const minsLeft = state.lastDrinkAt ? Math.max(0, Math.round((state.waterDrainMins || 60) - (Date.now() - state.lastDrinkAt) / 60000)) : 0;
    document.getElementById('waterStatus').textContent = wf > 0
      ? `飲水 ${state.waterCupsToday}/${state.waterGoalCups} 杯 · ${minsLeft} 分後流乾`
      : `水球乾涸！按 W 飲水補充`;

    const c = state.stats.currency;
    document.getElementById('cChaos').textContent = c.chaos || 0;
    document.getElementById('cExalted').textContent = c.exalted || 0;
    document.getElementById('cDivine').textContent = c.divine || 0;
    document.getElementById('cMirror').textContent = c.mirror || 0;
  }

  function renderWindowState() {
    const sc = SCALE_STEPS[state.uiScaleIdx] || 1;
    document.getElementById('appScaleRoot').style.transform = `scale(${sc})`;
    widgetShell.style.opacity = (state.opacity || 100) / 100;
    document.getElementById('innerContent').classList.toggle('hidden', state.mini);
    document.getElementById('miniStrip').classList.toggle('hidden', !state.mini);
    setTimeout(resizeCv, 40);
  }

  function renderStash() {
    const c = state.stats.currency;
    document.getElementById('bChaos').textContent = c.chaos || 0;
    document.getElementById('bExalted').textContent = c.exalted || 0;
    document.getElementById('bDivine').textContent = c.divine || 0;
    document.getElementById('bMirror').textContent = c.mirror || 0;

    document.getElementById('statsGrid').innerHTML = `
      <div class="stat-cell"><span>累計斬殺</span><b>${state.stats.totalCompleted}</b></div>
      <div class="stat-cell"><span>Boss 討伐</span><b>${state.stats.bossCompleted}</b></div>
      <div class="stat-cell"><span>最高連殺</span><b>${state.stats.bestCombo}</b></div>
      <div class="stat-cell"><span>累計飲水</span><b>${state.stats.waterTotalCups} 杯</b></div>
    `;
    const ach = document.getElementById('achList');
    ach.innerHTML = '';
    CHALLENGES.forEach(ch => {
      const ok = state.unlockedAchievements.includes(ch.id);
      const r = document.createElement('div');
      r.className = 'ach-row' + (ok ? ' unlocked' : '');
      r.innerHTML = `<span>${ch.icon}</span><div><b>${ch.title}</b><small>${ch.desc}</small></div><span class="ach-xp">${ok ? '✓ 已達成' : `+${ch.xp} XP`}</span>`;
      ach.appendChild(r);
    });

    document.querySelectorAll('#vfxModeGrid button').forEach(b => b.classList.toggle('active', b.dataset.vfx === state.vfxMode));
    document.querySelectorAll('#bgmModeGrid button').forEach(b => b.classList.toggle('active', b.dataset.bgm === state.bgmStyle));
    document.querySelectorAll('#scaleGrid button').forEach(b => b.classList.toggle('active', Number(b.dataset.scale) === state.uiScaleIdx));
    document.querySelectorAll('#waterGoalGrid button').forEach(b => b.classList.toggle('active', Number(b.dataset.wg) === state.waterGoalCups));

    document.getElementById('sfxVol').value = state.sfxVolume;
    document.getElementById('sfxVolTxt').textContent = `${state.sfxVolume}%`;
    document.getElementById('bgmVol').value = state.bgmVolume;
    document.getElementById('bgmVolTxt').textContent = `${state.bgmVolume}%`;
    document.getElementById('opSlider').value = state.opacity;
    document.getElementById('opTxt').textContent = `${state.opacity}%`;
    document.getElementById('btnToggleMute').textContent = state.soundOn ? '音效開關：開' : '音效開關：靜音';
    document.getElementById('btnToggleMute').classList.toggle('active', !state.soundOn);
    document.getElementById('btnToggleReduced').textContent = state.reducedMotion ? '動效：精簡' : '動效：完整';
    document.getElementById('btnToggleReduced').classList.toggle('active', state.reducedMotion);
    document.getElementById('btnToggleLowPerf').textContent = isLow() ? '畫質：低階減半' : '畫質：標準';
    document.getElementById('btnToggleLowPerf').classList.toggle('active', isLow());
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  /* ===== 8. Wire Events ===== */
  document.getElementById('dragHandle').addEventListener('mousedown', e => {
    if (e.target.closest('button')) return;
    macSend('dragStart');
  });
  document.getElementById('btnPin').onclick = () => {
    state.topmost = !state.topmost; macSend('setTopmost', { value: state.topmost });
    saveState(); renderHeader(); sfxClick();
  };
  document.getElementById('btnScale').onclick = () => {
    state.uiScaleIdx = (state.uiScaleIdx + 1) % SCALE_STEPS.length;
    const sc = SCALE_STEPS[state.uiScaleIdx];
    macSend('resize', { width: Math.round(432 * sc), height: Math.round((state.mini ? 120 : 720) * sc) });
    saveState(); renderWindowState(); sfxClick();
  };
  document.getElementById('btnMini').onclick = () => {
    state.mini = !state.mini;
    const sc = SCALE_STEPS[state.uiScaleIdx] || 1;
    macSend('resize', { width: Math.round(432 * sc), height: Math.round((state.mini ? 120 : 720) * sc) });
    saveState(); renderWindowState(); sfxClick();
  };
  document.getElementById('btnExpandMini').onclick = () => { document.getElementById('btnMini').click(); };
  document.getElementById('btnClose').onclick = () => { macSend('minimize'); };

  document.getElementById('btnSpin').onclick = () => {
    ensureAudio();
    const pending = activeList().items.filter(t => !t.completed);
    if (!pending.length) { showToast('無待辦任務可占卜！', 'gold'); return; }
    const pick = pending[Math.floor(Math.random() * pending.length)];
    spunTaskId = pick.id;
    playSample('3uniques', 0.85, 0.0, true);
    showToast(`✦ 命運占卜欽點：「${pick.text.slice(0, 14)}」`, 'gold');
    renderTasks();
  };
  document.getElementById('btnBgmQuick').onclick = () => {
    ensureAudio();
    state.bgmStyle = state.bgmStyle === 'lofi852' ? 'off' : 'lofi852';
    saveState(); updateBgm(); renderHeader();
    showToast(state.bgmStyle === 'lofi852' ? '♪ 852Hz Solfeggio Lo-Fi 已開啟' : '♪ 背景音樂已關閉', 'gold');
  };
  document.getElementById('btnMuteQuick').onclick = () => {
    ensureAudio(); state.soundOn = !state.soundOn; applyAudioGains(); updateBgm(); saveState(); renderHeader();
  };

  document.getElementById('btnToggleCompleted').onclick = () => {
    state.completedExpanded = !state.completedExpanded; saveState(); renderTasks(); sfxClick();
  };
  document.getElementById('btnClearCompleted').onclick = () => {
    const l = activeList(); l.items = l.items.filter(t => !t.completed); saveState(); renderAll(); sfxClick();
  };
  document.getElementById('btnUndoAction').onclick = performUndo;

  document.querySelectorAll('#rarityPicker .rp-btn').forEach(b => {
    b.onclick = () => {
      selectedRarity = b.dataset.r;
      document.querySelectorAll('#rarityPicker .rp-btn').forEach(x => x.classList.toggle('active', x === b));
      sfxClick();
    };
  });
  function submitAdd() {
    const inp = document.getElementById('taskInput');
    const txt = inp.value.trim(); if (!txt) return;
    activeList().items.unshift({ id: 't' + Date.now(), text: txt, rarity: selectedRarity, completed: false, createdAt: Date.now() });
    inp.value = ''; sfxAdd(); saveState(); renderAll();
  }
  document.getElementById('btnAdd').onclick = submitAdd;
  document.getElementById('taskInput').addEventListener('keydown', e => { if (e.key === 'Enter') submitAdd(); });

  const manaSlot = document.getElementById('manaOrbSlot');
  manaSlot.addEventListener('click', drinkWater);
  manaSlot.addEventListener('contextmenu', e => { e.preventDefault(); undoWater(); });

  // Stash Modal
  const stash = document.getElementById('stashModal');
  document.getElementById('btnStash').onclick = () => { stash.classList.remove('hidden'); renderStash(); sfxClick(); };
  document.getElementById('btnCloseStash').onclick = () => { stash.classList.add('hidden'); sfxClick(); };
  document.querySelectorAll('.mtab').forEach(tab => {
    tab.onclick = () => {
      document.querySelectorAll('.mtab').forEach(x => x.classList.toggle('active', x === tab));
      document.querySelectorAll('.mpane').forEach(p => p.classList.toggle('hidden', p.id !== 'mt-' + tab.dataset.mt));
      sfxClick();
    };
  });
  document.querySelectorAll('#vfxModeGrid button').forEach(b => {
    b.onclick = () => { state.vfxMode = b.dataset.vfx; saveState(); renderStash(); sfxClick(); };
  });
  document.querySelectorAll('#bgmModeGrid button').forEach(b => {
    b.onclick = () => { ensureAudio(); state.bgmStyle = b.dataset.bgm; saveState(); updateBgm(); renderStash(); renderHeader(); };
  });
  document.getElementById('sfxVol').oninput = e => {
    state.sfxVolume = Number(e.target.value); applyAudioGains(); saveState();
    document.getElementById('sfxVolTxt').textContent = `${state.sfxVolume}%`;
  };
  document.getElementById('bgmVol').oninput = e => {
    state.bgmVolume = Number(e.target.value); applyAudioGains(); saveState();
    document.getElementById('bgmVolTxt').textContent = `${state.bgmVolume}%`;
  };
  document.getElementById('opSlider').oninput = e => {
    state.opacity = Number(e.target.value); macSend('setOpacity', { value: state.opacity / 100 }); saveState();
    document.getElementById('opTxt').textContent = `${state.opacity}%`; widgetShell.style.opacity = state.opacity / 100;
  };
  document.getElementById('btnToggleMute').onclick = () => { state.soundOn = !state.soundOn; applyAudioGains(); updateBgm(); saveState(); renderStash(); renderHeader(); };
  document.getElementById('btnToggleReduced').onclick = () => { state.reducedMotion = !state.reducedMotion; saveState(); renderStash(); };
  document.getElementById('btnToggleLowPerf').onclick = () => { state.lowPerf = !state.lowPerf; autoLowPerf = false; saveState(); renderStash(); };
  document.querySelectorAll('#scaleGrid button').forEach(b => {
    b.onclick = () => {
      state.uiScaleIdx = Number(b.dataset.scale);
      const sc = SCALE_STEPS[state.uiScaleIdx];
      macSend('resize', { width: Math.round(432 * sc), height: Math.round(720 * sc) });
      saveState(); renderWindowState(); renderStash(); sfxClick();
    };
  });
  document.querySelectorAll('#waterGoalGrid button').forEach(b => {
    b.onclick = () => { state.waterGoalCups = Number(b.dataset.wg); saveState(); renderOrbs(); renderStash(); sfxClick(); };
  });
  document.getElementById('btnCreateList').onclick = () => {
    const inp = document.getElementById('newListInput'); const nm = inp.value.trim(); if (!nm) return;
    const id = 'l' + Date.now(); state.lists.push({ id, name: nm, items: [] }); state.activeListId = id; inp.value = '';
    saveState(); renderAll(); sfxAdd();
  };
  document.getElementById('btnDeleteList').onclick = () => {
    if (state.lists.length <= 1) { showToast('最少要保留一條捲軸！', 'gold'); return; }
    state.lists = state.lists.filter(l => l.id !== state.activeListId); state.activeListId = state.lists[0].id;
    saveState(); renderAll(); sfxClick();
  };
  document.getElementById('btnResetDemo').onclick = () => {
    state = createDemoState(); saveState(); renderAll(); showToast('已重設為示範資料', 'gold');
  };
  document.getElementById('btnTestVfx').onclick = () => {
    ensureAudio(); stash.classList.add('hidden');
    const k = state.vfxMode === 'auto' ? 'nightfowl' : state.vfxMode;
    triggerVfx(k, W * 0.25, H * 0.36);
  };
  document.getElementById('btnTestBossLoot').onclick = () => {
    ensureAudio(); stash.classList.add('hidden');
    const bm = triggerVfx('supernova', W * 0.22, H * 0.42);
    scheduleLootSequence('unique', W * 0.22, H * 0.42, bm);
    saveState(); renderOrbs();
  };
  document.getElementById('btnTestWater').onclick = () => { stash.classList.add('hidden'); drinkWater(); };

  // Global keyboard shortcuts
  window.addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT') { if (e.key === 'Escape') e.target.blur(); return; }
    if (e.key === 'Escape') stash.classList.add('hidden');
    else if (e.key === 'w' || e.key === 'W') drinkWater();
    else if (e.key === 'm' || e.key === 'M') document.getElementById('btnMuteQuick').click();
  });

  // Periodic water drain refresh
  setInterval(renderOrbs, 30000);
  renderAll();
  setTimeout(resizeCv, 100);
})();
