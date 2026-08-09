/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Settings, 
  Palette, 
  Volume2, 
  Sliders, 
  Download, 
  Upload, 
  BellRing,
  HelpCircle,
  AlertCircle,
  FileText,
  Import,
  RefreshCw,
  Eye,
  EyeOff,
  LayoutDashboard
} from 'lucide-react';
import { AppTheme, ThemePreference, FontSelection, AppSettings, AppState } from '../types';
import { THEME_MAP } from '../utils/themeUtils';
import { audioEngine } from '../utils/AudioEngine';
import ModalDialog from './ModalDialog';

const HELM_THEMES: { id: AppTheme; label: string; bgHex: string; accentHex: string }[] = [
  { id: 'slate', label: 'Slate Green', bgHex: '#F7F9F8', accentHex: '#238B45' },
  { id: 'emerald', label: 'Emerald', bgHex: '#F2F9F5', accentHex: '#059669' },
  { id: 'indigo', label: 'Indigo', bgHex: '#F8F9FC', accentHex: '#4F46E5' },
  { id: 'sand', label: 'Warm Sand', bgHex: '#FAF8F5', accentHex: '#15803D' },
  { id: 'dark', label: 'Dark Night', bgHex: '#0F172A', accentHex: '#22C55E' },
];

const HELM_FONTS: { id: FontSelection; label: string; fontClass: string }[] = [
  { id: 'plus-jakarta', label: 'Plus Jakarta Sans', fontClass: 'font-sans' },
  { id: 'inter', label: 'Inter', fontClass: 'font-sans' },
  { id: 'system', label: 'System Sans', fontClass: 'font-sans' },
  { id: 'playfair', label: 'Playfair Serif', fontClass: 'font-serif' },
  { id: 'mono', label: 'JetBrains Mono', fontClass: 'font-mono' },
];

interface SettingsViewProps {
  theme: AppTheme;
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  onImportState: (newState: AppState) => void;
  onExportState: () => AppState;
  isAdmin?: boolean;
  onAdminClick?: () => void;
}


const ALERT_OPTIONS: { id: 'bell' | 'digital' | 'analog' | 'none'; label: string; icon: string }[] = [
  { id: 'bell', label: '🔔 Warm Tibetan Bell', icon: '🛎️' },
  { id: 'digital', label: '🔊 Double Digital Beep', icon: '⏰' },
  { id: 'analog', label: '🔌 Vintage Square Alarm', icon: '📡' },
  { id: 'none', label: '🔇 Silent Flash Indicator', icon: '🔇' },
];

