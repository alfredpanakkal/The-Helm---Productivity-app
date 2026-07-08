/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

class ProceduralAudioEngine {
  private ctx: AudioContext | null = null;
  private isInitialized = false;
  private analyser: AnalyserNode | null = null;

  // Sound sources
  private rainNode: AudioBufferSourceNode | null = null;
  private rainGain: GainNode | null = null;

  private forestNode: AudioBufferSourceNode | null = null;
  private forestGain: GainNode | null = null;
  private birdTimer: number | null = null;

  private oceanNode: AudioBufferSourceNode | null = null;
  private oceanGain: GainNode | null = null;
  private oceanLfo: OscillatorNode | null = null;

  private noiseNode: AudioBufferSourceNode | null = null;
  private noiseGain: GainNode | null = null;

  // Master and UI volume control
  private masterGain: GainNode | null = null;

  // Pre-compiled noise buffers
  private pinkNoiseBuffer: AudioBuffer | null = null;
  private brownNoiseBuffer: AudioBuffer | null = null;
  private whiteNoiseBuffer: AudioBuffer | null = null;

  private volumeSettings = {
    master: 0.8,
    rain: 0.0,
    forest: 0.0,
    waves: 0.0,
    noise: 0.0,
  };

  constructor() {
    // Initialized lazily to avoid browser autoplays blocking
  }

  init() {
    if (this.isInitialized) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.volumeSettings.master, this.ctx.currentTime);
      
