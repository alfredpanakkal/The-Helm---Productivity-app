/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  CloudRain, 
  Trees, 
  Waves, 
  Radio, 
  Square,
} from 'lucide-react';
import { AppTheme } from '../types';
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
  const hasAmbientChannel = volumeSettings.rain > 0 || volumeSettings.forest > 0 || volumeSettings.waves > 0 || volumeSettings.noise > 0;
  const [isPlaying, setIsPlaying] = React.useState(() => volumeSettings.master > 0 && hasAmbientChannel);
  const effectiveGain = (volumeSettings.master / 100) * Math.max(
    volumeSettings.rain * 0.0025,
    volumeSettings.forest * 0.002,
    volumeSettings.waves * 0.003,
    volumeSettings.noise * 0.0025
  );
  const waveScale = 0.12 + Math.min(1, effectiveGain / 0.3) * 0.78;



  const handleVolumeChange = (type: 'master' | 'rain' | 'forest' | 'waves' | 'noise', val: number) => {
    setVolumeSettings(prev => ({ ...prev, [type]: val }));
    audioEngine.setVolume(type, val);
    
    // Keep the visualizer and status aligned with the actual ambient channel mix.
    if (type === 'master') {
      setIsPlaying(val > 0 && (volumeSettings.rain > 0 || volumeSettings.forest > 0 || volumeSettings.waves > 0 || volumeSettings.noise > 0));
    } else {
      const next = { ...volumeSettings, [type]: val };
      setIsPlaying(next.master > 0 && (next.rain > 0 || next.forest > 0 || next.waves > 0 || next.noise > 0));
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
          <h2 id="music-player-heading" className="font-bold text-base tracking-tight text-[var(--text-primary)]">Focus soundscapes</h2>
          <p className="text-[10px] text-[var(--text-secondary)]">Sound runs locally in your browser.</p>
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
      <div id="music-player-panel" data-ui="soundscape-mixer" role="region" aria-labelledby="music-player-heading" className="tactile-card p-0">

      {/* Real-time Web Audio Synthesizer Visualizer */}
      <div className="mb-3 sm:mb-4 px-4 pt-4">
        <div className="relative rounded-xl overflow-hidden tactile-progress-track p-1 border-0">
          <div className={`helm-wave-box ${isPlaying ? 'is-playing' : ''}`} style={{ '--helm-wave-scale': waveScale } as React.CSSProperties} aria-hidden="true">
            <svg className="helm-wave wave-back" viewBox="0 0 2400 60" preserveAspectRatio="none">
              <path d="M0 30 C150 5 150 5 300 30 S450 55 600 30 S750 5 900 30 S1050 55 1200 30 M1200 30 C1350 5 1350 5 1500 30 S1650 55 1800 30 S1950 5 2100 30 S2250 55 2400 30" />
            </svg>
            <svg className="helm-wave wave-front" viewBox="0 0 2400 60" preserveAspectRatio="none">
              <path d="M0 30 C150 5 150 5 300 30 S450 55 600 30 S750 5 900 30 S1050 55 1200 30 M1200 30 C1350 5 1350 5 1500 30 S1650 55 1800 30 S1950 5 2100 30 S2250 55 2400 30" />
            </svg>
          </div>
        </div>
      </div>

      {/* Main Mixers */}
      <div className="space-y-2.5">
        {/* Master Volume */}
        <div className="py-3">
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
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
        <div className="grid grid-cols-2 gap-x-0 gap-y-2">
          {/* Channel 1: Rain */}
          <div className={`p-2.5 sm:p-3 tactile-card transition-colors ${volumeSettings.rain > 0 ? 'bg-[var(--input-bg)]' : ''}`}>
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)]">
                <CloudRain className={`w-5 h-5 ${volumeSettings.rain > 0 ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`} />
                <button type="button" aria-label={(volumeSettings.rain > 0 ? "Disable " : "Enable ") + "Rain sound"} aria-pressed={volumeSettings.rain > 0} onClick={() => handleVolumeChange('rain', volumeSettings.rain > 0 ? 0 : 50)} className="rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]">Rain</button>
              </div>
              <span className="text-[10px] font-mono text-[var(--text-secondary)] tabular-nums">{volumeSettings.rain}%</span>
            </div>
            <input
              id="slider-volume-rain"
              aria-label="Rain volume"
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
                <Trees className={`w-5 h-5 ${volumeSettings.forest > 0 ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`} />
                <button type="button" aria-label={(volumeSettings.forest > 0 ? "Disable " : "Enable ") + "Forest sound"} aria-pressed={volumeSettings.forest > 0} onClick={() => handleVolumeChange('forest', volumeSettings.forest > 0 ? 0 : 50)} className="rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]">Forest</button>
              </div>
              <span className="text-[10px] font-mono text-[var(--text-secondary)] tabular-nums">{volumeSettings.forest}%</span>
            </div>
            <input
              id="slider-volume-forest"
              aria-label="Forest volume"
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
                <Waves className={`w-5 h-5 ${volumeSettings.waves > 0 ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`} />
                <button type="button" aria-label={(volumeSettings.waves > 0 ? "Disable " : "Enable ") + "Ocean sound"} aria-pressed={volumeSettings.waves > 0} onClick={() => handleVolumeChange('waves', volumeSettings.waves > 0 ? 0 : 50)} className="rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]">Ocean</button>
              </div>
              <span className="text-[10px] font-mono text-[var(--text-secondary)] tabular-nums">{volumeSettings.waves}%</span>
            </div>
            <input
              id="slider-volume-waves"
              aria-label="Ocean volume"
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
                <Radio className={`w-5 h-5 ${volumeSettings.noise > 0 ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`} />
                <button type="button" aria-label={(volumeSettings.noise > 0 ? "Disable " : "Enable ") + "Brown noise sound"} aria-pressed={volumeSettings.noise > 0} onClick={() => handleVolumeChange('noise', volumeSettings.noise > 0 ? 0 : 50)} className="rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]">Brown noise</button>
              </div>
              <span className="text-[10px] font-mono text-[var(--text-secondary)] tabular-nums">{volumeSettings.noise}%</span>
            </div>
            <input
              id="slider-volume-noise"
              aria-label="Brown noise volume"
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
