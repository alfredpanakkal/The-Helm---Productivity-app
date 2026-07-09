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
  CheckCircle2, 
  Flame, 
  Timer, 
  Quote,
  CheckCircle,
  HelpCircle,
  BellRing,
  X,
  ChevronDown,
  Plus,
  PlusCircle,
  Target,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Task, Project, TimerMode, AppTheme, FocusSession, UserStats, Achievement } from '../types';
import { THEME_MAP } from '../utils/themeUtils';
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

const QUOTES = [
  { text: "Believe you can and you’re halfway there.", author: "Theodore Roosevelt" },
  { text: "The time is always right to do what is right.", author: "Martin Luther King Jr." },
  { text: "Winning isn’t everything, but wanting to win is.", author: "Vince Lombardi" },
  { text: "You miss 100% of the shots you don’t take.", author: "Wayne Gretzky" },
  { text: "Don’t watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
  { text: "If you fell down yesterday, stand up today.", author: "H.G. Wells" },
  { text: "Character is power.", author: "Booker T. Washington" },
  { text: "Only a life lived for others is a life worthwhile.", author: "Albert Einstein" },
  { text: "The only impossible journey is the one you never begin.", author: "Tony Robbins" },
  { text: "Never be limited by other people’s limited imaginations.", author: "Mae C. Jemison" },
  { text: "The harder I work, the more luck I seem to have.", author: "Thomas Jefferson" },
  { text: "The only approval you need is your own.", author: "Amanda Gorman" },
  { text: "Let us pick up our books and our pens. They are our most powerful weapons.", author: "Malala Yousafzai" },
  { text: "The challenge is in the moment; the time is always now.", author: "James Baldwin" },
  { text: "If you’re offered a seat on a rocket ship, don’t ask what seat. Just get on.", author: "Sheryl Sandberg" },
  { text: "You have within you, right now, everything you need to deal with whatever the world can throw at you.", author: "Brian Tracy" },
  { text: "Never regret anything that made you smile.", author: "Mark Twain" },
  { text: "Act as if what you do makes a difference. It does.", author: "William James" },
  { text: "Success is not final, failure is not fatal: It is the courage to continue that counts.", author: "Winston Churchill" },
  { text: "Happiness depends upon ourselves.", author: "Aristotle" },
  { text: "Do what you can, with what you have, where you are.", author: "Theodore Roosevelt" },
  { text: "In the middle of every difficulty lies opportunity.", author: "Albert Einstein" },
  { text: "It always seems impossible until it’s done.", author: "Nelson Mandela" },
  { text: "What you get by achieving your goals is not as important as what you become by achieving your goals.", author: "Zig Ziglar" },
  { text: "Don’t count the days, make the days count.", author: "Muhammad Ali" },
  { text: "Turn your wounds into wisdom.", author: "Oprah Winfrey" },
  { text: "Everything you’ve ever wanted is on the other side of fear.", author: "George Addair" },
  { text: "Dream big and dare to fail.", author: "Norman Vincent Peale" },
  { text: "Keep your face always toward the sunshine—and shadows will fall behind you.", author: "Walt Whitman" },
  { text: "Success usually comes to those who are too busy to be looking for it.", author: "Henry David Thoreau" }
];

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
  const styles = THEME_MAP[theme];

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

  // Curated motivational quote
  const [quoteIndex, setQuoteIndex] = React.useState(0);
  const quote = QUOTES[quoteIndex];

  // Rotate quotes randomly
  const rotateQuote = React.useCallback(() => {
    const idx = Math.floor(Math.random() * QUOTES.length);
    setQuoteIndex(idx);
  }, []);

  const nextQuote = React.useCallback(() => {
    setQuoteIndex((prev) => (prev + 1) % QUOTES.length);
  }, []);

  const prevQuote = React.useCallback(() => {
    setQuoteIndex((prev) => (prev - 1 + QUOTES.length) % QUOTES.length);
  }, []);

  // Automatically rotate quotes when mode changes or every 2 minutes
  React.useEffect(() => {
    rotateQuote();
    const interval = setInterval(() => {
      rotateQuote();
    }, 120000); // 2 minutes
    
    return () => clearInterval(interval);
  }, [mode, rotateQuote]);

  // Format time display
  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Calculate percentage progress for circular or horizontal bars
  const progressPercent = ((initialDuration - timeLeft) / initialDuration) * 100;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-20 md:pb-6">
      
      {/* GLOBAL BROADCAST BANNER */}
      {announcement && (
        <div className="col-span-12 p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-200 text-xs flex items-center gap-3 shadow-md">
          <span className="flex h-2 w-2 rounded-full bg-indigo-400 animate-pulse shrink-0"></span>
          <span className="font-mono text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 bg-indigo-500/20 text-indigo-300 rounded shrink-0">BROADCAST</span>
          <span className="font-medium text-neutral-800 dark:text-neutral-100">{announcement}</span>
        </div>
      )}
      
      {/* LEFT COLUMN: Main Timer Panel (size 7/12) */}
      <div className="lg:col-span-7 space-y-6">
        
        {/* TIMER CONTAINER */}
        <div id="pomodoro-timer-card" className={`p-8 rounded-2xl ${styles.cardBg} ${styles.glowEffect} flex flex-col items-center text-center relative overflow-hidden`}>
          {/* Dynamic Progress indicator bar in background header */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-neutral-500/10 overflow-hidden">
            <div 
              className={`h-full transition-all duration-300 ${
                mode === 'pomodoro' ? 'bg-indigo-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>

          {/* Mode Switch Tabs */}
          <div className="flex gap-1 p-1 bg-slate-100 dark:bg-black/20 rounded-xl mb-8 relative">
            {(['pomodoro', 'shortBreak', 'longBreak'] as TimerMode[]).map((m) => {
              const label = m === 'pomodoro' ? 'Focus Interval' : m === 'shortBreak' ? 'Short Break' : 'Long Break';
              const isSelected = mode === m;
              return (
                <button
                  id={`btn-mode-${m}`}
                  key={m}
                  onClick={() => {
                    pauseTimer();
                    setMode(m);
                  }}
                  className={`relative px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer z-10 ${
                    isSelected 
                      ? 'text-white' 
                      : 'text-slate-500 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-neutral-200 hover:bg-slate-500/5'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="activeTimerMode"
                      className={`absolute inset-0 rounded-lg -z-10 ${
                        m === 'pomodoro' ? 'bg-indigo-500' : 'bg-emerald-500'
                      }`}
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  {label}
                </button>
              );
            })}
          </div>

          {/* Inline Select & Type Focus Target Widget */}
          <div ref={containerRef} className="w-full max-w-sm mx-auto mb-4 relative z-10">
            {activeTask ? (
              <div className="flex items-center justify-between gap-3 w-full px-4 py-2.5 rounded-xl border border-indigo-500/20 bg-indigo-500/5 text-indigo-600 dark:text-indigo-300 shadow-sm">
                <div className="flex items-center gap-2 truncate text-left">
                  <Briefcase className="w-4 h-4 shrink-0" style={{ color: activeProject?.color || '#818cf8' }} />
                  <div className="truncate">
                    <span className="text-[10px] uppercase tracking-wider font-mono text-indigo-500 dark:text-indigo-400 block font-semibold leading-none mb-0.5">
                      {activeProject?.name || 'Quick Task'}
                    </span>
                    <span className="text-xs font-semibold text-slate-800 dark:text-white block truncate leading-tight">
                      {activeTask.name}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[10px] font-mono bg-indigo-500/10 dark:bg-indigo-500/15 px-1.5 py-0.5 rounded text-indigo-600 dark:text-indigo-300 font-bold flex items-center gap-0.5 shrink-0">
                    <span>{activeTask.actualPomodoros}/{activeTask.estimatedPomodoros}</span>
                    <span className="text-[10px]">🍅</span>
                  </span>
                  <span className="text-[10px] font-mono text-neutral-500 dark:text-neutral-400 hidden sm:inline shrink-0">
                    {activeTask.actualPomodoros * settings.pomodoroMinutes}m tracked
                  </span>
                  <button 
                    onClick={() => setSelectedTaskId('')} 
                    className="p-1 rounded-full hover:bg-indigo-500/10 dark:hover:bg-indigo-500/20 text-neutral-400 hover:text-slate-800 dark:hover:text-white transition-colors cursor-pointer"
                    title="Unbind/Disconnect task"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="relative w-full">
                <div className={`flex items-center gap-2 p-2 rounded-xl bg-slate-50 dark:bg-black/20 border ${styles.border} focus-within:ring-1 focus-within:ring-indigo-500/50 transition-all`}>
                  <Target className="w-3.5 h-3.5 text-neutral-400 ml-1 shrink-0" />
                  <input 
                    type="text"
                    value={taskInputText}
                    onChange={(e) => {
                      setTaskInputText(e.target.value);
                      setShowSuggestions(true);
                    }}
                    onFocus={() => setShowSuggestions(true)}
                    placeholder="Type to create task OR search active tasks..."
                    className="w-full bg-transparent text-xs text-slate-800 dark:text-neutral-200 placeholder-neutral-500 focus:outline-none"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleCreateQuickTask();
                      }
                    }}
                  />
                  {taskInputText && (
                    <button 
                      onClick={() => setTaskInputText('')} 
                      className="p-1 rounded-full hover:bg-neutral-500/15 text-neutral-400 hover:text-slate-800 dark:hover:text-white shrink-0"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                  <button 
                    onClick={() => setShowSuggestions(!showSuggestions)}
                    className="p-1 rounded-full hover:bg-neutral-500/15 text-neutral-400 hover:text-slate-800 dark:hover:text-white shrink-0"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                </div>
                
                {/* Dropdown suggestions */}
                {showSuggestions && (
                  <div className={`absolute z-30 left-0 right-0 mt-1 max-h-52 overflow-y-auto rounded-xl shadow-2xl bg-white dark:bg-neutral-900 border ${styles.border} text-left text-xs divide-y divide-neutral-200 dark:divide-neutral-800`}>
                    {taskInputText.trim() && (
                      <button
                        onClick={handleCreateQuickTask}
                        className="w-full px-4 py-2.5 hover:bg-indigo-500/15 text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-2 transition-colors cursor-pointer text-left"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Create & select task: <strong className="text-neutral-800 dark:text-white">"{taskInputText.trim()}"</strong></span>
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
                              className="w-full px-4 py-2.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white transition-colors flex items-center justify-between gap-2 cursor-pointer text-left"
                            >
                              <div className="flex items-center gap-2 truncate">
                                <span 
                                  className="w-1.5 h-1.5 rounded-full shrink-0" 
                                  style={{ backgroundColor: proj?.color || '#a3a3a3' }}
                                />
                                <span className="truncate font-medium">{task.name}</span>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0 text-neutral-500 text-[10px] font-mono">
                                {proj && <span className="px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 truncate max-w-24">{proj.name}</span>}
                                <span>{task.actualPomodoros}/{task.estimatedPomodoros} 🍅</span>
                              </div>
                            </button>
                          );
                        })
                    ) : (
                      !taskInputText.trim() && (
                        <div className="px-4 py-3 text-neutral-500 italic text-center font-mono">
                          No active tasks found. Type to start a new one!
                        </div>
                      )
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Digital Timer Display */}
          <div className="my-6 min-h-[140px] flex flex-col justify-center overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={mode}
                initial={{ opacity: 0, y: 12, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -12, filter: "blur(4px)" }}
                transition={{ duration: 0.25, ease: "easeInOut" }}
                className="flex flex-col items-center justify-center animate-none"
              >
                <span 
                  id="digital-clock-display"
                  style={{ fontFamily: 'Courier New', fontSize: '83px', textAlign: 'center', lineHeight: '79px' }}
                  className={`font-mono font-bold tracking-tight tabular-nums block transition-all ${
                    isRunning 
                      ? 'scale-102 text-indigo-600 dark:text-white animate-pulse' 
                      : 'text-neutral-800 dark:text-neutral-200'
                  }`}
                >
                  {formatTime(timeLeft)}
                </span>
                <span className="text-xs tracking-wider uppercase font-mono text-neutral-500 font-semibold mt-2 block">
                  {mode === 'pomodoro' ? 'Stay Bound' : 'Rest Well'}
                </span>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Timer Controls */}
          <div className="flex items-center gap-4 mt-4 mb-2">
            <button
              id="btn-timer-reset"
              onClick={resetTimer}
              className={`p-3.5 rounded-full border ${styles.border} hover:bg-slate-100 dark:hover:bg-neutral-500/10 text-neutral-400 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-white hover:border-slate-300 dark:hover:border-neutral-600 transition-all cursor-pointer`}
              title="Reset timer"
            >
              <RotateCcw className="w-5 h-5" />
            </button>

            {isRunning ? (
              <button
                id="btn-timer-pause"
                onClick={pauseTimer}
                className="p-5 rounded-full bg-indigo-500 text-white hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-500/20 active:scale-95 cursor-pointer"
                title="Pause"
              >
                <Pause className="w-7 h-7 fill-current" />
              </button>
            ) : (
              <button
                id="btn-timer-start"
                onClick={startTimer}
                className="p-5 rounded-full bg-indigo-500 text-white hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-500/20 active:scale-95 cursor-pointer"
                title="Start focus"
              >
                <Play className="w-7 h-7 fill-current ml-0.5" />
              </button>
            )}

            <button
              id="btn-timer-skip"
              onClick={skipTimer}
              className={`p-3.5 rounded-full border ${styles.border} hover:bg-slate-100 dark:hover:bg-neutral-500/10 text-neutral-400 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-white hover:border-slate-300 dark:hover:border-neutral-600 transition-all cursor-pointer`}
              title="Skip this interval"
            >
              <SkipForward className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Sound alert test feedback for users */}
          <div className="mt-4 flex items-center gap-2.5 text-[11px] font-mono text-neutral-500 border-t border-neutral-500/5 pt-4 w-full justify-center">
            <BellRing className="w-3.5 h-3.5" />
            <span>Alarm chime preset:</span>
            <button 
              id="btn-test-alert"
              onClick={() => audioEngine.playAlert(settings.activeSoundPreset)}
              className="px-2 py-0.5 rounded border border-neutral-500/20 hover:border-indigo-500/40 text-neutral-400 hover:text-indigo-400 transition-colors cursor-pointer capitalize"
            >
              {settings.activeSoundPreset} 🔊
            </button>
          </div>
        </div>

        {/* ACTIVE FOCUS BACKLOG CARD */}
        <div id="timer-task-selector-card" className={`p-6 rounded-2xl ${styles.cardBg} ${styles.glowEffect}`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-indigo-400" />
              <span>Active Focus Backlog</span>
            </h3>
            <span className="text-[10px] font-mono bg-indigo-500/10 px-2 py-0.5 rounded-md text-indigo-300 font-semibold">
              {tasks.filter(t => t.status !== 'done').length} Active
            </span>
          </div>

          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {tasks.filter(t => t.status !== 'done').length > 0 ? (
              tasks
                .filter(t => t.status !== 'done')
                .map(task => {
                  const proj = projects.find(p => p.id === task.projectId);
                  const isBound = selectedTaskId === task.id;
                  const hoursTracked = Math.round((task.actualPomodoros * settings.pomodoroMinutes / 60) * 10) / 10;
                  
                  return (
                    <div 
                      key={task.id}
                      className={`p-3 rounded-xl border text-xs transition-all flex items-center justify-between gap-3 ${
                        isBound 
                          ? 'border-indigo-500/40 bg-indigo-500/5 shadow-xs' 
                          : `border-slate-200/80 dark:border-neutral-500/10 hover:border-slate-300 dark:hover:border-neutral-500/20 bg-slate-50/80 dark:bg-black/15 hover:bg-slate-100/80 dark:hover:bg-black/25`
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 mb-1">
                          <span 
                            className="w-1.5 h-1.5 rounded-full shrink-0" 
                            style={{ backgroundColor: proj?.color || '#a3a3a3' }}
                          />
                          <span className="text-[10px] font-mono text-slate-500 dark:text-neutral-400 truncate">
                            {proj?.name || 'Quick Task'}
                          </span>
                        </div>
                        <p className={`font-semibold text-slate-800 dark:text-neutral-200 truncate ${isBound ? 'text-indigo-600 dark:text-indigo-200 font-bold' : ''}`}>
                          {task.name}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right font-mono text-[10px] text-slate-500 dark:text-neutral-400">
                          <div className="text-slate-700 dark:text-neutral-300 font-bold">{task.actualPomodoros}/{task.estimatedPomodoros} 🍅</div>
                          <div>{hoursTracked} hrs</div>
                        </div>

                        {isBound ? (
                          <div className="px-2 py-1 rounded bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 font-mono font-bold text-[9px] uppercase tracking-wider">
                            Active
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setSelectedTaskId(task.id);
                              audioEngine.playAlert('click');
                            }}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-indigo-500 hover:text-white text-slate-500 dark:bg-neutral-800 dark:hover:bg-indigo-500 dark:hover:text-white dark:text-neutral-400 transition-all cursor-pointer"
                            title="Bind to timer"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
            ) : (
              <div className="text-center py-4 px-2 space-y-4">
                <p className="text-neutral-500 italic text-xs font-mono">
                  Your active focus backlog is empty.
                </p>
                <div className="border border-dashed border-neutral-500/20 rounded-xl p-3 bg-black/5 dark:bg-white/[0.02] space-y-2">
                  <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-neutral-400 block">
                    ⚡ Quick Onboarding Presets
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
                    <button
                      id="btn-preset-inbox"
                      onClick={() => handleCreatePresetTask('📧 Process Inbox & Slacks', 1)}
                      className="group px-3 py-2 text-[11px] text-left rounded-lg bg-slate-50 dark:bg-neutral-800 hover:bg-indigo-600 hover:text-white border border-slate-200 dark:border-neutral-700 transition-all font-medium text-slate-700 dark:text-neutral-300 cursor-pointer"
                    >
                      Process Inbox & Slacks <span className="font-mono text-[9px] text-slate-400 dark:text-neutral-500 group-hover:text-indigo-100 block">25m • 1 🍅</span>
                    </button>
                    <button
                      id="btn-preset-weekly"
                      onClick={() => handleCreatePresetTask('📝 Map Out Weekly Initiatives', 2)}
                      className="group px-3 py-2 text-[11px] text-left rounded-lg bg-slate-50 dark:bg-neutral-800 hover:bg-indigo-600 hover:text-white border border-slate-200 dark:border-neutral-700 transition-all font-medium text-slate-700 dark:text-neutral-300 cursor-pointer"
                    >
                      Map Out Weekly Goals <span className="font-mono text-[9px] text-slate-400 dark:text-neutral-500 group-hover:text-indigo-100 block">50m • 2 🍅</span>
                    </button>
                    <button
                      id="btn-preset-review"
                      onClick={() => handleCreatePresetTask('💻 Deep Tech Architecture Review', 4)}
                      className="group px-3 py-2 text-[11px] text-left rounded-lg bg-slate-50 dark:bg-neutral-800 hover:bg-indigo-600 hover:text-white border border-slate-200 dark:border-neutral-700 transition-all font-medium text-slate-700 dark:text-neutral-300 cursor-pointer sm:col-span-2"
                    >
                      Deep Tech Architecture Review <span className="font-mono text-[9px] text-slate-400 dark:text-neutral-500 group-hover:text-indigo-100 block">100m • 4 🍅</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* QUOTES PANEL */}
        <div id="motivation-quote-card" className={`p-6 rounded-2xl ${styles.cardBg} relative overflow-hidden flex flex-col justify-center group`}>
          <Quote className="w-12 h-12 absolute -top-2 -right-2 text-neutral-500/5 rotate-180" />
          <div className="flex items-start gap-3">
            <Quote className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
            <div className="flex-1 pr-16">
              <p className="text-sm italic font-medium leading-relaxed text-neutral-700 dark:text-neutral-300">
                "{quote.text}"
              </p>
              <span className="text-xs text-neutral-500 font-mono mt-1.5 block">— {quote.author}</span>
            </div>
          </div>
          
          {/* Controls */}
          <div className="absolute right-4 bottom-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={prevQuote}
              className="p-1.5 rounded-full hover:bg-neutral-500/10 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={nextQuote}
              className="p-1.5 rounded-full hover:bg-neutral-500/10 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>

      {/* RIGHT COLUMN: Sound Mixer Mixer & Today's Stats (size 5/12) */}
      <div className="lg:col-span-5 space-y-6">
        
        {/* STATS PREVIEW */}
        <div id="dashboard-mini-stats" className={`grid grid-cols-2 gap-4`}>
          
          <div className={`p-5 rounded-2xl ${styles.cardBg} flex items-center gap-4`}>
            <div className="p-3 rounded-xl bg-orange-500/10 text-orange-500">
              <Flame className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="text-xs text-neutral-500 block font-mono">Streak Count</span>
              <span className="text-2xl font-bold tracking-tight block tabular-nums">{stats.streakDays} Days</span>
            </div>
          </div>

          <div className={`p-5 rounded-2xl ${styles.cardBg} flex items-center gap-4`}>
            <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-500">
              <Timer className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs text-neutral-500 block font-mono">Focus Time</span>
              <span className="text-2xl font-bold tracking-tight block tabular-nums">{stats.totalMinutes} Mins</span>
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
