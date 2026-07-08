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
  Sparkles,
  Music4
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
    let primaryColor = '#6366f1';
    let reflectionColor = 'rgba(99, 102, 241, 0.15)';

    switch (theme) {
      case 'light':
        primaryColor = '#4f46e5';
        reflectionColor = 'rgba(79, 70, 229, 0.12)';
        break;
      case 'dark':
        primaryColor = '#6366f1';
        reflectionColor = 'rgba(99, 102, 241, 0.15)';
        break;
      case 'amoled':
        primaryColor = '#a855f7';
        reflectionColor = 'rgba(168, 85, 247, 0.15)';
        break;
      case 'ocean':
        primaryColor = '#38bdf8';
        reflectionColor = 'rgba(56, 189, 248, 0.15)';
        break;
      case 'forest':
        primaryColor = '#10b981';
        reflectionColor = 'rgba(16, 185, 129, 0.15)';
        break;
      case 'glass':
        primaryColor = '#f472b6';
        reflectionColor = 'rgba(244, 114, 182, 0.15)';
        break;
    }

    const resizeCanvas = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = (rect?.width || 300) * dpr;
      canvas.height = 70 * dpr;
      canvas.style.width = '100%';
      canvas.style.height = '70px';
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
      animationFrameId = requestAnimationFrame(render);
      time += 0.03;

      const w = canvas.width;
      const h = canvas.height;
      const dpr = window.devicePixelRatio || 1;

      ctx.clearRect(0, 0, w, h);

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

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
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
    <div id="music-player-panel" className={`p-6 rounded-2xl ${styles.cardBg} ${styles.glowEffect}`}>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-pink-500/10 text-pink-600 dark:text-pink-500">
            <Music4 className="w-5.5 h-5.5" />
          </div>
          <div>
            <h2 className="font-bold text-lg tracking-tight">Focus Soundscape</h2>
            <p className="text-xs text-slate-500 dark:text-neutral-400">Procedural audio synthesizer — 100% offline</p>
          </div>
        </div>
        {isPlaying ? (
          <button
            id="music-stop-btn"
            onClick={stopAllAmbient}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 text-red-600 dark:text-red-500 border border-red-500/20 text-xs font-semibold hover:bg-red-500/20 transition-all cursor-pointer"
          >
            <Square className="w-3.5 h-3.5 fill-current" />
            Stop Synth
          </button>
        ) : (
          <span className="text-xs text-slate-500 dark:text-neutral-400 flex items-center gap-1.5 font-mono">
            <span className="w-2 h-2 rounded-full bg-slate-400 dark:bg-neutral-600"></span> IDLE
          </span>
        )}
      </div>

      {/* Real-time Web Audio Synthesizer Visualizer */}
      <div className="mb-6">
        <div className="relative rounded-xl overflow-hidden bg-slate-100/50 dark:bg-black/25 p-2 border border-slate-200 dark:border-neutral-500/5">
          <canvas
            ref={canvasRef}
            className="w-full block"
            style={{ height: '70px' }}
          />
        </div>
      </div>

      {/* Preset Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-6">
        <button
          id="music-preset-rain"
          onClick={() => applyPreset('rainyStudy')}
          className={`px-3 py-2.5 rounded-xl border text-xs font-medium transition-all text-center cursor-pointer ${
            volumeSettings.rain > 0 && volumeSettings.noise > 0
              ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-600 dark:text-indigo-400 font-semibold'
              : 'border-slate-200 dark:border-neutral-500/10 hover:bg-slate-50 dark:hover:bg-neutral-500/5'
          }`}
        >
          🌧️ Rainy Cafe
        </button>
        <button
          id="music-preset-forest"
          onClick={() => applyPreset('forestCabin')}
          className={`px-3 py-2.5 rounded-xl border text-xs font-medium transition-all text-center cursor-pointer ${
            volumeSettings.forest > 0
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-semibold'
              : 'border-slate-200 dark:border-neutral-500/10 hover:bg-slate-50 dark:hover:bg-neutral-500/5'
          }`}
        >
          🌲 Pine Forest
        </button>
        <button
          id="music-preset-ocean"
          onClick={() => applyPreset('oceanFocus')}
          className={`px-3 py-2.5 rounded-xl border text-xs font-medium transition-all text-center cursor-pointer ${
            volumeSettings.waves > 0
              ? 'bg-sky-500/10 border-sky-500/30 text-sky-600 dark:text-sky-400 font-semibold'
              : 'border-slate-200 dark:border-neutral-500/10 hover:bg-slate-50 dark:hover:bg-neutral-500/5'
          }`}
        >
          🌊 Surf Focus
        </button>
        <button
          id="music-preset-brown"
          onClick={() => applyPreset('whiteOut')}
          className={`px-3 py-2.5 rounded-xl border text-xs font-medium transition-all text-center cursor-pointer ${
            volumeSettings.noise > 0 && volumeSettings.rain === 0
              ? 'bg-pink-500/10 border-pink-500/30 text-pink-600 dark:text-pink-400 font-semibold'
              : 'border-slate-200 dark:border-neutral-500/10 hover:bg-slate-50 dark:hover:bg-neutral-500/5'
          }`}
        >
          🎚️ Brown Noise
        </button>
      </div>

      {/* Main Mixers */}
      <div className="space-y-4">
        {/* Master Volume */}
        <div className={`p-4 rounded-xl border ${styles.border} bg-slate-500/5`}>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-sm font-semibold">
              {volumeSettings.master > 0 ? <Volume2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
              <span>Master Gain</span>
            </div>
            <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">{volumeSettings.master}%</span>
          </div>
          <input
            id="slider-volume-master"
            type="range"
            min="0"
            max="100"
            value={volumeSettings.master}
            onChange={(e) => handleVolumeChange('master', parseInt(e.target.value))}
            className="w-full accent-indigo-600 dark:accent-indigo-500 cursor-pointer"
          />
        </div>

        {/* 4 Procedural Channels */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Channel 1: Rain */}
          <div className={`p-4 rounded-xl border ${styles.border} transition-colors ${volumeSettings.rain > 0 ? 'bg-blue-500/10' : ''}`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-sm font-medium">
                <CloudRain className={`w-4 h-4 ${volumeSettings.rain > 0 ? 'text-blue-600 dark:text-[#3b82f6]' : 'text-slate-500'}`} />
                <span>Rain Shower</span>
              </div>
              <span className="text-xs font-mono text-slate-500 dark:text-neutral-400 tabular-nums">{volumeSettings.rain}%</span>
            </div>
            <input
              id="slider-volume-rain"
              type="range"
              min="0"
              max="100"
              value={volumeSettings.rain}
              onChange={(e) => handleVolumeChange('rain', parseInt(e.target.value))}
              className="w-full accent-blue-600 dark:accent-[#3b82f6] cursor-pointer"
            />
          </div>

          {/* Channel 2: Forest */}
          <div className={`p-4 rounded-xl border ${styles.border} transition-colors ${volumeSettings.forest > 0 ? 'bg-emerald-500/10' : ''}`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Trees className={`w-4 h-4 ${volumeSettings.forest > 0 ? 'text-emerald-600 dark:text-emerald-500' : 'text-slate-500'}`} />
                <span>Woodlands & Birds</span>
              </div>
              <span className="text-xs font-mono text-slate-500 dark:text-neutral-400 tabular-nums">{volumeSettings.forest}%</span>
            </div>
            <input
              id="slider-volume-forest"
              type="range"
              min="0"
              max="100"
              value={volumeSettings.forest}
              onChange={(e) => handleVolumeChange('forest', parseInt(e.target.value))}
              className="w-full accent-emerald-600 dark:accent-emerald-500 cursor-pointer"
            />
          </div>

          {/* Channel 3: Ocean */}
          <div className={`p-4 rounded-xl border ${styles.border} transition-colors ${volumeSettings.waves > 0 ? 'bg-sky-500/10' : ''}`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Waves className={`w-4 h-4 ${volumeSettings.waves > 0 ? 'text-sky-600 dark:text-sky-400' : 'text-slate-500'}`} />
                <span>Ocean Tides LFO</span>
              </div>
              <span className="text-xs font-mono text-slate-500 dark:text-neutral-400 tabular-nums">{volumeSettings.waves}%</span>
            </div>
            <input
              id="slider-volume-waves"
              type="range"
              min="0"
              max="100"
              value={volumeSettings.waves}
              onChange={(e) => handleVolumeChange('waves', parseInt(e.target.value))}
              className="w-full accent-sky-600 dark:accent-sky-400 cursor-pointer"
            />
          </div>

          {/* Channel 4: Brown Noise */}
          <div className={`p-4 rounded-xl border ${styles.border} transition-colors ${volumeSettings.noise > 0 ? 'bg-pink-500/10' : ''}`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Radio className={`w-4 h-4 ${volumeSettings.noise > 0 ? 'text-pink-600 dark:text-pink-400' : 'text-slate-500'}`} />
                <span>Deep Brown Focus</span>
              </div>
              <span className="text-xs font-mono text-slate-500 dark:text-neutral-400 tabular-nums">{volumeSettings.noise}%</span>
            </div>
            <input
              id="slider-volume-noise"
              type="range"
              min="0"
              max="100"
              value={volumeSettings.noise}
              onChange={(e) => handleVolumeChange('noise', parseInt(e.target.value))}
              className="w-full accent-pink-600 dark:accent-pink-400 cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