      // Setup real-time frequency analyser
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64; // Gives 32 frequency bin bars for elegant visualization
      
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      this.compileBuffers();
      this.isInitialized = true;
    } catch (e) {
      console.error('Failed to initialize AudioContext', e);
    }
  }

  getAnalyser() {
    this.init();
    return this.analyser;
  }

  private compileBuffers() {
    if (!this.ctx) return;
    const sampleRate = this.ctx.sampleRate;
    const duration = 4; // 4 seconds of looping noise
    const bufferSize = sampleRate * duration;

    // 1. White Noise Buffer
    this.whiteNoiseBuffer = this.ctx.createBuffer(1, bufferSize, sampleRate);
    const whiteData = this.whiteNoiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      whiteData[i] = Math.random() * 2 - 1;
    }

    // 2. Pink Noise Buffer (using Voss-McCartney algorithm)
    this.pinkNoiseBuffer = this.ctx.createBuffer(1, bufferSize, sampleRate);
    const pinkData = this.pinkNoiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      pinkData[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      pinkData[i] *= 0.11; // scaling factor
      b6 = white * 0.115926;
    }

    // 3. Brown Noise Buffer (integrated white noise)
    this.brownNoiseBuffer = this.ctx.createBuffer(1, bufferSize, sampleRate);
    const brownData = this.brownNoiseBuffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      brownData[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = brownData[i];
      brownData[i] *= 3.5; // restore level
    }
  }

  // Set individual volumes
  setVolume(type: 'master' | 'rain' | 'forest' | 'waves' | 'noise', val: number) {
    this.init();
    if (!this.ctx || !this.masterGain) return;

    this.volumeSettings[type] = val / 100;

    if (type === 'master') {
      this.masterGain.gain.setValueAtTime(this.volumeSettings.master, this.ctx.currentTime);
      return;
    }

    // Dynamic node adjustments
    if (type === 'rain') {
      if (val > 0) {
        this.startRain();
        this.rainGain?.gain.setTargetAtTime(this.volumeSettings.rain * 0.25, this.ctx.currentTime, 0.5);
      } else {
        this.stopRain();
      }
    } else if (type === 'forest') {
      if (val > 0) {
        this.startForest();
        this.forestGain?.gain.setTargetAtTime(this.volumeSettings.forest * 0.2, this.ctx.currentTime, 0.5);
      } else {
        this.stopForest();
      }
    } else if (type === 'waves') {
      if (val > 0) {
        this.startOcean();
        this.oceanGain?.gain.setTargetAtTime(this.volumeSettings.waves * 0.3, this.ctx.currentTime, 0.5);
      } else {
        this.stopOcean();
      }
    } else if (type === 'noise') {
      if (val > 0) {
        this.startNoise();
        this.noiseGain?.gain.setTargetAtTime(this.volumeSettings.noise * 0.25, this.ctx.currentTime, 0.5);
      } else {
        this.stopNoise();
      }
    }
  }

  // Procedural rain sound: Pink noise + BiquadFilter (lowpass)
  private startRain() {
    if (this.rainNode || !this.ctx || !this.masterGain || !this.pinkNoiseBuffer) return;

    const source = this.ctx.createBufferSource();
    source.buffer = this.pinkNoiseBuffer;
    source.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, this.ctx.currentTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, this.ctx.currentTime);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    source.start(0);
    this.rainNode = source;
    this.rainGain = gain;
  }

  private stopRain() {
    if (this.rainNode) {
      try { this.rainNode.stop(); } catch (e) {}
      this.rainNode = null;
      this.rainGain = null;
    }
  }

  // Procedural forest sound: Brown noise + Highpass filter + randomized synthetic bird chirps
  private startForest() {
    if (this.forestNode || !this.ctx || !this.masterGain || !this.brownNoiseBuffer) return;

    // Background leaves rustle
    const source = this.ctx.createBufferSource();
    source.buffer = this.brownNoiseBuffer;
    source.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(400, this.ctx.currentTime);
    filter.Q.setValueAtTime(0.5, this.ctx.currentTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, this.ctx.currentTime);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    source.start(0);
    this.forestNode = source;
    this.forestGain = gain;

    // Start bird scheduler
    this.scheduleBirdChirps();
  }

  private scheduleBirdChirps() {
    if (this.birdTimer) return;

    const chirp = () => {
      if (!this.forestNode || !this.ctx || !this.masterGain) return;
      
      // Synth a bird chirp
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';

      // Sweep frequency quickly from high to higher
      const now = this.ctx.currentTime;
      const startFreq = 2000 + Math.random() * 1000;
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(startFreq + 1200, now + 0.15);

      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(this.volumeSettings.forest * 0.12, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.16);

      // Repeat at randomized intervals
      const nextDelay = 3000 + Math.random() * 8000;
      this.birdTimer = window.setTimeout(chirp, nextDelay);
    };

    const initialDelay = 1000 + Math.random() * 3000;
    this.birdTimer = window.setTimeout(chirp, initialDelay);
  }

  private stopForest() {
    if (this.birdTimer) {
      clearTimeout(this.birdTimer);
      this.birdTimer = null;
    }
    if (this.forestNode) {
      try { this.forestNode.stop(); } catch (e) {}
      this.forestNode = null;
      this.forestGain = null;
    }
  }

  // Procedural Ocean Waves: Brown Noise modulated by a slow LFO (Oscillator at 0.08Hz)
  private startOcean() {
    if (this.oceanNode || !this.ctx || !this.masterGain || !this.brownNoiseBuffer) return;

    const source = this.ctx.createBufferSource();
    source.buffer = this.brownNoiseBuffer;
    source.loop = true;

    // Wave filter
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(300, this.ctx.currentTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, this.ctx.currentTime);

    // LFO to sweep volume slowly like waves
    const lfo = this.ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.08, this.ctx.currentTime); // wave period about 12 seconds

    const lfoGain = this.ctx.createGain();
    lfoGain.gain.setValueAtTime(0.12, this.ctx.currentTime); // depth of volume sweeps

    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain); // Modulate the wave master volume

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    lfo.start(0);
    source.start(0);

    this.oceanNode = source;
    this.oceanGain = gain;
    this.oceanLfo = lfo;
  }

  private stopOcean() {
    if (this.oceanLfo) {
      try { this.oceanLfo.stop(); } catch (e) {}
      this.oceanLfo = null;
    }
    if (this.oceanNode) {
      try { this.oceanNode.stop(); } catch (e) {}
      this.oceanNode = null;
      this.oceanGain = null;
    }
  }

  // Safe White/Brown Noise focus
  private startNoise() {
    if (this.noiseNode || !this.ctx || !this.masterGain || !this.brownNoiseBuffer) return;

    const source = this.ctx.createBufferSource();
    source.buffer = this.brownNoiseBuffer; // brown noise is smoother for deep focus
    source.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(450, this.ctx.currentTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, this.ctx.currentTime);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    source.start(0);
    this.noiseNode = source;
    this.noiseGain = gain;
  }

  private stopNoise() {
    if (this.noiseNode) {
      try { this.noiseNode.stop(); } catch (e) {}
      this.noiseNode = null;
      this.noiseGain = null;
    }
  }

  // Play chime or warning sound effects
  playAlert(preset: 'bell' | 'digital' | 'analog' | 'click' | 'none') {
    this.init();
    if (preset === 'none' || !this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;

    if (preset === 'bell') {
      // Warm resonant Tibetan-style singing bell
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(440, now); // A4 fundamental

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(880, now); // Overtone octave
      
      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(0.6, now + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 2.5); // long resonance

      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(this.masterGain);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 2.6);
      osc2.stop(now + 2.6);
    } else if (preset === 'digital') {
      // Modern electronic double chime
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.12); // E5

      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(0.4, now + 0.02);
      gainNode.gain.setValueAtTime(0.4, now + 0.12);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

      osc.connect(gainNode);
      gainNode.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.6);
    } else if (preset === 'analog') {
      // Vintage square chime
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(329.63, now); // E4

      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(0.2, now + 0.03);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

      osc.connect(gainNode);
      gainNode.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.5);
    } else if (preset === 'click') {
      // Very short ticking feedback
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(1000, now);

      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(0.15, now + 0.002);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

      osc.connect(gainNode);
      gainNode.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.04);
    }
  }

  // Clean shutdown
  stopAll() {
    this.stopRain();
    this.stopForest();
    this.stopOcean();
    this.stopNoise();
  }
}

// Global Singleton for easy reference
export const audioEngine = new ProceduralAudioEngine();
