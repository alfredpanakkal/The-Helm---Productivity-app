/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Volume2, 
  VolumeX, 
  CloudRain, 
  Trees, 
  Waves, 
  Radio, 
  Play, 
  Square,
  Sparkles
} from 'lucide-react';
import { AppTheme } from '../types';
import { THEME_MAP } from '../utils/themeUtils';
import { audioEngine } from '../utils/AudioEngine';

interface MusicPlayerProps {
  theme: AppTheme;
  volumeSettings: {
    master: number;
    rain: number;
    forest: number;
    waves: number;
    noise: number;
  };
  setVolumeSettings: React.Dispatch<React.SetStateAction<{
    master: number;
    rain: number;
    forest: number;
    waves: number;
    noise: number;
  }>>;
}

export default function MusicPlayer({ theme, volumeSettings, setVolumeSettings }: MusicPlayerProps) {
  const styles = THEME_MAP[theme];
  const [isPlaying, setIsPlaying] = React.useState(false);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  // Real-time Canvas visualization loop
  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    const analyser = audioEngine.getAnalyser();
    const bufferLength = analyser ? analyser.frequencyBinCount : 32;
    const dataArray = new Uint8Array(bufferLength);

    // Track smoothed values for each bar to avoid jitter and animate decay smoothly
    const barCount = 32;
    const smoothedHeights = new Float32Array(barCount).fill(2);

    // Pick visualizer colors according to the active user theme
    let primaryColor = '#18181b';
    let reflectionColor = 'rgba(24, 24, 27, 0.15)';

    if (theme === 'dark' || theme === 'amoled' || theme === 'indigo') {
      primaryColor = '#fafafa';
      reflectionColor = 'rgba(250, 250, 250, 0.15)';
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const drawStaticFallback = () => {
      const w = canvas.width;
      const h = canvas.height;
      const dpr = window.devicePixelRatio || 1;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = primaryColor;
      const baseline = h * 0.58;
      const gap = 2.5 * dpr;
      const barWidth = (w / barCount) - gap;

      for (let i = 0; i < barCount; i++) {
        const envelope = 0.16 + 0.34 * (0.5 + 0.5 * Math.sin(i * 0.48));
        const barHeight = Math.max(2 * dpr, h * envelope);
        const x = i * (barWidth + gap) + gap / 2;
        ctx.fillRect(x, baseline - barHeight, barWidth, barHeight);
      }
    };

    const resizeCanvas = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = (rect?.width || 300) * dpr;
      canvas.height = 70 * dpr;
      canvas.style.width = '100%';
      canvas.style.height = '70px';

      if (!isPlaying || prefersReducedMotion || document.hidden) {
        drawStaticFallback();
      }
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const resizeObserver = new ResizeObserver(() => {
      resizeCanvas();
    });
    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    let time = 0;

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      const dpr = window.devicePixelRatio || 1;

      if (!isPlaying || prefersReducedMotion || document.hidden) {
        drawStaticFallback();
        return;
      }

      ctx.clearRect(0, 0, w, h);
      animationFrameId = requestAnimationFrame(render);
      time += 0.03;

      // Check if sound is active
      let hasSound = false;
      if (isPlaying && analyser) {
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        if (sum > 5) {
          hasSound = true;
        }
      }

      const barWidth = (w / barCount) - (2.5 * dpr);
      const gap = 2.5 * dpr;
      const midY = h * 0.58; // Midpoint line for reflection splitting

      for (let i = 0; i < barCount; i++) {
        let targetHeight = 2 * dpr;

        if (hasSound) {
          // Map frequency bins symmetrically or left-to-right
          // We use lower frequencies on the left, scaling up to mids/highs on the right
          const dataIndex = Math.floor((i / barCount) * (bufferLength * 0.65));
          const val = dataArray[dataIndex] || 0;
          const maxPossibleHeight = h * 0.52;
          targetHeight = Math.max(2 * dpr, (val / 255) * maxPossibleHeight);
        } else {
          // Soothing ambient breathing wave when idle
          const idleWave = Math.sin(time * 1.5 + i * 0.35) * 3.5 * dpr;
          targetHeight = Math.max(1.5 * dpr, 4 * dpr + idleWave);
        }

        // Smoothen height transformations to avoid jarring snaps
        if (targetHeight > smoothedHeights[i]) {
          smoothedHeights[i] += (targetHeight - smoothedHeights[i]) * 0.4; // Snappy growth
        } else {
          smoothedHeights[i] += (targetHeight - smoothedHeights[i]) * 0.12; // Silky decay
        }

        const x = i * (barWidth + gap) + gap / 2;
        const mainBarHeight = smoothedHeights[i];
        const radius = Math.min(barWidth / 2, 2.5 * dpr);

        // 1. Draw Main Upward Bar
        ctx.fillStyle = primaryColor;
        ctx.beginPath();
        if ((ctx as any).roundRect) {
          (ctx as any).roundRect(x, midY - mainBarHeight, barWidth, mainBarHeight, [radius, radius, 0, 0]);
        } else {
          ctx.rect(x, midY - mainBarHeight, barWidth, mainBarHeight);
        }
        ctx.fill();

        // 2. Draw Faded Symmetrical Mirror Reflection Bar
        ctx.fillStyle = reflectionColor;
        ctx.beginPath();
        const reflectionHeight = mainBarHeight * 0.5; // Reflection is 50% scale
        if ((ctx as any).roundRect) {
          (ctx as any).roundRect(x, midY + (2.5 * dpr), barWidth, reflectionHeight, [0, 0, radius, radius]);
        } else {
          ctx.rect(x, midY + (2.5 * dpr), barWidth, reflectionHeight);
        }
        ctx.fill();
      }
    };

    const handleVisibilityChange = () => {
      if (!document.hidden && isPlaying && !prefersReducedMotion) {
        render();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    render();

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('resize', resizeCanvas);
      resizeObserver.disconnect();
    };
  }, [isPlaying, theme]);

  const handleVolumeChange = (type: 'master' | 'rain' | 'forest' | 'waves' | 'noise', val: number) => {
    setVolumeSettings(prev => ({ ...prev, [type]: val }));
    audioEngine.setVolume(type, val);
    
    // Auto-enable isPlaying if any atmospheric sound is turned on
    if (type !== 'master' && val > 0) {
      setIsPlaying(true);
    }
  };

  const stopAllAmbient = () => {
    audioEngine.stopAll();
    setIsPlaying(false);
    setVolumeSettings(prev => ({
      ...prev,
      rain: 0,
      forest: 0,
      waves: 0,
      noise: 0
    }));
  };

  const applyPreset = (preset: 'rainyStudy' | 'forestCabin' | 'oceanFocus' | 'whiteOut' | 'pure') => {
    // Force sound initialization
    audioEngine.init();
    setIsPlaying(true);

    let rain = 0;
    let forest = 0;
    let waves = 0;
    let noise = 0;

    switch (preset) {
      case 'rainyStudy':
        rain = 60;
        noise = 20;
        break;
      case 'forestCabin':
        forest = 70;
        rain = 25;
        break;
      case 'oceanFocus':
        waves = 65;
        noise = 15;
        break;
      case 'whiteOut':
        noise = 65;
        break;
      case 'pure':
        rain = 0;
        forest = 0;
        waves = 0;
        noise = 0;
        setIsPlaying(false);
        break;
    }

    setVolumeSettings(prev => ({
      ...prev,
      rain,
      forest,
      waves,
      noise
    }));

    audioEngine.setVolume('rain', rain);
    audioEngine.setVolume('forest', forest);
    audioEngine.setVolume('waves', waves);
    audioEngine.setVolume('noise', noise);
  };

  return (
    <>
      <div className="mb-3 sm:mb-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 id="music-player-heading" className="font-bold text-base tracking-tight text-[var(--text-primary)]">Focus Soundscape</h2>
          <p className="text-[10px] text-[var(--text-secondary)]">Procedural synthesizer — 100% offline</p>
        </div>
        {isPlaying ? (
          <button
            id="music-stop-btn"
            onClick={stopAllAmbient}
            className="flex min-h-[44px] items-center gap-1.5 px-3 py-1 tactile-btn text-[var(--text-primary)] text-xs font-semibold cursor-pointer border border-[var(--input-border)]"
          >
            <Square className="w-3 h-3 fill-current" />
            Stop Synth
          </button>
        ) : (
          <span className="text-[10px] sm:text-xs text-[var(--text-secondary)] flex items-center gap-1.5 font-mono">
            <span className="w-2 h-2 rounded-full bg-[var(--text-secondary)]"></span> IDLE
          </span>
        )}
      </div>
      <div id="music-player-panel" role="region" aria-labelledby="music-player-heading" className="tactile-card p-4 sm:p-5">

      {/* Real-time Web Audio Synthesizer Visualizer */}
      <div className="mb-3 sm:mb-4">
        <div className="relative rounded-xl overflow-hidden tactile-progress-track p-1 border-0">
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="w-full block"
            style={{ height: '70px' }}
          />
        </div>
      </div>

      {/* Preset Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3 sm:mb-4">
        <button
          id="music-preset-rain"
          type="button"
          aria-pressed={volumeSettings.rain > 0 && volumeSettings.noise > 0}
          onClick={() => applyPreset('rainyStudy')}
          className={`min-h-10 px-3 text-sm font-medium cursor-pointer transition-colors inline-flex items-center justify-center gap-2 ${
            volumeSettings.rain > 0 && volumeSettings.noise > 0
              ? 'tactile-btn-pressed text-[var(--text-primary)] bg-[var(--input-bg)]'
              : 'tactile-btn text-[var(--text-secondary)]'
          }`}
        >
          <CloudRain className="w-4 h-4" aria-hidden="true" /> Rain
        </button>
        <button
          id="music-preset-forest"
          type="button"
          aria-pressed={volumeSettings.forest > 0}
          onClick={() => applyPreset('forestCabin')}
          className={`min-h-10 px-3 text-sm font-medium cursor-pointer transition-colors inline-flex items-center justify-center gap-2 ${
            volumeSettings.forest > 0
              ? 'tactile-btn-pressed text-[var(--text-primary)] bg-[var(--input-bg)]'
              : 'tactile-btn text-[var(--text-secondary)]'
          }`}
        >
          <Trees className="w-4 h-4" aria-hidden="true" /> Forest
        </button>
        <button
          id="music-preset-ocean"
          type="button"
          aria-pressed={volumeSettings.waves > 0}
          onClick={() => applyPreset('oceanFocus')}
          className={`min-h-10 px-3 text-sm font-medium cursor-pointer transition-colors inline-flex items-center justify-center gap-2 ${
            volumeSettings.waves > 0
              ? 'tactile-btn-pressed text-[var(--text-primary)] bg-[var(--input-bg)]'
              : 'tactile-btn text-[var(--text-secondary)]'
          }`}
        >
          <Waves className="w-4 h-4" aria-hidden="true" /> Ocean
        </button>
        <button
          id="music-preset-brown"
          type="button"
          aria-pressed={volumeSettings.noise > 0 && volumeSettings.rain === 0}
          onClick={() => applyPreset('whiteOut')}
          className={`min-h-10 px-3 text-sm font-medium cursor-pointer transition-colors inline-flex items-center justify-center gap-2 ${
            volumeSettings.noise > 0 && volumeSettings.rain === 0
              ? 'tactile-btn-pressed text-[var(--text-primary)] bg-[var(--input-bg)]'
              : 'tactile-btn text-[var(--text-secondary)]'
          }`}
        >
          <Radio className="w-4 h-4" aria-hidden="true" /> Brown noise
        </button>
      </div>

      {/* Main Mixers */}
      <div className="space-y-2.5">
        {/* Master Volume */}
        <div className="p-2.5 sm:p-3 tactile-card bg-[var(--input-bg)]">
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
              {volumeSettings.master > 0 ? <Volume2 className="w-3.5 h-3.5 text-[var(--text-primary)]" /> : <VolumeX className="w-3.5 h-3.5 text-[var(--text-secondary)]" />}
              <label htmlFor="slider-volume-master" className="cursor-pointer">Master volume</label>
            </div>
            <span className="text-[11px] font-mono font-bold text-[var(--text-primary)] tabular-nums">{volumeSettings.master}%</span>
          </div>
          <input
            id="slider-volume-master"
            type="range"
            min="0"
            max="100"
            value={volumeSettings.master}
            onChange={(e) => handleVolumeChange('master', parseInt(e.target.value))}
            className="w-full cursor-pointer"
          />
        </div>

        {/* 4 Procedural Channels */}
        <div className="grid grid-cols-2 gap-2">
          {/* Channel 1: Rain */}
          <div className={`p-2.5 sm:p-3 tactile-card transition-colors ${volumeSettings.rain > 0 ? 'bg-[var(--input-bg)]' : ''}`}>
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)]">
                <CloudRain className={`w-3.5 h-3.5 ${volumeSettings.rain > 0 ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`} />
                <label htmlFor="slider-volume-rain" className="cursor-pointer">Rain</label>
              </div>
              <span className="text-[10px] font-mono text-[var(--text-secondary)] tabular-nums">{volumeSettings.rain}%</span>
            </div>
            <input
              id="slider-volume-rain"
              type="range"
              min="0"
              max="100"
              value={volumeSettings.rain}
              onChange={(e) => handleVolumeChange('rain', parseInt(e.target.value))}
              className="w-full cursor-pointer"
            />
          </div>

          {/* Channel 2: Forest */}
          <div className={`p-2.5 sm:p-3 tactile-card transition-colors ${volumeSettings.forest > 0 ? 'bg-[var(--input-bg)]' : ''}`}>
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)]">
                <Trees className={`w-3.5 h-3.5 ${volumeSettings.forest > 0 ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`} />
                <label htmlFor="slider-volume-forest" className="cursor-pointer">Forest</label>
              </div>
              <span className="text-[10px] font-mono text-[var(--text-secondary)] tabular-nums">{volumeSettings.forest}%</span>
            </div>
            <input
              id="slider-volume-forest"
              type="range"
              min="0"
              max="100"
              value={volumeSettings.forest}
              onChange={(e) => handleVolumeChange('forest', parseInt(e.target.value))}
              className="w-full cursor-pointer"
            />
          </div>

          {/* Channel 3: Ocean */}
          <div className={`p-2.5 sm:p-3 tactile-card transition-colors ${volumeSettings.waves > 0 ? 'bg-[var(--input-bg)]' : ''}`}>
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)]">
                <Waves className={`w-3.5 h-3.5 ${volumeSettings.waves > 0 ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`} />
                <label htmlFor="slider-volume-waves" className="cursor-pointer">Ocean</label>
              </div>
              <span className="text-[10px] font-mono text-[var(--text-secondary)] tabular-nums">{volumeSettings.waves}%</span>
            </div>
            <input
              id="slider-volume-waves"
              type="range"
              min="0"
              max="100"
              value={volumeSettings.waves}
              onChange={(e) => handleVolumeChange('waves', parseInt(e.target.value))}
              className="w-full cursor-pointer"
            />
          </div>

          {/* Channel 4: Brown Noise */}
          <div className={`p-2.5 sm:p-3 tactile-card transition-colors ${volumeSettings.noise > 0 ? 'bg-[var(--input-bg)]' : ''}`}>
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)]">
                <Radio className={`w-3.5 h-3.5 ${volumeSettings.noise > 0 ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`} />
                <label htmlFor="slider-volume-noise" className="cursor-pointer">Brown noise</label>
              </div>
              <span className="text-[10px] font-mono text-[var(--text-secondary)] tabular-nums">{volumeSettings.noise}%</span>
            </div>
            <input
              id="slider-volume-noise"
              type="range"
              min="0"
              max="100"
              value={volumeSettings.noise}
              onChange={(e) => handleVolumeChange('noise', parseInt(e.target.value))}
              className="w-full cursor-pointer"
            />
          </div>
        </div>
      </div>
      </div>
    </>
  );
}
