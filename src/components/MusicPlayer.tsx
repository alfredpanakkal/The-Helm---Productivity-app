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
          <div className="p-2.5 rounded-xl bg-pink-500/10 text-pink-500">
            <Music4 className="w-5.5 h-5.5" />
          </div>
          <div>
            <h2 className="font-bold text-lg tracking-tight">Focus Soundscape</h2>
            <p className="text-xs text-neutral-400">Procedural audio synthesizer — 100% offline</p>
          </div>
        </div>
        {isPlaying ? (
          <button
            id="music-stop-btn"
            onClick={stopAllAmbient}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 text-red-500 border border-red-500/20 text-xs font-semibold hover:bg-red-500/20 transition-all cursor-pointer"
          >
            <Square className="w-3.5 h-3.5 fill-current" />
            Stop Synth
          </button>
        ) : (
          <span className="text-xs text-neutral-400 flex items-center gap-1.5 font-mono">
            <span className="w-2 h-2 rounded-full bg-neutral-600"></span> IDLE
          </span>
        )}
      </div>

      {/* Preset Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-6">
        <button
          id="music-preset-rain"
          onClick={() => applyPreset('rainyStudy')}
          className={`px-3 py-2.5 rounded-xl border text-xs font-medium transition-all text-center cursor-pointer ${
            volumeSettings.rain > 0 && volumeSettings.noise > 0
              ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400 font-semibold'
              : 'border-neutral-500/10 hover:bg-neutral-500/5'
          }`}
        >
          🌧️ Rainy Cafe
        </button>
        <button
          id="music-preset-forest"
          onClick={() => applyPreset('forestCabin')}
          className={`px-3 py-2.5 rounded-xl border text-xs font-medium transition-all text-center cursor-pointer ${
            volumeSettings.forest > 0
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 font-semibold'
              : 'border-neutral-500/10 hover:bg-neutral-500/5'
          }`}
        >
          🌲 Pine Forest
        </button>
        <button
          id="music-preset-ocean"
          onClick={() => applyPreset('oceanFocus')}
          className={`px-3 py-2.5 rounded-xl border text-xs font-medium transition-all text-center cursor-pointer ${
            volumeSettings.waves > 0
              ? 'bg-sky-500/10 border-sky-500/30 text-sky-400 font-semibold'
              : 'border-neutral-500/10 hover:bg-neutral-500/5'
          }`}
        >
          🌊 Surf Focus
        </button>
        <button
          id="music-preset-brown"
          onClick={() => applyPreset('whiteOut')}
          className={`px-3 py-2.5 rounded-xl border text-xs font-medium transition-all text-center cursor-pointer ${
            volumeSettings.noise > 0 && volumeSettings.rain === 0
              ? 'bg-pink-500/10 border-pink-500/30 text-pink-400 font-semibold'
              : 'border-neutral-500/10 hover:bg-neutral-500/5'
          }`}
        >
          🎚️ Brown Noise
        </button>
      </div>

      {/* Main Mixers */}
      <div className="space-y-4">
        {/* Master Volume */}
        <div className={`p-4 rounded-xl border ${styles.border} bg-neutral-500/5`}>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-sm font-semibold">
              {volumeSettings.master > 0 ? <Volume2 className="w-4 h-4 text-indigo-400" /> : <VolumeX className="w-4 h-4 text-neutral-500" />}
              <span>Master Gain</span>
            </div>
            <span className="text-xs font-mono font-bold text-indigo-400">{volumeSettings.master}%</span>
          </div>
          <input
            id="slider-volume-master"
            type="range"
            min="0"
            max="100"
            value={volumeSettings.master}
            onChange={(e) => handleVolumeChange('master', parseInt(e.target.value))}
            className="w-full accent-indigo-500 cursor-pointer"
          />
        </div>

        {/* 4 Procedural Channels */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Channel 1: Rain */}
          <div className={`p-4 rounded-xl border ${styles.border} transition-colors ${volumeSettings.rain > 0 ? 'bg-[#3b82f6]/5' : ''}`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-sm font-medium">
                <CloudRain className={`w-4 h-4 ${volumeSettings.rain > 0 ? 'text-[#3b82f6]' : 'text-neutral-500'}`} />
                <span>Rain Shower</span>
              </div>
              <span className="text-xs font-mono text-neutral-400">{volumeSettings.rain}%</span>
            </div>
            <input
              id="slider-volume-rain"
              type="range"
              min="0"
              max="100"
              value={volumeSettings.rain}
              onChange={(e) => handleVolumeChange('rain', parseInt(e.target.value))}
              className="w-full accent-[#3b82f6] cursor-pointer"
            />
          </div>

          {/* Channel 2: Forest */}
          <div className={`p-4 rounded-xl border ${styles.border} transition-colors ${volumeSettings.forest > 0 ? 'bg-emerald-500/5' : ''}`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Trees className={`w-4 h-4 ${volumeSettings.forest > 0 ? 'text-emerald-500' : 'text-neutral-500'}`} />
                <span>Woodlands & Birds</span>
              </div>
              <span className="text-xs font-mono text-neutral-400">{volumeSettings.forest}%</span>
            </div>
            <input
              id="slider-volume-forest"
              type="range"
              min="0"
              max="100"
              value={volumeSettings.forest}
              onChange={(e) => handleVolumeChange('forest', parseInt(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
          </div>

          {/* Channel 3: Ocean */}
          <div className={`p-4 rounded-xl border ${styles.border} transition-colors ${volumeSettings.waves > 0 ? 'bg-sky-500/5' : ''}`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Waves className={`w-4 h-4 ${volumeSettings.waves > 0 ? 'text-sky-400' : 'text-neutral-500'}`} />
                <span>Ocean Tides LFO</span>
              </div>
              <span className="text-xs font-mono text-neutral-400">{volumeSettings.waves}%</span>
            </div>
            <input
              id="slider-volume-waves"
              type="range"
              min="0"
              max="100"
              value={volumeSettings.waves}
              onChange={(e) => handleVolumeChange('waves', parseInt(e.target.value))}
              className="w-full accent-sky-400 cursor-pointer"
            />
          </div>

          {/* Channel 4: Brown Noise */}
          <div className={`p-4 rounded-xl border ${styles.border} transition-colors ${volumeSettings.noise > 0 ? 'bg-pink-500/5' : ''}`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Radio className={`w-4 h-4 ${volumeSettings.noise > 0 ? 'text-pink-400' : 'text-neutral-500'}`} />
                <span>Deep Brown Focus</span>
              </div>
              <span className="text-xs font-mono text-neutral-400">{volumeSettings.noise}%</span>
            </div>
            <input
              id="slider-volume-noise"
              type="range"
              min="0"
              max="100"
              value={volumeSettings.noise}
              onChange={(e) => handleVolumeChange('noise', parseInt(e.target.value))}
              className="w-full accent-pink-400 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Reactive Visualizer Waves (pure cosmetic simulation while audio is active) */}
      {isPlaying && (
        <div className="mt-5 flex items-center justify-center gap-1 h-6 select-none opacity-80 overflow-hidden">
          <div className="w-1.5 h-4 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
          <div className="w-1.5 h-6 bg-[#3b82f6] rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></div>
          <div className="w-1.5 h-5 bg-sky-400 rounded-full animate-bounce" style={{ animationDelay: '0.5s' }}></div>
          <div className="w-1.5 h-7 bg-emerald-500/80 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          <div className="w-1.5 h-4 bg-pink-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
          <div className="w-1.5 h-6 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }}></div>
          <div className="w-1.5 h-3 bg-teal-400 rounded-full animate-bounce" style={{ animationDelay: '0.35s' }}></div>
        </div>
      )}
    </div>
  );
}
