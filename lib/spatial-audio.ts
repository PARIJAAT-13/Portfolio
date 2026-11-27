"use client";

export interface SpatialAudioSnapshot {
  supported: boolean;
  enabled: boolean;
  muted: boolean;
  volume: number; // 0..1 interaction/master level
  ambientVolume: number; // 0..1 independent ambient field level
  sfxEnabled: boolean;
  ambientEnabled: boolean;
  contextState: AudioContextState | "uninitialized";
}

export interface SpatialCoord {
  pan: number; // -0.85 .. +0.85
  attenuation: number; // 0.72 .. 1.0
  filterScale: number; // 0.75 .. 1.05
}

type Listener = (snapshot: SpatialAudioSnapshot) => void;

const PENTATONIC_RATIOS = [1, 1.125, 1.25, 1.5, 1.667, 1.875, 2];

/**
 * Genuine Web Audio API Spatial & Interaction Sound Engine.
 * - Strictly requires user activation before starting AudioContext (respects autoplay).
 * - Calculates real viewport-relative (X, Y) coordinates from DOM elements for subtle stereo panning
 *   and radial distance attenuation via StereoPannerNode + lowpass damping.
 * - Combines warm synthesized harmonics + shaped micro-air impulse transients through a stereo diffusion bus.
 * - Strictly independent from <video> playback and video mute controls.
 */
class SpatialAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private dryBus: GainNode | null = null;
  private wetBus: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private ambientGain: GainNode | null = null;
  private ambientOscA: OscillatorNode | null = null;
  private ambientOscB: OscillatorNode | null = null;

  private enabled = false;
  private muted = false;
  private volume = 0.72;
  private ambientVolume = 0.36;
  private sfxEnabled = true;
  private ambientEnabled = false;

  private lastHoverAt = 0;
  private lastScrollCueAt = 0;
  private listeners = new Set<Listener>();

  public isSupported(): boolean {
    if (typeof window === "undefined") return false;
    return Boolean(
      window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext
    );
  }

  public getSnapshot(): SpatialAudioSnapshot {
    return {
      supported: this.isSupported(),
      enabled: this.enabled,
      muted: this.muted,
      volume: this.volume,
      ambientVolume: this.ambientVolume,
      sfxEnabled: this.sfxEnabled,
      ambientEnabled: this.ambientEnabled,
      contextState: this.ctx ? this.ctx.state : "uninitialized",
    };
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  /** Computes authentic horizontal stereo pan & distance attenuation relative to current viewport */
  public resolveCoord(
    el?: HTMLElement | null,
    fallbackPan = 0
  ): SpatialCoord {
    if (typeof window === "undefined" || !el || typeof el.getBoundingClientRect !== "function") {
      return {
        pan: Math.max(-0.85, Math.min(0.85, fallbackPan)),
        attenuation: 1,
        filterScale: 1,
      };
    }

    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const nx = (cx / Math.max(1, window.innerWidth)) * 2 - 1;
    const ny = (cy / Math.max(1, window.innerHeight)) * 2 - 1;
    const radialDist = Math.min(1.4, Math.hypot(nx, ny * 0.7));

    return {
      pan: Math.max(-0.82, Math.min(0.82, nx * 0.85)),
      attenuation: Math.max(0.76, 1 - radialDist * 0.16),
      filterScale: Math.max(0.78, 1 - radialDist * 0.14),
    };
  }

  private ensureAudioGraph(): AudioContext | null {
    if (typeof window === "undefined") return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      const ctx = new AudioCtx();
      this.ctx = ctx;

      // Soft air-grain buffer for organic tactile click transients
      const sampleCount = Math.floor(ctx.sampleRate * 0.045);
      const buf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleCount * 0.28));
      }
      this.noiseBuffer = buf;

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.005;
      compressor.release.value = 0.2;

      const masterGain = ctx.createGain();
      masterGain.gain.value = 0;

      const dryBus = ctx.createGain();
      dryBus.gain.value = 0.9;

      // Stereo diffusion feedback network for warm ambient depth
      const wetBus = ctx.createGain();
      wetBus.gain.value = 0.28;
      const delayL = ctx.createDelay(0.5);
      delayL.delayTime.value = 0.068;
      const delayR = ctx.createDelay(0.5);
      delayR.delayTime.value = 0.118;
      const fbL = ctx.createGain();
      fbL.gain.value = 0.28;
      const fbR = ctx.createGain();
      fbR.gain.value = 0.24;
      const wetFilter = ctx.createBiquadFilter();
      wetFilter.type = "lowpass";
      wetFilter.frequency.value = 2150;

      dryBus.connect(compressor);

      wetBus.connect(wetFilter);
      wetFilter.connect(delayL);
      wetFilter.connect(delayR);
      delayL.connect(fbL);
      fbL.connect(delayR);
      delayR.connect(fbR);
      fbR.connect(delayL);
      delayL.connect(compressor);
      delayR.connect(compressor);

      compressor.connect(masterGain);
      masterGain.connect(ctx.destination);

      this.compressor = compressor;
      this.masterGain = masterGain;
      this.dryBus = dryBus;
      this.wetBus = wetBus;
    }

    return this.ctx;
  }

  private syncMasterGain(immediate = false): void {
    if (!this.ctx || !this.masterGain) return;
    const target = this.enabled && !this.muted ? this.volume * 0.68 : 0;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    if (immediate) {
      this.masterGain.gain.setValueAtTime(target, now);
    } else {
      this.masterGain.gain.setTargetAtTime(target, now, 0.03);
    }
  }

  public isEnabled(): boolean {
    return this.enabled && !this.muted;
  }

  public async enable(): Promise<boolean> {
    const ctx = this.ensureAudioGraph();
    if (!ctx) return false;
    try {
      if (ctx.state === "suspended") {
        await ctx.resume();
      }
      this.enabled = ctx.state === "running";
      this.muted = false;
      this.syncMasterGain();
      if (this.ambientEnabled) {
        this.startAmbientInternal();
      }
      this.emit();
      if (this.enabled) {
        this.playAwaken();
      }
      return this.enabled;
    } catch {
      this.enabled = false;
      this.emit();
      return false;
    }
  }

  public disable(): void {
    this.enabled = false;
    this.stopAmbientInternal();
    this.syncMasterGain();
    if (this.ctx && this.ctx.state === "running") {
      const ctx = this.ctx;
      window.setTimeout(() => {
        if (!this.enabled && ctx.state === "running") {
          void ctx.suspend().then(() => this.emit()).catch(() => {});
        }
      }, 120);
    }
    this.emit();
  }

  public setMuted(muted: boolean): void {
    if (!this.enabled && !muted) {
      void this.enable();
      return;
    }
    this.muted = muted;
    if (muted) {
      this.stopAmbientInternal();
    } else if (this.enabled && this.ambientEnabled) {
      this.startAmbientInternal();
    }
    this.syncMasterGain();
    this.emit();
  }

  public toggleMute(): void {
    if (!this.enabled) {
      void this.enable();
    } else {
      this.setMuted(!this.muted);
    }
  }

  public setVolume(nextVol: number): void {
    this.volume = Math.max(0, Math.min(1, nextVol));
    this.syncMasterGain();
    this.emit();
  }

  public setAmbientVolume(nextVol: number): void {
    this.ambientVolume = Math.max(0, Math.min(1, nextVol));
    if (this.ctx && this.ambientGain) {
      this.ambientGain.gain.setTargetAtTime(
        this.ambientVolume * 0.14,
        this.ctx.currentTime,
        0.08
      );
    }
    this.emit();
  }

  public setSfxEnabled(next: boolean): void {
    this.sfxEnabled = next;
    if (next && this.enabled && !this.muted) {
      this.playConfirm(0);
    }
    this.emit();
  }

  public setAmbientEnabled(next: boolean): void {
    this.ambientEnabled = next;
    if (next && this.enabled && !this.muted) {
      this.startAmbientInternal();
    } else {
      this.stopAmbientInternal();
    }
    this.emit();
  }

  private startAmbientInternal(): void {
    if (!this.ctx || !this.wetBus || this.ambientOscA) return;
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    const now = this.ctx.currentTime;
    const ambGain = this.ctx.createGain();
    ambGain.gain.setValueAtTime(0.0001, now);
    ambGain.gain.exponentialRampToValueAtTime(
      Math.max(0.001, this.ambientVolume * 0.14),
      now + 1.0
    );

    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 300;

    // Warm dark sub-fifth harmonic pad (55Hz A1 + 82.41Hz E2)
    const oscA = this.ctx.createOscillator();
    oscA.type = "sine";
    oscA.frequency.setValueAtTime(55, now);

    const oscB = this.ctx.createOscillator();
    oscB.type = "triangle";
    oscB.frequency.setValueAtTime(82.41, now);

    oscA.connect(filter);
    oscB.connect(filter);
    filter.connect(ambGain);
    ambGain.connect(this.wetBus);

    oscA.start(now);
    oscB.start(now);

    this.ambientGain = ambGain;
    this.ambientOscA = oscA;
    this.ambientOscB = oscB;
  }

  private stopAmbientInternal(): void {
    if (!this.ctx || !this.ambientGain || !this.ambientOscA || !this.ambientOscB) {
      return;
    }
    try {
      const now = this.ctx.currentTime;
      const g = this.ambientGain;
      const oA = this.ambientOscA;
      const oB = this.ambientOscB;
      g.gain.cancelScheduledValues(now);
      g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
      oA.stop(now + 0.28);
      oB.stop(now + 0.28);
    } catch {
      // Ignore already-stopped nodes
    }
    this.ambientGain = null;
    this.ambientOscA = null;
    this.ambientOscB = null;
  }

  private triggerVoice({
    freq,
    freqEnd,
    duration = 0.22,
    gain = 0.16,
    panStart = 0,
    panEnd,
    type = "sine",
    filterHz = 2400,
    wetAmount = 0.35,
    airGrain = false,
    delay = 0,
  }: {
    freq: number;
    freqEnd?: number;
    duration?: number;
    gain?: number;
    panStart?: number;
    panEnd?: number;
    type?: OscillatorType;
    filterHz?: number;
    wetAmount?: number;
    airGrain?: boolean;
    delay?: number;
  }): void {
    if (!this.enabled || this.muted || !this.sfxEnabled) return;
    if (!this.ctx || !this.dryBus || !this.wetBus) return;
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();
    const drySend = this.ctx.createGain();
    const wetSend = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(24, freqEnd),
        now + duration
      );
    }

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(filterHz, now);

    const attack = Math.min(0.022, duration * 0.2);
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gain, now + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    drySend.gain.value = 1;
    wetSend.gain.value = wetAmount;

    const clampedStart = Math.max(-0.85, Math.min(0.85, panStart));
    const clampedEnd = Math.max(
      -0.85,
      Math.min(0.85, panEnd !== undefined ? panEnd : clampedStart)
    );

    osc.connect(filter);
    filter.connect(env);

    let spatialNode: AudioNode = env;
    if (typeof this.ctx.createStereoPanner === "function") {
      const panner = this.ctx.createStereoPanner();
      panner.pan.setValueAtTime(clampedStart, now);
      if (clampedEnd !== clampedStart) {
        panner.pan.linearRampToValueAtTime(clampedEnd, now + duration);
      }
      env.connect(panner);
      spatialNode = panner;
    }

    spatialNode.connect(drySend);
    spatialNode.connect(wetSend);
    drySend.connect(this.dryBus);
    wetSend.connect(this.wetBus);

    osc.start(now);
    osc.stop(now + duration + 0.04);

    // Optional soft whisper transient texture for holographic tactile polish
    if (airGrain && this.noiseBuffer) {
      const grainSrc = this.ctx.createBufferSource();
      grainSrc.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(2200, now);
      bp.Q.value = 1.8;
      const gEnv = this.ctx.createGain();
      gEnv.gain.setValueAtTime(gain * 0.18, now);
      gEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.026);
      grainSrc.connect(bp);
      bp.connect(gEnv);
      if (typeof this.ctx.createStereoPanner === "function") {
        const gPan = this.ctx.createStereoPanner();
        gPan.pan.setValueAtTime(clampedStart, now);
        gEnv.connect(gPan);
        gPan.connect(this.dryBus);
      } else {
        gEnv.connect(this.dryBus);
      }
      grainSrc.start(now);
      grainSrc.stop(now + 0.04);
    }
  }

  /** Category 1: Core Awakening Harmonic Sequence */
  public playAwaken(): void {
    this.triggerVoice({
      freq: 220,
      duration: 0.45,
      gain: 0.16,
      panStart: -0.35,
      panEnd: 0,
      type: "sine",
      wetAmount: 0.45,
    });
    this.triggerVoice({
      freq: 329.63,
      duration: 0.52,
      gain: 0.12,
      panStart: 0.35,
      panEnd: 0.05,
      type: "triangle",
      filterHz: 1850,
      wetAmount: 0.5,
      delay: 0.055,
    });
    this.triggerVoice({
      freq: 440,
      duration: 0.6,
      gain: 0.09,
      panStart: 0,
      type: "sine",
      wetAmount: 0.55,
      airGrain: true,
      delay: 0.12,
    });
  }

  /** Category 2: Hover / Focus Detent (Viewport-positioned + cooldown protected) */
  public playFocus(panOrEl: number | HTMLElement | null = 0): void {
    const now = performance.now();
    if (now - this.lastHoverAt < 90) return;
    this.lastHoverAt = now;

    const coord =
      typeof panOrEl === "number"
        ? { pan: panOrEl, attenuation: 1, filterScale: 1 }
        : this.resolveCoord(panOrEl);

    this.triggerVoice({
      freq: 659.25,
      freqEnd: 587.33,
      duration: 0.075,
      gain: 0.068 * coord.attenuation,
      panStart: coord.pan,
      type: "sine",
      filterHz: 2600 * coord.filterScale,
      wetAmount: 0.2,
      airGrain: true,
    });
  }

  /** Category 3: Section / Navigation Spatial Glide */
  public playNavigate(toPan = 0, fromPan = 0): void {
    this.triggerVoice({
      freq: 246.94,
      freqEnd: 329.63,
      duration: 0.26,
      gain: 0.14,
      panStart: fromPan,
      panEnd: toPan,
      type: "triangle",
      filterHz: 1900,
      wetAmount: 0.44,
      airGrain: true,
    });
    this.triggerVoice({
      freq: 493.88,
      duration: 0.32,
      gain: 0.08,
      panStart: toPan * 0.8,
      type: "sine",
      wetAmount: 0.5,
      delay: 0.045,
    });
  }

  /** Category 4: Intentional Scroll-Boundary Transition Cue */
  public playScrollTransition(
    toPan = 0,
    fromPan = 0,
    direction: -1 | 1 = 1
  ): void {
    const now = performance.now();
    if (now - this.lastScrollCueAt < 340) return;
    this.lastScrollCueAt = now;

    const base = direction > 0 ? 196.0 : 261.63;
    const target = direction > 0 ? 293.66 : 196.0;

    this.triggerVoice({
      freq: base,
      freqEnd: target,
      duration: 0.34,
      gain: 0.12,
      panStart: fromPan,
      panEnd: toPan,
      type: "sine",
      filterHz: 1450,
      wetAmount: 0.52,
      airGrain: true,
    });
  }

  /** Category 5: Orbiting Project Hover with Subtle Pentatonic Pitch Variation */
  public playProjectHover(pan = 0, projectIndex = 0): void {
    const now = performance.now();
    if (now - this.lastHoverAt < 95) return;
    this.lastHoverAt = now;

    const ratio = PENTATONIC_RATIOS[projectIndex % PENTATONIC_RATIOS.length];
    this.triggerVoice({
      freq: 293.66 * ratio,
      duration: 0.11,
      gain: 0.072,
      panStart: pan,
      type: "sine",
      filterHz: 2250,
      wetAmount: 0.3,
      airGrain: true,
    });
  }

  /** Category 6: Enter Focused Project Inspection */
  public playProjectEnter(pan = 0, projectIndex = 0): void {
    const ratio = PENTATONIC_RATIOS[projectIndex % 5];
    const root = 220 * ratio;

    this.triggerVoice({
      freq: root,
      duration: 0.36,
      gain: 0.14,
      panStart: pan,
      panEnd: -0.22,
      type: "triangle",
      filterHz: 2050,
      wetAmount: 0.48,
      airGrain: true,
    });
    this.triggerVoice({
      freq: root * 1.5,
      duration: 0.4,
      gain: 0.11,
      panStart: pan * 0.4,
      panEnd: 0.25,
      type: "sine",
      wetAmount: 0.52,
      delay: 0.045,
    });
    this.triggerVoice({
      freq: root * 2,
      duration: 0.46,
      gain: 0.08,
      panStart: 0,
      type: "sine",
      wetAmount: 0.55,
      delay: 0.095,
    });
  }

  /** Category 7: Directional Stepping Cue */
  public playStep(delta: -1 | 1, pan = 0): void {
    const base = delta > 0 ? 329.63 : 392.0;
    const next = delta > 0 ? 440.0 : 293.66;
    this.triggerVoice({
      freq: base,
      freqEnd: next,
      duration: 0.14,
      gain: 0.11,
      panStart: delta > 0 ? Math.max(-0.5, pan - 0.18) : Math.min(0.5, pan + 0.18),
      panEnd: pan,
      type: "sine",
      filterHz: 2400,
      wetAmount: 0.32,
      airGrain: true,
    });
  }

  /** Category 8: Exit Project Focus Back to Orbit */
  public playProjectExit(): void {
    this.triggerVoice({
      freq: 440,
      freqEnd: 293.66,
      duration: 0.25,
      gain: 0.11,
      panStart: 0.2,
      panEnd: -0.2,
      type: "sine",
      filterHz: 1850,
      wetAmount: 0.42,
    });
  }

  /** Category 9: Confirmation / Control Activation (supports DOM Element or manual pan) */
  public playConfirm(panOrEl: number | HTMLElement | null = 0): void {
    const coord =
      typeof panOrEl === "number"
        ? { pan: panOrEl, attenuation: 1, filterScale: 1 }
        : this.resolveCoord(panOrEl);

    this.triggerVoice({
      freq: 440,
      duration: 0.09,
      gain: 0.09 * coord.attenuation,
      panStart: coord.pan,
      type: "sine",
      filterHz: 2500 * coord.filterScale,
      wetAmount: 0.24,
      airGrain: true,
    });
    this.triggerVoice({
      freq: 587.33,
      duration: 0.14,
      gain: 0.072 * coord.attenuation,
      panStart: coord.pan,
      type: "sine",
      wetAmount: 0.3,
      delay: 0.032,
    });
  }

  /** Category 10: Menu / Modal / Palette Open & Close */
  public playMenuToggle(opening: boolean): void {
    this.triggerVoice({
      freq: opening ? 293.66 : 440,
      freqEnd: opening ? 440 : 261.63,
      duration: 0.16,
      gain: 0.11,
      panStart: opening ? -0.25 : 0.25,
      panEnd: opening ? 0.25 : -0.25,
      type: "triangle",
      filterHz: 2100,
      wetAmount: 0.38,
      airGrain: true,
    });
  }

  /** Category 11: AI Core Standby / Wake */
  public playStandby(sleeping: boolean): void {
    this.triggerVoice({
      freq: sleeping ? 293.66 : 196,
      freqEnd: sleeping ? 130.81 : 392,
      duration: 0.35,
      gain: 0.12,
      panStart: 0,
      type: "sine",
      filterHz: 1600,
      wetAmount: 0.48,
    });
  }

  /** Category 12: Voice Mode State Cues */
  public playVoiceCue(mode: "start" | "match" | "end"): void {
    if (mode === "start") {
      this.triggerVoice({ freq: 349.23, duration: 0.14, gain: 0.11, panStart: -0.15, airGrain: true });
      this.triggerVoice({ freq: 523.25, duration: 0.2, gain: 0.09, panStart: 0.15, delay: 0.06 });
    } else if (mode === "match") {
      this.triggerVoice({ freq: 440, duration: 0.12, gain: 0.11, airGrain: true });
      this.triggerVoice({ freq: 659.25, duration: 0.22, gain: 0.09, delay: 0.05 });
    } else {
      this.triggerVoice({ freq: 392, freqEnd: 261.63, duration: 0.18, gain: 0.09 });
    }
  }

  /** Stereo Spatialization Calibration Sweep (Left -> Center -> Right) */
  public playSpatialTest(): void {
    this.triggerVoice({ freq: 329.63, duration: 0.22, gain: 0.16, panStart: -0.82, wetAmount: 0.32, airGrain: true });
    this.triggerVoice({ freq: 440.0, duration: 0.22, gain: 0.16, panStart: 0, wetAmount: 0.32, airGrain: true, delay: 0.22 });
    this.triggerVoice({ freq: 587.33, duration: 0.28, gain: 0.16, panStart: 0.82, wetAmount: 0.36, airGrain: true, delay: 0.44 });
  }
}

export const spatialAudio = new SpatialAudioEngine();
