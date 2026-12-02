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
  Flame, 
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
import { motion, AnimatePresence } from 'motion/react';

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
  setTimerMode: setMode
}: DashboardProps) {
  // Selected Task
  const activeTask = tasks.find(t => t.id === selectedTaskId);
  const activeProject = activeTask ? projects.find(p => p.id === activeTask.projectId) : null;

  // Quick task input states
  const [taskInputText, setTaskInputText] = React.useState<string>('');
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
    const defaultProject = projects[0]?.id || 'p1';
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
    const defaultProject = projects[0]?.id || 'p1';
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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 lg:gap-5 pb-16 md:pb-4">
      
      {/* GLOBAL BROADCAST BANNER */}
      {announcement && (
        <div className="col-span-12 p-2.5 sm:p-3 rounded-xl bg-zinc-500/10 border border-zinc-500/20 text-[var(--text-primary)] text-xs flex items-center gap-2.5 shadow-sm">
          <span className="flex h-2 w-2 rounded-full bg-zinc-500 animate-pulse shrink-0"></span>
          <span className="font-mono text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 bg-zinc-500/20 text-[var(--text-primary)] rounded shrink-0">BROADCAST</span>
          <span className="font-medium text-[var(--text-primary)] text-xs">{announcement}</span>
        </div>
      )}
      
      {/* LEFT COLUMN: Main Timer Panel (size 7/12) */}
      <div className="lg:col-span-8 space-y-3 sm:space-y-4">
        
        {/* TIMER CONTAINER */}
        <motion.div
          id="pomodoro-timer-card"
          data-enter
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="tactile-card w-full p-5 sm:p-7 lg:p-8 flex flex-col items-center text-center relative overflow-hidden"
        >
          {/* Dynamic Progress indicator bar in background header */}
          <div className="absolute top-0 left-0 right-0 h-1 tactile-progress-track rounded-none border-x-0 border-t-0 overflow-hidden">
            <div 
              className="h-full transition-all duration-300 rounded-r-full bg-[var(--accent-primary)]"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>

          {/* Current interval */}
          <div className="mb-5 mt-2">
            <span className="text-xs font-semibold tracking-wide text-[var(--text-secondary)]">
              {mode === 'pomodoro' ? 'FOCUS SESSION' : mode === 'shortBreak' ? 'SHORT BREAK' : 'LONG BREAK'}
            </span>
          </div>

          {/* Timer mode selector */}
          <div className="flex gap-1 sm:gap-1.5 p-1 sm:p-1.5 tactile-nav mb-3 sm:mb-4 relative">
            {(['pomodoro', 'shortBreak', 'longBreak'] as TimerMode[]).map((m) => {
              const label = m === 'pomodoro' ? 'Focus' : m === 'shortBreak' ? 'Short break' : 'Long break';
              const isSelected = mode === m;
              return (
                <button
                  id={`btn-mode-${m}`}
                  key={m}
                  onClick={() => {
                    pauseTimer();
                    setMode(m);
                  }}
                  className={`relative px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer z-10 ${
                    isSelected 
                      ? 'bg-[var(--accent-primary)] text-[#ffffff] font-bold shadow-sm' 
                      : 'tactile-btn text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Inline Select & Type Focus Target Widget */}
          <div ref={containerRef} className="w-full max-w-sm mx-auto mb-2 sm:mb-3 relative z-10">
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
                    className="p-1 rounded-full tactile-btn text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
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
                <div className="flex items-center gap-2 px-3 py-1.5 tactile-input">
                  <Target className="w-3.5 h-3.5 text-[var(--text-secondary)] ml-1 shrink-0" />
                  <input 
                    type="text"
                    value={taskInputText}
                    onChange={(e) => {
                      setTaskInputText(e.target.value);
                      setShowSuggestions(true);
                    }}
                    onFocus={() => setShowSuggestions(true)}
                    aria-label="Choose or create a focus task"
                    placeholder="Choose or create a task"
                    className="w-full bg-transparent text-xs text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:outline-none"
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
                      className="p-1 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] shrink-0"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                  <button 
                    type="button"
                    aria-label={showSuggestions ? "Hide task suggestions" : "Show task suggestions"}
                    aria-expanded={showSuggestions}
                    onClick={() => setShowSuggestions(!showSuggestions)}
                    className="p-1 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] shrink-0"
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

          {/* Circular Timer Ring with Subtle Breathing Animation */}
          <div className="my-2 sm:my-3 flex items-center justify-center relative w-full">
            <motion.div 
              className="relative flex items-center justify-center w-52 h-52 sm:w-64 sm:h-64 lg:w-72 lg:h-72 rounded-full"
            >
              {/* SVG Radial Progress Ring */}
              <svg className="absolute w-full h-full -rotate-90 transform p-3 sm:p-4" viewBox="0 0 200 200">
                {/* Background Ring Track */}
                <circle
                  cx="100"
                  cy="100"
                  r="84"
                  className="stroke-[var(--input-border)] fill-none"
                  strokeWidth="8"
                />
                {/* Active Dynamic Progress Ring */}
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
              </svg>

              {/* Digital Timer Display Centered inside the Circle */}
              <div className="absolute z-10 flex flex-col items-center justify-center">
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
                      className="text-4xl sm:text-6xl lg:text-7xl font-semibold tracking-tight tabular-nums block font-mono leading-none text-[var(--text-primary)]"
                    >
                      {formatTime(timeLeft)}
                    </span>
                    <span 
                      className="mt-1 sm:mt-1.5 block text-[9px] sm:text-[10px] tracking-widest uppercase font-mono text-[var(--text-secondary)] font-bold"
                    >
                      {mode === 'pomodoro' ? 'TIME REMAINING' : 'BREAK TIME'}
                    </span>
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          </div>

          {/* Timer Controls */}
          <div className="flex items-center gap-3 sm:gap-4 mt-2 sm:mt-3 mb-1">
            <button
              id="btn-timer-reset"
              onClick={resetTimer}
              className="p-2.5 sm:p-3 tactile-btn text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              type="button"
              aria-label="Reset timer"
              title="Reset timer"
            >
              <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {isRunning ? (
              <button
                id="btn-timer-pause"
                onClick={pauseTimer}
                className="p-3.5 sm:p-4 tactile-btn-primary cursor-pointer"
                type="button"
                aria-label="Pause timer"
                title="Pause"
              >
                <Pause className="w-5 h-5 fill-current" />
                <span>Pause</span>
              </button>
            ) : (
              <button
                id="btn-timer-start"
                onClick={startTimer}
                className="p-3.5 sm:p-4 tactile-btn-primary cursor-pointer"
                type="button"
                aria-label="Start focus session"
                title="Start focus"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>Start focus</span>
              </button>
            )}

            <button
              id="btn-timer-skip"
              onClick={skipTimer}
              className="p-2.5 sm:p-3 tactile-btn text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              type="button"
              aria-label="Skip this interval"
              title="Skip this interval"
            >
              <SkipForward className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>

          {/* Quick Sound alert test feedback for users */}
          <div className="mt-4 flex items-center gap-2 text-xs text-[var(--text-secondary)] border-t border-[var(--card-border)] pt-3 w-full justify-center">
            <BellRing className="w-3.5 h-3.5" />
            <span>Alarm chime preset:</span>
            <button 
              id="btn-test-alert"
              onClick={() => audioEngine.playAlert(settings.activeSoundPreset)}
              className="px-2 py-0.5 tactile-btn text-slate-700 text-[10px] sm:text-[11px] cursor-pointer capitalize"
            >
              {settings.activeSoundPreset} 🔊
            </button>
          </div>
        </motion.div>

      </div>

      {/* RIGHT COLUMN: Sound Mixer & Today's Stats (size 5/12) */}
      <div className="lg:col-span-4 space-y-3 sm:space-y-4">
        
        {/* STATS PREVIEW */}
        <div id="dashboard-mini-stats" className="grid grid-cols-2 gap-2.5 sm:gap-3">
          
          <div className="p-3.5 sm:p-4 tactile-card flex items-center gap-3 w-full">
            <div className="p-2 sm:p-2.5 rounded-xl bg-[var(--input-bg)] text-[var(--text-primary)] border border-[var(--input-border)] shrink-0">
              <Flame className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] sm:text-xs text-[var(--text-secondary)] block font-mono truncate">Streak Count</span>
              <span className="text-lg sm:text-xl font-bold tracking-tight block tabular-nums text-[var(--text-primary)]">{stats.streakDays} Days</span>
            </div>
          </div>

          <div className="p-3.5 sm:p-4 tactile-card flex items-center gap-3 w-full">
            <div className="p-2 sm:p-2.5 rounded-xl bg-[var(--input-bg)] text-[var(--text-primary)] border border-[var(--input-border)] shrink-0">
              <Timer className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] sm:text-xs text-[var(--text-secondary)] block font-mono truncate">Focus Time</span>
              <span className="text-lg sm:text-xl font-bold tracking-tight block tabular-nums text-[var(--text-primary)]">{stats.totalMinutes} Mins</span>
            </div>
          </div>

        </div>

        {/* MUSIC SYNTHESIZER MIXER PANEL */}
        <MusicPlayer 
          theme={theme}
          volumeSettings={volumeSettings}
          setVolumeSettings={setVolumeSettings}
        />

      </div>
    </div>
  );
}
