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
  Volume2,
} from 'lucide-react';
import { Task, Project, TimerMode, UserStats, AppTheme } from '../types';
import { audioEngine } from '../utils/AudioEngine';
import MusicPlayer from './MusicPlayer';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Select } from './ui/select';
import { Sheet } from './ui/sheet';

interface DashboardProps {
  tasks: Task[];
  projects: Project[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  stats: UserStats;
  theme: AppTheme;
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
    tasks,
  projects,
  setTasks,
  stats,
  theme,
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
  const prefersReducedMotion = useReducedMotion();
  const [soundscapeOpen, setSoundscapeOpen] = React.useState(false);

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
    <>
      <section id="focus-session-section" className="focus-session-ground min-h-[100svh] flex flex-col justify-center pt-20 sm:pt-24 pb-8">
        <div className="wrap w-full">
                {/* GLOBAL BROADCAST BANNER */}
      {announcement && (
        <div className="w-full p-2.5 sm:p-3 rounded-xl bg-zinc-500/10 border border-zinc-500/20 text-[var(--text-primary)] text-sm flex items-center gap-2.5">
          <span className="flex h-2 w-2 rounded-full bg-zinc-500 animate-pulse shrink-0"></span>
          <span className="shrink-0 rounded-md bg-zinc-500/10 px-2 py-1 text-[13px] font-medium text-[var(--text-primary)]">Notice</span>
          <span className="font-medium text-[var(--text-primary)] text-sm">{announcement}</span>
        </div>
      )}
          <div className="hero-text">
          <div className="mb-5">
            <div className="flex items-center justify-between gap-3">
              <h1 className="text-[28px] sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)]">Pomodoro timer</h1>
              <Button
                variant="ghost"
                size="default"
                onClick={() => setSoundscapeOpen(true)}
                className="min-h-11 shrink-0 gap-2 px-3 text-sm"
                aria-label="Open soundscape"
                title="Open soundscape"
              >
                <Volume2 className="w-4 h-4" aria-hidden="true" />
                <span className="hidden min-[360px]:inline">Open soundscape</span>
              </Button>
            </div>
            <p className="text-sm text-[var(--text-secondary)] mt-2">Set a session, choose a task, and begin.</p>
          </div>
          <div className="space-y-4">
        <motion.div
          id="pomodoro-timer-card"
          data-enter
          initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="relative w-full overflow-hidden"
        >
          {/* Dynamic Progress indicator bar in background header */}
          <div className="absolute top-0 left-0 right-0 h-1 tactile-progress-track rounded-none border-x-0 border-t-0 overflow-hidden">
            <div 
              className="h-full transition-all duration-300 rounded-r-full bg-[var(--accent-primary)]"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>

          <div
            role="group"
            aria-label="Timer mode"
            className="mb-6 hidden min-h-28 grid-cols-3 overflow-hidden rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] md:grid"
          >
            <Button
              variant="ghost"
              aria-pressed={mode === 'pomodoro'}
              onClick={() => { pauseTimer(); setMode('pomodoro'); }}
              className={`min-h-28 w-full flex-col gap-2 rounded-none border-r border-[var(--card-border)] text-center ${mode === 'pomodoro' ? 'font-semibold text-[var(--accent-primary)]' : 'text-[var(--text-secondary)]'}`}
            >
              <span className="text-lg">Focus</span>
              <span className="text-sm font-normal">Work interval</span>
            </Button>
            <Button
              variant="ghost"
              aria-pressed={mode === 'shortBreak'}
              onClick={() => { pauseTimer(); setMode('shortBreak'); }}
              className={`min-h-28 w-full flex-col gap-2 rounded-none border-r border-[var(--card-border)] text-center ${mode === 'shortBreak' ? 'font-semibold text-[var(--accent-primary)]' : 'text-[var(--text-secondary)]'}`}
            >
              <span className="text-lg">Short break</span>
              <span className="text-sm font-normal">Recovery</span>
            </Button>
            <Button
              variant="ghost"
              aria-pressed={mode === 'longBreak'}
              onClick={() => { pauseTimer(); setMode('longBreak'); }}
              className={`min-h-28 w-full flex-col gap-2 rounded-none text-center ${mode === 'longBreak' ? 'font-semibold text-[var(--accent-primary)]' : 'text-[var(--text-secondary)]'}`}
            >
              <span className="text-lg">Long break</span>
              <span className="text-sm font-normal">Extended recovery</span>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="min-w-0 flex flex-col gap-6">
          {/* Current interval */}
          <div className="mt-2 flex w-full flex-col items-start gap-3 md:hidden">
            <span className="w-full text-left text-sm font-medium text-[var(--text-primary)]">
              {mode === 'pomodoro' ? 'Focus session' : mode === 'shortBreak' ? 'Short break' : 'Long break'}
            </span>
            <div className="flex items-center gap-2">
              <label htmlFor="timer-mode-select" className="text-sm font-medium text-[var(--text-secondary)]">Session type</label>
              <Select
                id="timer-mode-select"
                value={mode}
                onChange={(event) => {
                  pauseTimer();
                  setMode(event.target.value as TimerMode);
                }}
                className="w-44"
              >
                <option value="pomodoro">Focus</option>
                <option value="shortBreak">Short break</option>
                <option value="longBreak">Long break</option>
              </Select>
            </div>
          </div>

          {/* Inline Select & Type Focus Target Widget */}
          <div ref={containerRef} className="w-full max-w-md mr-auto mb-3 relative z-10">
            <label htmlFor="focus-task-select" className="mb-2 block text-sm font-medium text-[var(--text-primary)] text-left">Focus task</label>
            {activeTask ? (
              <Card className="flex w-full items-center justify-between gap-3 px-4 py-2.5 bg-[var(--input-bg)]">
                <div className="flex items-center gap-2 truncate text-left">
                  <Briefcase className="w-4 h-4 shrink-0 text-[var(--text-primary)]" />
                  <div className="truncate">
                    <span className="mb-1 block text-[13px] font-medium leading-tight text-[var(--text-secondary)]">
                      {activeProject?.name || 'Quick Task'}
                    </span>
                    <span className="block truncate text-sm font-semibold leading-tight text-[var(--text-primary)]">
                      {activeTask.name}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="flex shrink-0 items-center gap-1 rounded-md border border-[var(--input-border)] bg-[var(--card-bg)] px-2 py-1 text-[13px] font-medium text-[var(--text-primary)]">
                    <span>{activeTask.actualPomodoros}/{activeTask.estimatedPomodoros}</span>
                    <span className="text-[13px]">sessions</span>
                  </span>
                  <button 
                    onClick={() => setSelectedTaskId('')} 
                    className="size-11 rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                    type="button"
                    aria-label="Clear selected task"
                    title="Clear selected task"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </Card>
            ) : (
              <div className="relative w-full">
                <div className="flex items-center gap-2 px-3 py-1.5 min-h-[44px] tactile-input">
                  <Target className="w-3.5 h-3.5 text-[var(--text-secondary)] ml-1 shrink-0" />
                  <Input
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
                    className="min-w-0 border-0 bg-transparent px-0 shadow-none"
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
                      className="size-11 rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] shrink-0"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                  <button 
                    type="button"
                    aria-label={showSuggestions ? "Hide task suggestions" : "Show task suggestions"}
                    aria-expanded={showSuggestions}
                    onClick={() => setShowSuggestions(!showSuggestions)}
                    className="size-11 rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] shrink-0"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                </div>
                
                {/* Dropdown suggestions */}
                {showSuggestions && (
                  <div className="absolute z-30 left-0 right-0 mt-2 max-h-52 overflow-y-auto rounded-md border border-[var(--card-border)] bg-[var(--card-bg)] text-left text-sm">
                    {taskInputText.trim() && (
                      <button
                        onClick={handleCreateQuickTask}
                        className="min-h-11 w-full px-4 py-2.5 hover:bg-[var(--input-bg)] text-sm text-[var(--text-primary)] font-medium flex items-center gap-2 transition-colors cursor-pointer text-left"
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
                              className="min-h-11 w-full px-4 py-2.5 hover:bg-[var(--input-bg)] text-sm text-[var(--text-primary)] transition-colors flex items-center justify-between gap-2 cursor-pointer text-left"
                            >
                              <div className="flex items-center gap-2 truncate">
                                <span className="w-1.5 h-1.5 rounded-full shrink-0 bg-[var(--text-secondary)]" />
                                <span className="truncate font-medium">{task.name}</span>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0 text-[var(--text-secondary)] text-[13px]">
                                {proj && <span className="px-1.5 py-0.5 rounded-full bg-[var(--input-bg)] text-[var(--text-primary)] truncate max-w-24">{proj.name}</span>}
                                <span>{task.actualPomodoros}/{task.estimatedPomodoros}</span>
                              </div>
                            </button>
                          );
                        })
                    ) : (
                      !taskInputText.trim() && (
                        <div className="px-4 py-3 text-[var(--text-secondary)] text-center">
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
            <div className="flex min-w-0 flex-col items-center justify-center gap-4 md:items-start">
          {/* Circular Timer Ring with Subtle Breathing Animation */}
          <div className="my-2 sm:my-3 flex w-full items-center justify-center md:justify-start relative">
            <motion.div 
              className="relative flex items-center justify-center w-72 h-72 sm:w-80 sm:h-80 md:w-64 md:h-64 lg:w-[336px] lg:h-[336px] rounded-full min-[360px]:translate-x-1.5 md:translate-x-0 lg:-translate-x-6"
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
                      className="block font-mono text-lg md:text-2xl font-semibold leading-none tracking-tight tabular-nums text-[var(--text-primary)]"
                    >
                      {formatTime(timeLeft)}
                    </span>

                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          </div>

          {/* Timer Controls */}
          <div className="mt-2 mb-1 flex w-full items-center justify-center gap-3 sm:gap-4 md:justify-start">
            <Button
              id="btn-timer-reset"
              onClick={resetTimer}
              variant="ghost"
              size="icon"
              className="text-[var(--text-secondary)]"
              type="button"
              aria-label="Reset timer"
              title="Reset timer"
            >
              <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
            </Button>

            {isRunning ? (
              <Button
                id="btn-timer-pause"
                onClick={pauseTimer}
                size="default"
                className="min-w-36 text-sm"
                type="button"
                aria-label="Pause timer"
                title="Pause focus session"
              >
                <Pause className="w-5 h-5 fill-current" />
                <span>Pause focus session</span>
              </Button>
            ) : (
              <Button
                id="btn-timer-start"
                onClick={startTimer}
                size="default"
                className="min-w-36 text-sm"
                type="button"
                aria-label="Start focus session"
                title="Start focus session"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>Start focus session</span>
              </Button>
            )}

            <Button
              id="btn-timer-skip"
              onClick={skipTimer}
              variant="ghost"
              size="icon"
              className="text-[var(--text-secondary)]"
              type="button"
              aria-label="Skip this interval"
              title="Skip this interval"
            >
              <SkipForward className="w-4 h-4 sm:w-5 sm:h-5" />
            </Button>
          </div>
            </div>
          </div>
        </motion.div>
          </div>
          <div id="dashboard-mini-stats" data-moment="counter-rolls" className="mb-5 py-4">
            <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2 text-sm text-[var(--text-secondary)]">
              <span className="inline-flex items-baseline gap-2">
                <span className="t-stat text-xl font-semibold tabular-nums text-[var(--text-primary)]">{stats.completedPomodoros}</span>
                <span>sessions</span>
              </span>
              <span className="inline-flex items-baseline gap-2">
                <span className="t-stat text-xl font-semibold tabular-nums text-[var(--text-primary)]">{stats.level}</span>
                <span>level</span>
              </span>
              <span className="inline-flex items-baseline gap-2">
                <span className="t-stat text-xl font-semibold tabular-nums text-[var(--text-primary)]">{stats.streakDays}</span>
                <span>day streak</span>
              </span>
            </div>
          </div>
        </div>
        </div>

      </section>

      <Sheet open={soundscapeOpen} onOpenChange={setSoundscapeOpen} label="Focus soundscape">
        <div className="sheet-panel">
          <MusicPlayer
            theme={theme}
            volumeSettings={volumeSettings}
            setVolumeSettings={setVolumeSettings}
            onClose={() => setSoundscapeOpen(false)}
          />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 tactile-card p-4">
            <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
              <BellRing className="w-4 h-4" aria-hidden="true" />
              <span>Completion sound: <span className="font-medium text-[var(--text-primary)] capitalize">{settings.activeSoundPreset}</span></span>
            </div>
            <Button
              id="btn-test-alert"
              variant="ghost"
              size="default"
              type="button"
              aria-label="Play test completion sound"
              onClick={() => audioEngine.playAlert(settings.activeSoundPreset)}
              className="min-h-11 text-sm"
            >
              Play test sound
            </Button>
          </div>
        </div>
      </Sheet>

    </>
  );
}
