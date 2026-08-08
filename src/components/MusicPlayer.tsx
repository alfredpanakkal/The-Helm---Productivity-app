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
    <div id="music-player-panel" className="tactile-card p-4 sm:p-5">
      <div className="flex items-center justify-between mb-3 sm:mb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-full tactile-card bg-[#eef1f6] text-pink-600">
            <Music4 className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-bold text-base tracking-tight text-slate-800">Focus Soundscape</h2>
            <p className="text-[10px] text-slate-500">Procedural synthesizer — 100% offline</p>
          </div>
        </div>
        {isPlaying ? (
          <button
            id="music-stop-btn"
            onClick={stopAllAmbient}
            className="flex items-center gap-1.5 px-3 py-1 tactile-btn text-red-600 text-xs font-semibold cursor-pointer"
          >
            <Square className="w-3 h-3 fill-current" />
            Stop Synth
          </button>
        ) : (
          <span className="text-[10px] sm:text-xs text-slate-500 flex items-center gap-1.5 font-mono">
            <span className="w-2 h-2 rounded-full bg-slate-400"></span> IDLE
          </span>
        )}
      </div>

      {/* Real-time Web Audio Synthesizer Visualizer */}
      <div className="mb-3 sm:mb-4">
        <div className="relative rounded-xl overflow-hidden tactile-progress-track p-1 border-0">
          <canvas
            ref={canvasRef}
            className="w-full block"
            style={{ height: '48px' }}
          />
        </div>
      </div>

      {/* Preset Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3 sm:mb-4">
        <button
          id="music-preset-rain"
          onClick={() => applyPreset('rainyStudy')}
          className={`px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer transition-all ${
            volumeSettings.rain > 0 && volumeSettings.noise > 0
              ? 'tactile-btn-pressed text-blue-600 bg-[#e4e8f0]'
              : 'tactile-btn text-slate-700'
          }`}
        >
          🌧️ Rainy Cafe
        </button>
        <button
          id="music-preset-forest"
          onClick={() => applyPreset('forestCabin')}
          className={`px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer transition-all ${
            volumeSettings.forest > 0
              ? 'tactile-btn-pressed text-emerald-600 bg-[#e4e8f0]'
              : 'tactile-btn text-slate-700'
          }`}
        >
          🌲 Pine Forest
        </button>
        <button
          id="music-preset-ocean"
          onClick={() => applyPreset('oceanFocus')}
          className={`px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer transition-all ${
            volumeSettings.waves > 0
              ? 'tactile-btn-pressed text-sky-600 bg-[#e4e8f0]'
              : 'tactile-btn text-slate-700'
          }`}
        >
          🌊 Surf Focus
        </button>
        <button
          id="music-preset-brown"
          onClick={() => applyPreset('whiteOut')}
          className={`px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer transition-all ${
            volumeSettings.noise > 0 && volumeSettings.rain === 0
              ? 'tactile-btn-pressed text-pink-600 bg-[#e4e8f0]'
              : 'tactile-btn text-slate-700'
          }`}
        >
          🎚️ Brown Noise
        </button>
      </div>

      {/* Main Mixers */}
      <div className="space-y-2.5">
        {/* Master Volume */}
        <div className="p-2.5 sm:p-3 tactile-card bg-[#eef1f6]">
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
              {volumeSettings.master > 0 ? <Volume2 className="w-3.5 h-3.5 text-blue-600" /> : <VolumeX className="w-3.5 h-3.5 text-slate-400" />}
              <span>Master Gain</span>
            </div>
            <span className="text-[11px] font-mono font-bold text-blue-600 tabular-nums">{volumeSettings.master}%</span>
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
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5">
          {/* Channel 1: Rain */}
          <div className={`p-2.5 sm:p-3 tactile-card transition-colors ${volumeSettings.rain > 0 ? 'bg-[#e4e8f0]' : ''}`}>
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-800">
                <CloudRain className={`w-3.5 h-3.5 ${volumeSettings.rain > 0 ? 'text-blue-600' : 'text-slate-400'}`} />
                <span>Rain Shower</span>
              </div>
              <span className="text-[10px] font-mono text-slate-500 tabular-nums">{volumeSettings.rain}%</span>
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
          <div className={`p-2.5 sm:p-3 tactile-card transition-colors ${volumeSettings.forest > 0 ? 'bg-[#e4e8f0]' : ''}`}>
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-800">
                <Trees className={`w-3.5 h-3.5 ${volumeSettings.forest > 0 ? 'text-emerald-600' : 'text-slate-400'}`} />
                <span>Woodlands</span>
              </div>
              <span className="text-[10px] font-mono text-slate-500 tabular-nums">{volumeSettings.forest}%</span>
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
          <div className={`p-2.5 sm:p-3 tactile-card transition-colors ${volumeSettings.waves > 0 ? 'bg-[#e4e8f0]' : ''}`}>
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-800">
                <Waves className={`w-3.5 h-3.5 ${volumeSettings.waves > 0 ? 'text-sky-600' : 'text-slate-400'}`} />
                <span>Ocean Tides</span>
              </div>
              <span className="text-[10px] font-mono text-slate-500 tabular-nums">{volumeSettings.waves}%</span>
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
          <div className={`p-2.5 sm:p-3 tactile-card transition-colors ${volumeSettings.noise > 0 ? 'bg-[#e4e8f0]' : ''}`}>
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-800">
                <Radio className={`w-3.5 h-3.5 ${volumeSettings.noise > 0 ? 'text-pink-600' : 'text-slate-400'}`} />
                <span>Brown Noise</span>
              </div>
              <span className="text-[10px] font-mono text-slate-500 tabular-nums">{volumeSettings.noise}%</span>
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
  );
}
