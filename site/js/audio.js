/**
 * Procedural Web Audio SFX engine for Starfarer's Charter.
 * Zero external audio assets; lazy AudioContext creation on first user gesture.
 */

export const MUTE_KEY = 'starfarers_charter_v2_mute';

const COOLDOWN_MS = {
  thrust: 90,
  fire: 45,
  escortFire: 55,
  hit: 45,
  ui: 25,
};

function readPersistedMute() {
  try {
    if (typeof localStorage === 'undefined') return false;
    const raw = localStorage.getItem(MUTE_KEY);
    return raw === 'true' || raw === '1';
  } catch {
    return false;
  }
}

function writePersistedMute(muted) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(MUTE_KEY, muted ? 'true' : 'false');
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

function createNoiseBuffer(ctx, durationSec = 1.5) {
  const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

export function createAudioEngine() {
  let ctx = null;
  let masterGain = null;
  let noiseBuffer = null;
  let muted = readPersistedMute();
  const lastPlayedAt = Object.create(null);

  function syncMasterGain() {
    if (!ctx || !masterGain) return;
    const target = muted ? 0 : 0.7;
    try {
      masterGain.gain.setTargetAtTime(target, ctx.currentTime, 0.015);
    } catch {
      masterGain.gain.value = target;
    }
  }

  function unlock() {
    if (typeof window === 'undefined') return false;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    if (!ctx) {
      try {
        ctx = new AudioCtx();
        masterGain = ctx.createGain();
        masterGain.gain.value = muted ? 0 : 0.7;
        masterGain.connect(ctx.destination);
        noiseBuffer = createNoiseBuffer(ctx, 1.5);
      } catch {
        ctx = null;
        masterGain = null;
        noiseBuffer = null;
        return false;
      }
    }

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    syncMasterGain();
    return true;
  }

  function isMuted() {
    return muted;
  }

  function setMuted(nextMuted) {
    muted = Boolean(nextMuted);
    writePersistedMute(muted);
    syncMasterGain();
    return muted;
  }

  function toggleMute() {
    return setMuted(!muted);
  }

  function scheduleTone({
    type = 'sine',
    freqStart = 440,
    freqEnd = 440,
    startOffset = 0,
    duration = 0.12,
    gainPeak = 0.2,
    filterType = null,
    filterFreqStart = 2000,
    filterFreqEnd = 2000,
    filterQ = 1,
  }) {
    const t0 = ctx.currentTime + startOffset;
    const t1 = t0 + duration;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freqStart), t0);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t1);
    }

    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(gainPeak, t0 + Math.min(0.012, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, t1);

    if (filterType) {
      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.Q.value = filterQ;
      filter.frequency.setValueAtTime(Math.max(30, filterFreqStart), t0);
      if (filterFreqEnd !== filterFreqStart) {
        filter.frequency.exponentialRampToValueAtTime(Math.max(30, filterFreqEnd), t1);
      }
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }

    gain.connect(masterGain);
    osc.start(t0);
    osc.stop(t1 + 0.02);
  }

  function scheduleNoise({
    startOffset = 0,
    duration = 0.2,
    gainPeak = 0.2,
    filterType = 'lowpass',
    filterFreqStart = 1000,
    filterFreqEnd = 200,
    filterQ = 1,
  }) {
    if (!noiseBuffer) return;
    const t0 = ctx.currentTime + startOffset;
    const t1 = t0 + duration;

    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.value = filterQ;
    filter.frequency.setValueAtTime(Math.max(30, filterFreqStart), t0);
    if (filterFreqEnd !== filterFreqStart) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(30, filterFreqEnd), t1);
    }

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(gainPeak, t0 + Math.min(0.015, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, t1);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);

    src.start(t0);
    src.stop(t1 + 0.02);
  }

  const EFFECTS = {
    thrust() {
      scheduleNoise({
        duration: 0.14,
        gainPeak: 0.09,
        filterType: 'lowpass',
        filterFreqStart: 360,
        filterFreqEnd: 160,
        filterQ: 0.8,
      });
      scheduleTone({
        type: 'triangle',
        freqStart: 88,
        freqEnd: 62,
        duration: 0.13,
        gainPeak: 0.07,
      });
    },

    fire() {
      scheduleTone({
        type: 'sawtooth',
        freqStart: 860,
        freqEnd: 210,
        duration: 0.11,
        gainPeak: 0.16,
        filterType: 'lowpass',
        filterFreqStart: 3200,
        filterFreqEnd: 650,
        filterQ: 2.2,
      });
      scheduleTone({
        type: 'square',
        freqStart: 1320,
        freqEnd: 440,
        duration: 0.045,
        gainPeak: 0.07,
      });
    },

    escortFire() {
      scheduleTone({
        type: 'triangle',
        freqStart: 1120,
        freqEnd: 340,
        duration: 0.085,
        gainPeak: 0.1,
      });
      scheduleTone({
        type: 'sine',
        freqStart: 1480,
        freqEnd: 520,
        duration: 0.06,
        gainPeak: 0.05,
      });
    },

    hit() {
      scheduleNoise({
        duration: 0.09,
        gainPeak: 0.2,
        filterType: 'bandpass',
        filterFreqStart: 1400,
        filterFreqEnd: 420,
        filterQ: 1.8,
      });
      scheduleTone({
        type: 'triangle',
        freqStart: 240,
        freqEnd: 72,
        duration: 0.1,
        gainPeak: 0.18,
      });
    },

    explosion() {
      scheduleNoise({
        duration: 0.58,
        gainPeak: 0.36,
        filterType: 'lowpass',
        filterFreqStart: 1100,
        filterFreqEnd: 85,
        filterQ: 0.9,
      });
      scheduleTone({
        type: 'sine',
        freqStart: 145,
        freqEnd: 32,
        duration: 0.48,
        gainPeak: 0.34,
      });
      scheduleTone({
        type: 'sawtooth',
        freqStart: 95,
        freqEnd: 38,
        duration: 0.35,
        gainPeak: 0.15,
        filterType: 'lowpass',
        filterFreqStart: 420,
        filterFreqEnd: 90,
      });
    },

    warp() {
      scheduleTone({
        type: 'sawtooth',
        freqStart: 150,
        freqEnd: 920,
        duration: 0.52,
        gainPeak: 0.14,
        filterType: 'bandpass',
        filterFreqStart: 400,
        filterFreqEnd: 2800,
        filterQ: 2.5,
      });
      scheduleTone({
        type: 'sine',
        freqStart: 225,
        freqEnd: 1380,
        duration: 0.55,
        gainPeak: 0.15,
      });
      scheduleNoise({
        duration: 0.45,
        gainPeak: 0.14,
        filterType: 'highpass',
        filterFreqStart: 600,
        filterFreqEnd: 3400,
      });
    },

    dock() {
      scheduleTone({
        type: 'triangle',
        freqStart: 115,
        freqEnd: 58,
        duration: 0.16,
        gainPeak: 0.18,
      });
      scheduleTone({
        type: 'sine',
        freqStart: 523.25,
        freqEnd: 523.25,
        startOffset: 0.04,
        duration: 0.16,
        gainPeak: 0.15,
      });
      scheduleTone({
        type: 'sine',
        freqStart: 783.99,
        freqEnd: 783.99,
        startOffset: 0.14,
        duration: 0.24,
        gainPeak: 0.16,
      });
    },

    buy() {
      const notes = [659.25, 830.61, 987.77, 1318.51];
      notes.forEach((freq, idx) => {
        scheduleTone({
          type: 'triangle',
          freqStart: freq,
          freqEnd: freq,
          startOffset: idx * 0.06,
          duration: idx === notes.length - 1 ? 0.26 : 0.12,
          gainPeak: 0.14,
        });
      });
    },

    ui() {
      scheduleTone({
        type: 'sine',
        freqStart: 680,
        freqEnd: 880,
        duration: 0.048,
        gainPeak: 0.1,
      });
    },

    victory() {
      const fanfare = [
        { freq: 523.25, offset: 0, dur: 0.16 },
        { freq: 659.25, offset: 0.11, dur: 0.16 },
        { freq: 783.99, offset: 0.22, dur: 0.18 },
        { freq: 1046.5, offset: 0.34, dur: 0.42 },
      ];
      fanfare.forEach(({ freq, offset, dur }) => {
        scheduleTone({
          type: 'triangle',
          freqStart: freq,
          freqEnd: freq,
          startOffset: offset,
          duration: dur,
          gainPeak: 0.18,
        });
        scheduleTone({
          type: 'sine',
          freqStart: freq * 0.5,
          freqEnd: freq * 0.5,
          startOffset: offset,
          duration: dur,
          gainPeak: 0.09,
        });
      });
    },

    alert() {
      scheduleTone({
        type: 'square',
        freqStart: 740,
        freqEnd: 740,
        startOffset: 0,
        duration: 0.11,
        gainPeak: 0.12,
        filterType: 'lowpass',
        filterFreqStart: 1800,
        filterFreqEnd: 1800,
      });
      scheduleTone({
        type: 'square',
        freqStart: 580,
        freqEnd: 560,
        startOffset: 0.14,
        duration: 0.14,
        gainPeak: 0.12,
        filterType: 'lowpass',
        filterFreqStart: 1500,
        filterFreqEnd: 1200,
      });
    },
  };

  function play(name) {
    if (muted || !ctx || ctx.state !== 'running') return;
    const fn = EFFECTS[name];
    if (!fn) return;

    const cooldown = COOLDOWN_MS[name] || 0;
    if (cooldown > 0) {
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const prev = lastPlayedAt[name] || 0;
      if (now - prev < cooldown) return;
      lastPlayedAt[name] = now;
    }

    try {
      fn();
    } catch {
      // Ignore transient Web Audio scheduling errors.
    }
  }

  return {
    unlock,
    isMuted,
    setMuted,
    toggleMute,
    play,
  };
}