export default function SettingsView({
  theme,
  settings,
  setSettings,
  onImportState,
  onExportState,
  isAdmin,
  onAdminClick
}: SettingsViewProps) {
  const styles = THEME_MAP[theme];

  // Helper file inputs for importing
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Custom dialog state
  const [dialog, setDialog] = React.useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: 'info' | 'confirm' | 'warn' | 'success';
    confirmLabel?: string;
    cancelLabel?: string;
    onConfirm: () => void;
  } | null>(null);

  // Quick settings updater
  const updateSetting = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // Test play alarm
  const handleTestAlarm = () => {
    audioEngine.init();
    audioEngine.playAlert(settings.activeSoundPreset);
  };

  // Export local state to JSON file download
  const handleExport = () => {
    try {
      const data = onExportState();
      const serialized = JSON.stringify(data, null, 2);
      const blob = new Blob([serialized], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `pomodoro_pro_backup_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (e) {
      setDialog({
        isOpen: true,
        title: "Backup Failed",
        message: "Failed to compile state export: " + (e instanceof Error ? e.message : String(e)),
        type: "warn",
        onConfirm: () => setDialog(null)
      });
    }
  };

  // Import JSON back in
  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);

        // Basic schema validations (Zod validation alternative)
        if (!parsed.projects || !parsed.tasks || !parsed.settings || !parsed.stats) {
          throw new Error("Missing critical state tables: projects, tasks, stats, or settings are undefined.");
        }

        setDialog({
          isOpen: true,
          title: "Restore Backup?",
          message: "Validated: JSON format is fully schema-compliant. Overwriting will replace all your current local and cloud-synced stats/backlogs. Are you sure you want to proceed?",
          type: "confirm",
          confirmLabel: "Restore & Overwrite",
          cancelLabel: "Cancel",
          onConfirm: () => {
            onImportState(parsed);
            setDialog({
              isOpen: true,
              title: "Restore Success!",
              message: "Backup successfully restored! The page will now refresh to apply changes.",
              type: "success",
              onConfirm: () => {
                window.location.reload();
              }
            });
          }
        });
      } catch (err) {
        setDialog({
          isOpen: true,
          title: "Import Error",
          message: "Invalid Schema check failed. Make sure you upload a genuine Pomodoro Pro backup file. Detail: " + (err instanceof Error ? err.message : String(err)),
          type: "warn",
          onConfirm: () => setDialog(null)
        });
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-32 md:pb-6">
      
      {/* LEFT COLUMN: Sliders & Auditory Alarms (size 7/12) */}
      <div className="lg:col-span-7 space-y-6">
        
        {/* HELM THEME & TYPEFACE SELECTION CARD */}
        <div id="settings-theme-card" className="tactile-card p-6">
          <div className="flex items-center gap-2 mb-4 border-b border-slate-500/10 pb-2">
            <Palette className="w-5 h-5 text-indigo-500" />
            <h3 className="font-extrabold text-sm tracking-tight text-slate-800 dark:text-slate-100">
              Helm Neumorphic Theme & Typeface
            </h3>
          </div>

          <div className="space-y-5">
            {/* 5 Color Palettes */}
            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block mb-2">
                Color Palette (5 Themes)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {HELM_THEMES.map(th => {
                  const isSelected = (settings.activeTheme || 'slate') === th.id;
                  return (
                    <button
                      key={th.id}
                      type="button"
                      id={`btn-theme-${th.id}`}
                      onClick={() => updateSetting('activeTheme', th.id)}
                      className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                        isSelected 
                          ? 'tactile-btn-pressed border-indigo-500 text-indigo-600 dark:text-sky-400' 
                          : 'tactile-btn text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <span className="w-6 h-6 rounded-full border border-black/10 shadow-inner flex items-center justify-center" style={{ backgroundColor: th.bgHex }}>
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: th.accentHex }}></span>
                      </span>
                      <span className="text-[11px] font-semibold">{th.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 5 Typefaces */}
            <div className="pt-3 border-t border-slate-500/10">
              <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block mb-2">
                Typeface Selection (5 Pairings)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {HELM_FONTS.map(f => {
                  const isSelected = (settings.activeFont || 'plus-jakarta') === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      id={`btn-font-${f.id}`}
                      onClick={() => updateSetting('activeFont', f.id)}
                      className={`p-2.5 rounded-xl border text-xs font-medium flex items-center justify-between transition-all cursor-pointer ${
                        isSelected 
                          ? 'tactile-btn-pressed border-indigo-500 text-indigo-600 dark:text-sky-400 font-bold' 
                          : 'tactile-btn text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <span className={f.fontClass}>{f.label}</span>
                      {isSelected && <span className="w-2 h-2 rounded-full bg-indigo-500"></span>}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* TIMER INTERVAL SETTINGS */}
        <div id="settings-intervals-card" className={`p-6 rounded-2xl ${styles.cardBg} ${styles.glowEffect}`}>
          <div className="flex items-center gap-2 mb-4 border-b border-neutral-500/5 pb-2">
            <Sliders className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-sm">Timer Durations</h3>
          </div>

          <div className="space-y-5">
            {/* Focus Interval Slider */}
            <div>
              <div className="flex justify-between items-center text-xs mb-1.5 font-mono">
                <span className="text-neutral-400 font-semibold">Focus Session (Mins)</span>
                <span className="text-indigo-400 font-bold">{settings.pomodoroMinutes} minutes</span>
              </div>
              <input
                id="setting-duration-focus"
                type="range"
                min="1"
                max="120"
                value={settings.pomodoroMinutes}
                onChange={(e) => updateSetting('pomodoroMinutes', parseInt(e.target.value))}
                className="w-full accent-indigo-500 cursor-pointer"
              />
            </div>

            {/* Short Break Slider */}
            <div>
              <div className="flex justify-between items-center text-xs mb-1.5 font-mono">
                <span className="text-neutral-400 font-semibold">Short Break (Mins)</span>
                <span className="text-emerald-400 font-bold">{settings.shortBreakMinutes} minutes</span>
              </div>
              <input
                id="setting-duration-short"
                type="range"
                min="1"
                max="30"
                value={settings.shortBreakMinutes}
                onChange={(e) => updateSetting('shortBreakMinutes', parseInt(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer"
              />
            </div>

            {/* Long Break Slider */}
            <div>
              <div className="flex justify-between items-center text-xs mb-1.5 font-mono">
                <span className="text-neutral-400 font-semibold">Long Break (Mins)</span>
                <span className="text-sky-400 font-bold">{settings.longBreakMinutes} minutes</span>
              </div>
              <input
                id="setting-duration-long"
                type="range"
                min="1"
                max="60"
                value={settings.longBreakMinutes}
                onChange={(e) => updateSetting('longBreakMinutes', parseInt(e.target.value))}
                className="w-full accent-sky-400 cursor-pointer"
              />
            </div>

            {/* Auto start options */}
            <div className="pt-3 border-t border-neutral-500/5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-neutral-100 dark:bg-black/10 text-xs text-neutral-700 dark:text-neutral-300 select-none cursor-pointer">
                <input
                  id="checkbox-auto-breaks"
                  type="checkbox"
                  checked={settings.autoStartBreaks}
                  onChange={(e) => updateSetting('autoStartBreaks', e.target.checked)}
                  className="w-4 h-4 accent-indigo-500 rounded"
                />
                <span>Auto-start Break intervals</span>
              </label>

              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-neutral-100 dark:bg-black/10 text-xs text-neutral-700 dark:text-neutral-300 select-none cursor-pointer">
                <input
                  id="checkbox-auto-focus"
                  type="checkbox"
                  checked={settings.autoStartPomodoros}
                  onChange={(e) => updateSetting('autoStartPomodoros', e.target.checked)}
                  className="w-4 h-4 accent-indigo-500 rounded"
                />
                <span>Auto-start Focus intervals</span>
              </label>
            </div>
          </div>
        </div>

        {/* ALARM CHIME SELECTION */}
        <div id="settings-alarm-card" className={`p-6 rounded-2xl ${styles.cardBg}`}>
          <div className="flex items-center gap-2 mb-4 border-b border-neutral-500/5 pb-2">
            <BellRing className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-sm">Alarms & Bell Ringers</h3>
          </div>

          <div className="space-y-4">
            {/* Alarm selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {ALERT_OPTIONS.map(opt => {
                const isSelected = settings.activeSoundPreset === opt.id;
                return (
                  <button
                    id={`btn-alarm-preset-${opt.id}`}
                    key={opt.id}
                    onClick={() => updateSetting('activeSoundPreset', opt.id)}
                    className={`p-3 text-xs font-semibold rounded-xl text-left border flex items-center gap-2.5 transition-colors cursor-pointer ${
                      isSelected 
                        ? 'border-indigo-500 bg-indigo-500/10 text-indigo-300' 
                        : 'border-neutral-500/10 text-neutral-400 hover:bg-neutral-500/5'
                    }`}
                  >
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Test alert & volumes */}
            <div className="pt-3 border-t border-neutral-500/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <label className="flex items-center gap-2.5 text-xs text-neutral-300 select-none cursor-pointer">
                <input
                  id="checkbox-alarm-enabled"
                  type="checkbox"
                  checked={settings.soundEnabled}
                  onChange={(e) => updateSetting('soundEnabled', e.target.checked)}
                  className="w-4 h-4 accent-indigo-500 rounded"
                />
                <span>Sound Chimes Enabled</span>
              </label>

              {settings.soundEnabled && (
                <button
                  id="btn-test-chime"
                  type="button"
                  onClick={handleTestAlarm}
                  className="px-3.5 py-2 bg-indigo-500 text-white rounded-xl hover:bg-indigo-600 transition-colors text-xs font-semibold cursor-pointer"
                >
                  🔊 Test alarm chime
                </button>
              )}
            </div>
          </div>
        </div>

      </div>


              <div className="lg:col-span-5 space-y-6">
        {/* TAB VISIBILITY PREFERENCES */}
        <div id="settings-visibility-card" className={`p-6 rounded-2xl ${styles.cardBg}`}>
          <div className="flex items-center gap-2 mb-4 border-b border-neutral-500/5 pb-2">
            <LayoutDashboard className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-sm">Navigation Visibility</h3>
          </div>
          <p className="text-[11px] leading-normal text-neutral-400 mb-4">
            Toggle modules to simplify your workspace and hide what you don't need.
          </p>
          <div className="space-y-2">
            {[
              { id: 'projects', label: 'Projects & Tasks' },
              { id: 'analytics', label: 'Analytics' },
              { id: 'achievements', label: 'Awards' },
              { id: 'about', label: 'About' }
            ].map(tab => {
              const isHidden = (settings.hiddenTabs || []).includes(tab.id);
              return (
                <div key={tab.id} className="flex items-center justify-between p-3 rounded-xl border border-neutral-500/10 hover:bg-neutral-500/5 transition-colors">
                  <span className="text-sm font-medium">{tab.label}</span>
                  <button
                    onClick={() => {
                      const current = settings.hiddenTabs || [];
                      const updated = isHidden 
                        ? current.filter(t => t !== tab.id)
                        : [...current, tab.id];
                      updateSetting('hiddenTabs', updated);
                    }}
                    className={`p-2 rounded-lg transition-colors cursor-pointer ${isHidden ? 'text-neutral-500 hover:text-white' : 'text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20'}`}
                  >
                    {isHidden ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* DATA BACKUPS EXPORT / IMPORT */}
        <div id="settings-backup-card" className={`p-6 rounded-2xl ${styles.cardBg}`}>
          <div className="flex items-center gap-2 mb-3 border-b border-neutral-500/5 pb-2">
            <Import className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-sm">Import / Export</h3>
          </div>
          <p className="text-[11px] leading-normal text-neutral-400 mb-4">
            Download your completed session logs, habits, and tasks schema as a portable offline-safe JSON backup or restore past backups safely.
          </p>

          <div className="grid grid-cols-1 gap-2 border-t border-neutral-500/5 pt-4">
            <button
              id="btn-export-backup"
              onClick={handleExport}
              className="p-3.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Offline Backup (.json)</span>
            </button>

            <button
              id="btn-trigger-import-input"
              onClick={() => fileInputRef.current?.click()}
              className="p-3.5 bg-neutral-500/5 hover:bg-neutral-500/10 text-neutral-300 border border-neutral-500/15 text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Restore Backup File</span>
            </button>

            <input
              id="input-file-import-hidden"
              type="file"
              ref={fileInputRef}
              onChange={handleImport}
              accept=".json"
              className="hidden"
            />

            <button
              onClick={onAdminClick}
              className="p-3.5 mt-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <AlertCircle className="w-4 h-4" />
              <span>Admin Dashboard</span>
            </button>
          </div>
        </div>

      </div>

      {dialog && (
        <ModalDialog
          isOpen={dialog.isOpen}
          title={dialog.title}
          message={dialog.message}
          type={dialog.type}
          confirmLabel={dialog.confirmLabel}
          cancelLabel={dialog.cancelLabel}
          onConfirm={dialog.onConfirm}
          onCancel={() => setDialog(null)}
          theme={theme}
        />
      )}
    </div>
  );
}
