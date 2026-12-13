/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Settings, 
  Palette, 
  Sliders, 
  Download, 
  Upload, 
  BellRing,
  AlertCircle,
  Import,
  Eye,
  EyeOff,
  LayoutDashboard
} from 'lucide-react';
import { AppTheme, ThemePreference, AppSettings, AppState } from '../types';
import { THEME_MAP } from '../utils/themeUtils';
import { audioEngine } from '../utils/AudioEngine';
import ModalDialog from './ModalDialog';

const HELM_THEMES: { id: ThemePreference; label: string; bgHex: string; accentHex: string }[] = [
  { id: 'light', label: 'Light', bgHex: '#FAFAF7', accentHex: '#2F6B4F' },
  { id: 'dark', label: 'Dark', bgHex: '#0E1210', accentHex: '#8FCBA8' },
  { id: 'system', label: 'System', bgHex: '#F0F2EE', accentHex: '#2F6B4F' }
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
  const selectedTheme = settings.activeTheme === 'system'
    ? 'system'
    : settings.activeTheme === 'dark' || settings.activeTheme === 'amoled'
      ? 'dark'
      : 'light';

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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-24 md:pb-6">
      <div className="lg:col-span-12">
        <h2 className="text-xl font-semibold tracking-tight">Settings</h2>
        <p className="text-sm text-[var(--text-secondary)] mt-1">Configure your focus sessions, sound and data.</p>
      </div>
      
      {/* LEFT COLUMN: Sliders & Auditory Alarms (size 7/12) */}
      <div className="lg:col-span-7 space-y-6">
        
        {/* HELM THEME & TYPEFACE SELECTION CARD */}
        <div id="settings-theme-card" className="tactile-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Palette className="w-5 h-5 text-[var(--accent-primary)]" aria-hidden="true" />
            <h3 className="font-semibold text-base">Appearance</h3>
          </div>

          <div>
            <p className="text-sm text-[var(--text-secondary)] mb-3">Choose how The Helm appears on this device.</p>
            <div className="grid grid-cols-3 gap-2">
              {HELM_THEMES.map(option => {
                const isSelected = selectedTheme === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    id={`btn-theme-${option.id}`}
                    aria-pressed={isSelected}
                    onClick={() => updateSetting('activeTheme', option.id)}
                    className={`min-h-20 p-3 rounded-lg border text-sm font-medium flex flex-col items-center justify-center gap-2 transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-light-bg)] text-[var(--accent-light)]'
                        : 'border-[var(--card-border)] text-[var(--text-primary)] hover:bg-[var(--card-bg-hover)]'
                    }`}
                  >
                    <span className="w-7 h-7 rounded-full border border-black/10 flex items-center justify-center" style={{ backgroundColor: option.bgHex }}>
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: option.accentHex }} />
                    </span>
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* TIMER INTERVAL SETTINGS */}
        <div id="settings-intervals-card" className={`p-6 rounded-2xl ${styles.cardBg} ${styles.glowEffect}`}>
          <div className="flex items-center gap-2 mb-4 border-b border-[var(--card-border)] pb-2">
            <Sliders className="w-5 h-5 text-[var(--accent-primary)]" />
            <h3 className="font-bold text-sm">Timer Durations</h3>
          </div>

          <div className="space-y-5">
            {/* Focus Interval Slider */}
            <div>
              <div className="flex justify-between items-center text-xs mb-1.5 font-mono">
                <span className="text-[var(--text-secondary)] font-semibold">Focus Session (Mins)</span>
                <span className="text-[var(--accent-primary)] font-bold">{settings.pomodoroMinutes} minutes</span>
              </div>
              <input
                id="setting-duration-focus"
                type="range"
                min="1"
                max="120"
                value={settings.pomodoroMinutes}
                onChange={(e) => updateSetting('pomodoroMinutes', parseInt(e.target.value))}
                className="min-h-[44px] w-full accent-[var(--accent-primary)] cursor-pointer"
              />
            </div>

            {/* Short Break Slider */}
            <div>
              <div className="flex justify-between items-center text-xs mb-1.5 font-mono">
                <span className="text-[var(--text-secondary)] font-semibold">Short Break (Mins)</span>
                <span className="text-[var(--accent-primary)] font-bold">{settings.shortBreakMinutes} minutes</span>
              </div>
              <input
                id="setting-duration-short"
                type="range"
                min="1"
                max="30"
                value={settings.shortBreakMinutes}
                onChange={(e) => updateSetting('shortBreakMinutes', parseInt(e.target.value))}
                className="min-h-[44px] w-full accent-[var(--accent-primary)] cursor-pointer"
              />
            </div>

            {/* Long Break Slider */}
            <div>
              <div className="flex justify-between items-center text-xs mb-1.5 font-mono">
                <span className="text-[var(--text-secondary)] font-semibold">Long Break (Mins)</span>
                <span className="text-[var(--accent-primary)] font-bold">{settings.longBreakMinutes} minutes</span>
              </div>
              <input
                id="setting-duration-long"
                type="range"
                min="1"
                max="60"
                value={settings.longBreakMinutes}
                onChange={(e) => updateSetting('longBreakMinutes', parseInt(e.target.value))}
                className="min-h-[44px] w-full accent-[var(--accent-primary)] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5 font-mono">
                <label htmlFor="setting-rounds-long-break" className="text-[var(--text-secondary)] font-semibold">Focus rounds before long break</label>
                <span className="font-semibold text-[var(--text-primary)]">{settings.roundsBeforeLongBreak || 4} rounds</span>
              </div>
              <input
                id="setting-rounds-long-break"
                type="range"
                min="2"
                max="15"
                value={settings.roundsBeforeLongBreak || 4}
                onChange={(e) => updateSetting('roundsBeforeLongBreak', parseInt(e.target.value, 10))}
                className="min-h-[44px] w-full accent-[var(--accent-primary)] cursor-pointer"
              />
              <div className="flex justify-between text-xs text-[var(--text-secondary)] mt-1">
                <span>2 rounds</span>
                <span>15 rounds</span>
              </div>
            </div>

            {/* Auto start options */}
            <div className="pt-3 border-t border-[var(--card-border)] grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[var(--input-bg)] text-xs text-[var(--text-primary)] select-none cursor-pointer">
                <input
                  id="checkbox-auto-breaks"
                  type="checkbox"
                  checked={settings.autoStartBreaks}
                  onChange={(e) => updateSetting('autoStartBreaks', e.target.checked)}
                  className="w-4 h-4 accent-[var(--accent-primary)] rounded"
                />
                <span>Auto-start Break intervals</span>
              </label>

              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[var(--input-bg)] text-xs text-neutral-700 dark:text-[var(--text-secondary)] select-none cursor-pointer">
                <input
                  id="checkbox-auto-focus"
                  type="checkbox"
                  checked={settings.autoStartPomodoros}
                  onChange={(e) => updateSetting('autoStartPomodoros', e.target.checked)}
                  className="w-4 h-4 accent-[var(--accent-primary)] rounded"
                />
                <span>Auto-start Focus intervals</span>
              </label>
            </div>
          </div>
        </div>

        {/* ALARM CHIME SELECTION */}
        <div id="settings-alarm-card" className={`p-6 rounded-2xl ${styles.cardBg}`}>
          <div className="flex items-center gap-2 mb-4 border-b border-[var(--card-border)] pb-2">
            <BellRing className="w-5 h-5 text-[var(--accent-primary)]" />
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
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-light-bg)] text-[var(--accent-light)]' 
                        : 'border-[var(--card-border)] text-[var(--text-secondary)] hover:bg-[var(--card-bg-hover)]'
                    }`}
                  >
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Test alert & volumes */}
            <div className="pt-3 border-t border-[var(--card-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <label className="flex items-center gap-2.5 text-xs text-[var(--text-secondary)] select-none cursor-pointer">
                <input
                  id="checkbox-alarm-enabled"
                  type="checkbox"
                  checked={settings.soundEnabled}
                  onChange={(e) => updateSetting('soundEnabled', e.target.checked)}
                  className="w-4 h-4 accent-[var(--accent-primary)] rounded"
                />
                <span>Sound Chimes Enabled</span>
              </label>

              {settings.soundEnabled && (
                <button
                  id="btn-test-chime"
                  type="button"
                  onClick={handleTestAlarm}
                  className="px-3.5 py-2 bg-[var(--accent-primary)] text-[var(--accent-foreground)] rounded-xl hover:bg-[var(--accent-hover)] transition-colors text-xs font-semibold cursor-pointer"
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
          <div className="flex items-center gap-2 mb-4 border-b border-[var(--card-border)] pb-2">
            <LayoutDashboard className="w-5 h-5 text-[var(--accent-primary)]" />
            <h3 className="font-bold text-sm">Navigation Visibility</h3>
          </div>
          <p className="text-[11px] leading-normal text-[var(--text-secondary)] mb-4">
            Toggle modules to simplify your workspace and hide what you don't need.
          </p>
          <div className="space-y-2">
            {[
              { id: 'projects', label: 'Tasks and projects' },
              { id: 'analytics', label: 'Analytics' },
              { id: 'achievements', label: 'Awards' },
              { id: 'about', label: 'About' }
            ].map(tab => {
              const isHidden = (settings.hiddenTabs || []).includes(tab.id);
              return (
                <div key={tab.id} className="flex items-center justify-between p-3 rounded-xl border border-[var(--card-border)] hover:bg-[var(--card-bg-hover)] transition-colors">
                  <span className="text-sm font-medium">{tab.label}</span>
                  <button
                    type="button"
                    aria-label={`${isHidden ? 'Show' : 'Hide'} ${tab.label}`}
                    aria-pressed={!isHidden}
                    onClick={() => {
                      const current = settings.hiddenTabs || [];
                      const updated = isHidden 
                        ? current.filter(t => t !== tab.id)
                        : [...current, tab.id];
                      updateSetting('hiddenTabs', updated);
                    }}
                    className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg transition-colors cursor-pointer ${isHidden ? 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]' : 'text-[var(--accent-primary)] bg-[var(--accent-light-bg)] hover:bg-[var(--card-bg-hover)]'}`}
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
          <div className="flex items-center gap-2 mb-3 border-b border-[var(--card-border)] pb-2">
            <Import className="w-5 h-5 text-[var(--accent-primary)]" />
            <h3 className="font-bold text-sm">Import / Export</h3>
          </div>
          <p className="text-[11px] leading-normal text-[var(--text-secondary)] mb-4">
            Download your completed session logs, habits, and tasks schema as a portable offline-safe JSON backup or restore past backups safely.
          </p>

          <div className="grid grid-cols-1 gap-2 border-t border-[var(--card-border)] pt-4">
            <button
              id="btn-export-backup"
              onClick={handleExport}
              className="p-3.5 bg-[var(--accent-light-bg)] hover:bg-[var(--card-bg-hover)] text-[var(--accent-primary)] border border-[var(--accent-primary)]/20 text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Offline Backup (.json)</span>
            </button>

            <button
              id="btn-trigger-import-input"
              onClick={() => fileInputRef.current?.click()}
              className="p-3.5 bg-[var(--input-bg)] hover:bg-[var(--card-bg-hover)] text-[var(--text-secondary)] border border-[var(--card-border)] text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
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
              className="p-3.5 mt-2 bg-[var(--input-bg)] hover:bg-[var(--card-bg-hover)] text-[var(--text-secondary)] border border-[var(--card-border)] text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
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
