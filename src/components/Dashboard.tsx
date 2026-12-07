/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  SkipForward, 
  Briefcase, 
  Timer, 
  BellRing,
  X,
  ChevronDown,
  Plus,
  Target,
} from 'lucide-react';
import { Task, Project, TimerMode, AppTheme, UserStats } from '../types';
import { audioEngine } from '../utils/AudioEngine';
import MusicPlayer from './MusicPlayer';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';

interface DashboardProps {
  theme: AppTheme;
  tasks: Task[];
  projects: Project[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  stats: UserStats;
  settings: any;
  onSessionComplete: (type: TimerMode, durationSeconds: number, taskId: string | null, projectId: string | null) => void;
  volumeSettings: {
    master: number;
    rain: number;
    forest: number;
    waves: number;
    noise: number;
  };
  setVolumeSettings: any;
  announcement?: string;

  // Lifted States & Controls
  timerMode: TimerMode;
  timerIsRunning: boolean;
  timerTimeLeft: number;
  timerInitialDuration: number;
  timerSelectedTaskId: string;
  setTimerSelectedTaskId: (id: string) => void;
  startTimer: () => void;
  pauseTimer: () => void;
  resetTimer: () => void;
  skipTimer: () => void;
  setTimerMode: (mode: TimerMode) => void;
  completedFocusRounds: number;
  roundsBeforeLongBreak: number;
  onApplyPreset: (focus: number, shortBreak: number, longBreak: number) => void;
}

export default function Dashboard({
  theme,
  tasks,
  projects,
  setTasks,
  stats,
  settings,
  onSessionComplete,
  volumeSettings,
  setVolumeSettings,
  announcement,

  timerMode: mode,
  timerIsRunning: isRunning,
  timerTimeLeft: timeLeft,
  timerInitialDuration: initialDuration,
  timerSelectedTaskId: selectedTaskId,
  setTimerSelectedTaskId: setSelectedTaskId,
  startTimer,
  pauseTimer,
  resetTimer,
  skipTimer,
  setTimerMode: setMode,
  completedFocusRounds,
  roundsBeforeLongBreak,
  onApplyPreset
}: DashboardProps) {
  const prefersReducedMotion = useReducedMotion();

  // Selected Task
  const activeTask = tasks.find(t => t.id === selectedTaskId);
  const activeProject = activeTask ? projects.find(p => p.id === activeTask.projectId) : null;

  // Quick task input states
  const [taskInputText, setTaskInputText] = React.useState<string>('');
  const [selectedPreset, setSelectedPreset] = React.useState('custom');
  const [showSuggestions, setShowSuggestions] = React.useState<boolean>(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleCreateQuickTask = () => {
    if (!taskInputText.trim()) return;
    const newTaskId = 't_' + Date.now();
    const defaultProject = projects[0]?.id || '';
    const newTask: Task = {
      id: newTaskId,
      name: taskInputText.trim(),
      description: 'Quick focus task created from timer dashboard',
      priority: 'medium',
      status: 'doing',
      dueDate: new Date().toISOString().split('T')[0],
      projectId: defaultProject,
      estimatedPomodoros: 2,
      actualPomodoros: 0,
      subtasks: [],
      createdAt: new Date().toISOString()
    };
    setTasks(prev => [newTask, ...prev]);
    setSelectedTaskId(newTaskId);
    setTaskInputText('');
    setShowSuggestions(false);
    audioEngine.playAlert('click');
  };

  const handleCreatePresetTask = (name: string, estimatedPomodoros: number = 2) => {
    const newTaskId = 't_' + Date.now();
    const defaultProject = projects[0]?.id || '';
    const newTask: Task = {
      id: newTaskId,
      name,
      description: 'Quick start preset task',
      priority: 'medium',
      status: 'doing',
      dueDate: new Date().toISOString().split('T')[0],
      projectId: defaultProject,
      estimatedPomodoros,
      actualPomodoros: 0,
      subtasks: [],
      createdAt: new Date().toISOString()
    };
    setTasks(prev => [newTask, ...prev]);
    setSelectedTaskId(newTaskId);
    audioEngine.playAlert('click');
  };

  // Format time display
  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Calculate percentage progress for circular or horizontal bars
  const progressPercent = initialDuration > 0
    ? Math.min(100, Math.max(0, ((initialDuration - timeLeft) / initialDuration) * 100))
    : 0;

  return (
    <>
      <section id="focus-session-section" className="focus-session-ground helm-focus-page min-h-[100svh] flex flex-col justify-start pt-24 sm:pt-30 pb-6">
        <div className="wrap app-content-wrap w-full">
          <div className="hero-text">
                {/* GLOBAL BROADCAST BANNER */}
      {announcement && (
        <div className="w-full p-2.5 sm:p-3 rounded-xl bg-zinc-500/10 border border-zinc-500/20 text-[var(--text-primary)] text-xs flex items-center gap-2.5 shadow-sm">
          <span className="flex h-2 w-2 rounded-full bg-zinc-500 animate-pulse shrink-0"></span>
          <span className="font-mono text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 bg-zinc-500/20 text-[var(--text-primary)] rounded shrink-0">BROADCAST</span>
          <span className="font-medium text-[var(--text-primary)] text-xs">{announcement}</span>
        </div>
      )}
          <div className="helm-focus-heading mb-6 flex flex-col items-start gap-4">
            <div className="min-w-0">
              <p className="helm-eyebrow">FOCUS SESSION</p>
              <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--text-primary)]">Make room for deep work</h1>
              <p className="text-sm text-[var(--text-secondary)] mt-2">Focus, be productive, achieve more.</p>
            </div>
            {isRunning ? (
              <button
                id="btn-timer-pause"
                onClick={pauseTimer}
                className="touch-target h-11 w-full sm:w-auto px-4 tactile-btn-primary text-sm font-medium cursor-pointer inline-flex items-center gap-2"
                type="button"
                aria-label="Pause timer"
                title="Pause"
              >
                <Pause className="w-4 h-4 fill-current" />
                <span>Pause</span>
              </button>
            ) : (
              <button
                id="btn-timer-start"
                onClick={startTimer}
                className="touch-target h-11 w-full sm:w-auto px-4 tactile-btn-primary text-sm font-medium cursor-pointer inline-flex items-center gap-2"
                type="button"
                aria-label="Start focus session"
                title="Start focus session"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Start focus session</span>
              </button>
            )}
          </div>
          <div className="space-y-4">
        <motion.div
          id="pomodoro-timer-card"
          data-ui="timer-workspace"
          data-enter
          initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="tactile-card helm-timer-card w-full p-4 sm:p-7 lg:p-8 grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6 lg:gap-10 items-start relative overflow-hidden"
        >
          {/* Dynamic Progress indicator bar in background header */}
          <div className="absolute top-0 left-0 right-0 h-1 tactile-progress-track rounded-none border-x-0 border-t-0 overflow-hidden">
            <div 
              className="h-full transition-all duration-300 rounded-r-full bg-[var(--accent-primary)]"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>

          <div className="w-full min-w-0 helm-timer-details">
          {/* Current interval */}
          <div className="mb-4 mt-1 flex flex-wrap items-center justify-between gap-3 w-full">
            <span className="w-full text-left sm:w-auto sm:text-left text-xs font-semibold tracking-wide text-[var(--text-secondary)]">
              {mode === 'pomodoro'
                ? `Focus session · Round ${Math.min(completedFocusRounds + 1, roundsBeforeLongBreak)} of ${roundsBeforeLongBreak}`
                : mode === 'shortBreak' ? 'Short break' : 'Long break'}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="timer-mode-select" className="text-xs font-medium text-[var(--text-secondary)]">Mode</label>
              <select
                id="timer-mode-select"
                value={mode}
                onChange={(event) => {
                  pauseTimer();
                  setMode(event.target.value as TimerMode);
                }}
                className="tactile-input min-h-[44px] w-28 px-2 text-sm text-[var(--text-primary)]"
              >
                <option value="pomodoro">Focus</option>
                <option value="shortBreak">Short break</option>
                <option value="longBreak">Long break</option>
              </select>
              <label htmlFor="timer-preset-select" className="text-xs font-medium text-[var(--text-secondary)]">Preset</label>
              <select
                id="timer-preset-select"
                value={selectedPreset}
                disabled={isRunning}
                onChange={(event) => {
                  const presets = {
                    classic: [25, 5, 15],
                    '50-10': [50, 10, 20],
                    '52-17': [52, 17, 25],
                    '45-15': [45, 15, 30],
                    study: [50, 10, 20]
                  } as const;
                  const preset = presets[event.target.value as keyof typeof presets];
                  if (preset) onApplyPreset(preset[0], preset[1], preset[2]);
                  setSelectedPreset('custom');
                }}
                className="tactile-input min-h-[44px] w-28 px-2 text-sm text-[var(--text-primary)] disabled:opacity-50"
              >
                <option value="custom">Choose</option>
                <option value="classic">25 / 5</option>
                <option value="50-10">50 / 10</option>
                <option value="52-17">52 / 17</option>
                <option value="45-15">45 / 15</option>
                <option value="study">Study</option>
              </select>
            </div>
          </div>

          {/* Inline Select & Type Focus Target Widget */}
          <div ref={containerRef} className="w-full max-w-md mr-auto mb-3 relative z-10 helm-task-picker">
            <label htmlFor="focus-task-select" className="block text-xs font-medium text-[var(--text-secondary)] mb-2 text-left">Focus task</label>
            {activeTask ? (
              <div className="flex items-center justify-between gap-3 w-full px-4 py-2.5 tactile-card bg-[var(--input-bg)] text-[var(--text-primary)]">
                <div className="flex items-center gap-2 truncate text-left">
                  <Briefcase className="w-4 h-4 shrink-0 text-[var(--text-primary)]" />
                  <div className="truncate">
                    <span className="text-[10px] uppercase tracking-wider font-mono text-[var(--text-secondary)] block font-bold leading-none mb-0.5">
                      {activeProject?.name || 'Quick Task'}
                    </span>
                    <span className="text-xs font-semibold text-[var(--text-primary)] block truncate leading-tight">
                      {activeTask.name}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[10px] font-mono bg-[var(--card-bg)] px-2 py-0.5 rounded-full text-[var(--text-primary)] font-bold flex items-center gap-0.5 shrink-0 border border-[var(--input-border)]">
                    <span>{activeTask.actualPomodoros}/{activeTask.estimatedPomodoros}</span>
                    <span className="text-[10px]">•</span>
                  </span>
                  <button 
                    onClick={() => setSelectedTaskId('')} 
                    className="touch-target min-w-[44px] rounded-full tactile-btn text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                    type="button"
                    aria-label="Clear selected task"
                    title="Clear selected task"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="relative w-full">
                <div className="flex items-center gap-2 px-3 py-1.5 min-h-[44px] tactile-input">
                  <Target className="w-3.5 h-3.5 text-[var(--text-secondary)] ml-1 shrink-0" />
                  <input
                    id="focus-task-select"
                    type="text"
                    value={taskInputText}
                    onChange={(e) => {
                      setTaskInputText(e.target.value);
                      setShowSuggestions(true);
                    }}
                    onFocus={() => setShowSuggestions(true)}
                    aria-label="Choose or create a focus task"
                    placeholder="Choose or create a task"
                    className="w-full min-h-[44px] bg-transparent text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)]"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleCreateQuickTask();
                      }
                    }}
                  />
                  {taskInputText && (
                    <button 
                      type="button"
                      aria-label="Clear task search"
                      onClick={() => setTaskInputText('')} 
                      className="touch-target min-w-[44px] rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] shrink-0"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                  <button 
                    type="button"
                    aria-label={showSuggestions ? "Hide task suggestions" : "Show task suggestions"}
                    aria-expanded={showSuggestions}
                    onClick={() => setShowSuggestions(!showSuggestions)}
                    className="touch-target min-w-[44px] rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] shrink-0"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                </div>
                
                {/* Dropdown suggestions */}
                {showSuggestions && (
                  <div className="absolute z-30 left-0 right-0 mt-2 max-h-52 overflow-y-auto tactile-card bg-[var(--card-bg)] text-left text-xs divide-y divide-[var(--input-border)]">
                    {taskInputText.trim() && (
                      <button
                        onClick={handleCreateQuickTask}
                        className="w-full px-4 py-2.5 hover:bg-[var(--input-bg)] text-[var(--text-primary)] font-medium flex items-center gap-2 transition-colors cursor-pointer text-left"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Create & select task: <strong className="text-[var(--text-primary)]">"{taskInputText.trim()}"</strong></span>
                      </button>
                    )}
                    
                    {tasks.filter(t => t.status !== 'done' && t.name.toLowerCase().includes(taskInputText.toLowerCase())).length > 0 ? (
                      tasks
                        .filter(t => t.status !== 'done' && t.name.toLowerCase().includes(taskInputText.toLowerCase()))
                        .map(task => {
                          const proj = projects.find(p => p.id === task.projectId);
                          return (
                            <button
                              key={task.id}
                              onClick={() => {
                                setSelectedTaskId(task.id);
                                setTaskInputText('');
                                setShowSuggestions(false);
                              }}
                              className="w-full px-4 py-2.5 hover:bg-[var(--input-bg)] text-[var(--text-primary)] transition-colors flex items-center justify-between gap-2 cursor-pointer text-left"
                            >
                              <div className="flex items-center gap-2 truncate">
                                <span className="w-1.5 h-1.5 rounded-full shrink-0 bg-[var(--text-secondary)]" />
                                <span className="truncate font-medium">{task.name}</span>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0 text-[var(--text-secondary)] text-[10px] font-mono">
                                {proj && <span className="px-1.5 py-0.5 rounded-full bg-[var(--input-bg)] text-[var(--text-primary)] truncate max-w-24">{proj.name}</span>}
                                <span>{task.actualPomodoros}/{task.estimatedPomodoros}</span>
                              </div>
                            </button>
                          );
                        })
                    ) : (
                      !taskInputText.trim() && (
                        <div className="px-4 py-3 text-[var(--text-secondary)] italic text-center font-mono">
                          No active tasks found. Type to start a new one!
                        </div>
                      )
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
          </div>

          <div className="w-full min-w-0 flex items-start justify-start helm-timer-main">
          {/* Timer instrument and controls */}
          <div className="flex w-full flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 lg:gap-3 xl:gap-5">
            <div className="relative flex shrink-0 items-center justify-center w-44 h-44 sm:w-64 sm:h-64 xl:w-[304px] xl:h-[304px] rounded-full helm-timer-dial">
              <svg className="pointer-events-none absolute inset-0 w-full h-full p-3 sm:p-4" viewBox="0 0 200 200" aria-hidden="true">
                <g transform="rotate(-90 100 100)">
                  <circle
                    cx="100"
                    cy="100"
                    r="84"
                    className="stroke-[var(--input-border)] fill-none"
                    strokeWidth="8"
                  />
                  <motion.circle
                    cx="100"
                    cy="100"
                    r="84"
                    className="fill-none transition-all duration-300 stroke-[var(--accent-primary)]"
                    strokeWidth="8"
                    strokeDasharray={2 * Math.PI * 84}
                    strokeDashoffset={2 * Math.PI * 84 * (1 - Math.min(100, Math.max(0, progressPercent)) / 100)}
                    strokeLinecap="round"
                  />
                </g>
              </svg>

              <div className="relative z-10 flex flex-col items-center justify-center">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={mode}
                    initial={{ opacity: 0, y: 6, filter: "blur(2px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -6, filter: "blur(2px)" }}
                    transition={{ duration: 0.2, ease: "easeInOut" }}
                    className="flex flex-col items-center justify-center"
                  >
                    <span
                      id="digital-clock-display"
                      className="text-2xl sm:text-4xl font-semibold tracking-tight tabular-nums block font-mono leading-none text-[var(--text-primary)]"
                    >
                      {formatTime(timeLeft)}
                    </span>
                    <span className="helm-timer-round">ROUND {mode === 'longBreak' ? roundsBeforeLongBreak : Math.min(completedFocusRounds + 1, roundsBeforeLongBreak)} OF {roundsBeforeLongBreak}</span>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            <div className="helm-timer-controls flex items-center gap-3">
                <button
                  id="btn-timer-reset"
                  onClick={resetTimer}
                  className="touch-target min-w-[44px] p-2.5 tactile-btn text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  type="button"
                  aria-label="Reset timer"
                  title="Reset timer"
                >
                  <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
                <button
                  id="btn-timer-skip"
                  onClick={skipTimer}
                  className="touch-target min-w-[44px] p-2.5 tactile-btn text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  type="button"
                  aria-label="Skip this interval"
                  title="Skip this interval"
                >
                  <SkipForward className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </div>
          </div>
          </div>
        </motion.div>
          <div className="helm-session-progress" aria-label={`Session progress: ${mode === 'longBreak' ? roundsBeforeLongBreak : Math.min(completedFocusRounds, roundsBeforeLongBreak)} of ${roundsBeforeLongBreak} focus rounds completed`}>
            <div className="helm-session-progress-heading">
              <span>Session progress</span>
              <strong>{mode === 'longBreak' ? roundsBeforeLongBreak : Math.min(completedFocusRounds, roundsBeforeLongBreak)} / {roundsBeforeLongBreak}</strong>
            </div>
            <div className="helm-session-dots" aria-hidden="true">
              {Array.from({ length: roundsBeforeLongBreak }, (_, index) => (
                <span key={index} className={index < (mode === 'longBreak' ? roundsBeforeLongBreak : completedFocusRounds) ? 'is-complete' : ''} />
              ))}
            </div>
          </div>
          <div className="helm-stat-grid" aria-label="Productivity summary">
            <div className="helm-stat-card"><Timer aria-hidden="true" /><strong>{stats.completedPomodoros}</strong><span>Sessions</span></div>
            <div className="helm-stat-card"><Briefcase aria-hidden="true" /><strong>{stats.level}</strong><span>Level</span></div>
            <div className="helm-stat-card"><Target aria-hidden="true" /><strong>{stats.streakDays}</strong><span>Day streak</span></div>
          </div>
          </div>
          </div>
        </div>

      </section>

      <section id="focus-soundscape-section" className="focus-soundscape-ground min-h-[100svh] py-8 sm:py-16">
        <div className="wrap w-full">
          <div id="dashboard-mini-stats" data-moment="counter-rolls" className="mb-4 sm:mb-5 py-2 sm:py-4">
            <p className="text-sm text-[var(--text-secondary)]">
              <span className="t-stat text-xl font-semibold tabular-nums text-[var(--text-primary)]">{stats.completedPomodoros}</span> {stats.completedPomodoros === 1 ? "session" : "sessions"}
              · 
              <span className="t-stat text-xl font-semibold tabular-nums text-[var(--text-primary)]">{stats.level}</span> level
              · 
              <span className="t-stat text-xl font-semibold tabular-nums text-[var(--text-primary)]">{stats.streakDays}</span>-day streak
            </p>
          </div>


          <MusicPlayer
            theme={theme}
            volumeSettings={volumeSettings}
            setVolumeSettings={setVolumeSettings}
          />

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
              <span>Completion sound: <span className="font-medium text-[var(--text-primary)] capitalize">{settings.activeSoundPreset}</span></span>
              <BellRing className="w-4 h-4" aria-hidden="true" />
            </div>
            <button
              id="btn-test-alert"
              type="button"
              aria-label="Test completion sound"
              onClick={() => audioEngine.playAlert(settings.activeSoundPreset)}
              className="touch-target px-4 tactile-btn text-sm cursor-pointer"
            >
              Start test sound
            </button>
          </div>
        </div>
      </section>

    </>
  );
}
