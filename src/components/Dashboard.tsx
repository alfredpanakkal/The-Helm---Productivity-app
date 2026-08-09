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
      <div className="lg:col-span-7 space-y-3 sm:space-y-4">
        
        {/* TIMER CONTAINER */}
        <div id="pomodoro-timer-card" className="tactile-card p-4 sm:p-5 lg:p-6 flex flex-col items-center text-center relative overflow-hidden">
          {/* Dynamic Progress indicator bar in background header */}
          <div className="absolute top-0 left-0 right-0 h-2 tactile-progress-track rounded-none border-x-0 border-t-0 overflow-hidden">
            <div 
              className="h-full transition-all duration-300 rounded-r-full bg-[var(--accent-primary)]"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>

          {/* Helm Status Pebbles */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-3.5 mt-1">
            <span className={`neu-pebble ${mode === 'pomodoro' ? 'neu-pebble-emerald' : 'neu-pebble-amber'}`}>
              <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse"></span>
              {mode === 'pomodoro' ? 'Focus Interval' : mode === 'shortBreak' ? 'Short Break' : 'Long Break'}
            </span>
            <span className="neu-pebble neu-pebble-slate">
              {stats.streakDays} Day Streak
            </span>
            <span className="neu-pebble neu-pebble-rose">
              Level {stats.level}
            </span>
          </div>

          {/* Mode Switch Tabs / Protocol Selectors */}
          <div className="flex gap-1 sm:gap-1.5 p-1 sm:p-1.5 tactile-nav mb-3 sm:mb-4 relative">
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
                  className={`relative px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-semibold transition-all cursor-pointer z-10 ${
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
                    title="Unbind/Disconnect task"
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
                    placeholder="Type to create task OR search active tasks..."
                    className="w-full bg-transparent text-xs text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:outline-none"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleCreateQuickTask();
                      }
                    }}
                  />
                  {taskInputText && (
                    <button 
                      onClick={() => setTaskInputText('')} 
                      className="p-1 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] shrink-0"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                  <button 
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
              className="relative flex items-center justify-center w-44 h-44 sm:w-56 sm:h-56 lg:w-60 lg:h-60 rounded-full tactile-card"
              animate={isRunning ? { scale: [1, 1.02, 1] } : { scale: 1 }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut"
              }}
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
                      className={`text-3xl sm:text-5xl lg:text-5xl font-extrabold tracking-tight tabular-nums block transition-all font-sans leading-none ${
                        isRunning 
                          ? 'text-[var(--text-primary)] scale-102 animate-pulse' 
                          : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {formatTime(timeLeft)}
                    </span>
                    <span 
                      className="mt-1 sm:mt-1.5 block text-[9px] sm:text-[10px] tracking-widest uppercase font-mono text-[var(--text-secondary)] font-bold"
                    >
                      {mode === 'pomodoro' ? 'Stay Bound' : 'Rest Well'}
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
              title="Reset timer"
            >
              <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {isRunning ? (
              <button
                id="btn-timer-pause"
                onClick={pauseTimer}
                className="p-3.5 sm:p-4 tactile-btn-primary cursor-pointer"
                title="Pause"
              >
                <Pause className="w-5 h-5 sm:w-6 sm:h-6 fill-current" />
              </button>
            ) : (
              <button
                id="btn-timer-start"
                onClick={startTimer}
                className="p-3.5 sm:p-4 tactile-btn-primary cursor-pointer"
                title="Start focus"
              >
                <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-current ml-0.5" />
              </button>
            )}

            <button
              id="btn-timer-skip"
              onClick={skipTimer}
              className="p-2.5 sm:p-3 tactile-btn text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              title="Skip this interval"
            >
              <SkipForward className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>

          {/* Quick Sound alert test feedback for users */}
          <div className="mt-2.5 sm:mt-3 flex items-center gap-2 text-[10px] sm:text-[11px] font-mono text-[var(--text-secondary)] border-t border-[var(--card-border)] pt-2.5 sm:pt-3 w-full justify-center">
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
        </div>

        {/* QUOTES PANEL */}
        <div id="motivation-quote-card" className="p-3.5 sm:p-4 tactile-card relative overflow-hidden flex flex-col justify-center group">
          <Quote className="w-10 h-10 absolute -top-2 -right-2 text-[var(--text-secondary)] opacity-10 rotate-180" />
          <div className="flex items-start gap-2.5">
            <Quote className="w-4 h-4 text-[var(--text-primary)] shrink-0 mt-0.5" />
            <div className="flex-1 pr-12">
              <p className="text-xs sm:text-sm italic font-medium leading-relaxed text-[var(--text-primary)]">
                "{quote.text}"
              </p>
              <span className="text-[10px] sm:text-xs text-[var(--text-secondary)] font-mono mt-1 block">— {quote.author}</span>
            </div>
          </div>
          
          {/* Controls */}
          <div className="absolute right-3 bottom-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={prevQuote}
              className="p-1 rounded-full tactile-btn text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={nextQuote}
              className="p-1 rounded-full tactile-btn text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>

      {/* RIGHT COLUMN: Sound Mixer & Today's Stats (size 5/12) */}
      <div className="lg:col-span-5 space-y-3 sm:space-y-4">
        
        {/* STATS PREVIEW */}
        <div id="dashboard-mini-stats" className="grid grid-cols-2 gap-2.5 sm:gap-3">
          
          <div className="p-3.5 sm:p-4 tactile-card flex items-center gap-3 w-full">
            <div className="p-2 sm:p-2.5 rounded-xl bg-[var(--input-bg)] text-[var(--text-primary)] border border-[var(--input-border)] shrink-0">
              <Flame className="w-5 h-5 animate-pulse" />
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
