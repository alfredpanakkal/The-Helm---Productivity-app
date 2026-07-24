/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  FolderKanban, 
  Timer, 
  Columns4, 
  CalendarDays, 
  BarChart3, 
  Award, 
  Settings,
  Flame,
  Zap,
  Check,
  RefreshCw,
  Sparkles,
  Trophy,
  AlertCircle,
  Ship,
  Menu
} from 'lucide-react';

import { AppState, Project, Task, Habit, FocusSession, Achievement, AppSettings, UserStats, TimerMode, AppTheme } from './types';
import { loadState, saveState, getCleanState } from './utils/appState';
import { THEME_MAP } from './utils/themeUtils';
import { audioEngine } from './utils/AudioEngine';

// Firebase imports
import { auth, db, doc, setDoc, getDoc, updateDoc, onSnapshot, onAuthStateChanged, signOut } from './utils/firebase';

// Components
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ProjectsTasks from './components/ProjectsTasks';
import AnalyticsView from './components/AnalyticsView';
import AchievementsView from './components/AchievementsView';
import SettingsView from './components/SettingsView';
import AdminPanel from './components/AdminPanel';
import AboutView from './components/AboutView';
import AuthModal from './components/AuthModal';
import InteractiveBackground from './components/InteractiveBackground';

export default function App() {
  // Load initial unified state
  const initialState = React.useRef(loadState());

  // App States
  const [projects, setProjects] = React.useState<Project[]>(initialState.current.projects);
  const [tasks, setTasks] = React.useState<Task[]>(initialState.current.tasks);
  const [habits, setHabits] = React.useState<Habit[]>(initialState.current.habits);
  const [sessions, setSessions] = React.useState<FocusSession[]>(initialState.current.sessions);
  const [achievements, setAchievements] = React.useState<Achievement[]>(initialState.current.achievements);
  const [settings, setSettings] = React.useState<AppSettings>(initialState.current.settings);
  const [stats, setStats] = React.useState<UserStats>(initialState.current.stats);

  const [systemTheme, setSystemTheme] = React.useState<'light' | 'dark'>(
    typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  );

  React.useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      setSystemTheme(e.matches ? 'dark' : 'light');
    };
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleChange);
    } else {
      mediaQuery.addListener(handleChange);
    }
    return () => {
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener('change', handleChange);
      } else {
        mediaQuery.removeListener(handleChange);
      }
    };
  }, []);

  // Synchronize documentElement styling and classes with the active theme
  React.useEffect(() => {
    const root = document.documentElement;
    if (!root) return;

    // Determine actual active theme key
    const activeThemeKey = settings.activeTheme === 'system' ? systemTheme : (settings.activeTheme || 'dark');

    // Clean up previous theme classes
    root.classList.remove(
      'light',
      'light-theme',
      'dark',
      'cosmic-theme',
      'amoled-theme'
    );

    if (activeThemeKey === 'dark') {
      root.style.colorScheme = 'dark';
      root.classList.add('dark', 'cosmic-theme');
    } else if (activeThemeKey === 'light') {
      root.style.colorScheme = 'light';
      root.classList.add('light', 'light-theme');
    } else {
      root.style.colorScheme = 'dark';
      root.classList.add('dark', `${activeThemeKey}-theme`);
    }
  }, [settings.activeTheme, systemTheme]);

  const [currentTab, setCurrentTab] = React.useState<string>('timer');
  const [syncStatus, setSyncStatus] = React.useState<'saved' | 'saving'>('saved');

  // Firebase auth & config states
  const [currentUser, setCurrentUser] = React.useState<any>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = React.useState(false);
  const [announcement, setAnnouncement] = React.useState('');

  // Procedural audio mixing board volumes stored locally
  const [volumeSettings, setVolumeSettings] = React.useState({
    master: settings.volumeMaster,
    rain: settings.volumeRain,
    forest: settings.volumeForest,
    waves: settings.volumeWaves,
    noise: settings.volumeNoise,
  });

  // Popup notifications
  const [levelUpNotice, setLevelUpNotice] = React.useState<number | null>(null);
  const [achievementNotice, setAchievementNotice] = React.useState<string | null>(null);

  // Connection and Offline States
  const [connectionState, setConnectionState] = React.useState<'online' | 'offline' | 'slow'>('online');
  const [lastOnlineTime, setLastOnlineTime] = React.useState<number>(Date.now());

  // Timer states lifted up
  const [timerMode, setTimerMode] = React.useState<TimerMode>('pomodoro');
  const [timerIsRunning, setTimerIsRunning] = React.useState(false);
  const [timerTimeLeft, setTimerTimeLeft] = React.useState(initialState.current.settings.pomodoroMinutes * 60);
  const [timerInitialDuration, setTimerInitialDuration] = React.useState(initialState.current.settings.pomodoroMinutes * 60);
  const [timerExpectedEnd, setTimerExpectedEnd] = React.useState<number | null>(null);
  const [timerSelectedTaskId, setTimerSelectedTaskId] = React.useState<string>('');

  // Update default durations when settings update (but only if NOT running and has no paused progress)
  React.useEffect(() => {
    if (!timerIsRunning) {
      // If the timer is paused with active progress, do not reset it
      const hasProgress = timerTimeLeft > 0 && timerTimeLeft < timerInitialDuration;
      if (hasProgress) return;

      let duration = settings.pomodoroMinutes * 60;
      if (timerMode === 'shortBreak') duration = settings.shortBreakMinutes * 60;
      if (timerMode === 'longBreak') duration = settings.longBreakMinutes * 60;
      setTimerTimeLeft(duration);
      setTimerInitialDuration(duration);
    }
  }, [settings.pomodoroMinutes, settings.shortBreakMinutes, settings.longBreakMinutes, timerMode, timerIsRunning]);

  // Connection status tracking listeners
  React.useEffect(() => {
    const updateConnectionStatus = () => {
      if (!navigator.onLine) {
        setConnectionState('offline');
      } else {
        const conn = (navigator as any).connection;
        if (conn && (conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g')) {
          setConnectionState('slow');
        } else {
          setConnectionState('online');
          setLastOnlineTime(Date.now());
        }
      }
    };

    updateConnectionStatus();

    window.addEventListener('online', updateConnectionStatus);
    window.addEventListener('offline', updateConnectionStatus);

    const conn = (navigator as any).connection;
    if (conn) {
      conn.addEventListener('change', updateConnectionStatus);
    }

    return () => {
      window.removeEventListener('online', updateConnectionStatus);
      window.removeEventListener('offline', updateConnectionStatus);
      if (conn) {
        conn.removeEventListener('change', updateConnectionStatus);
      }
    };
  }, []);

  // Save helper for background persistence
  const saveTimerToLocalStorage = React.useCallback((running: boolean, mode: TimerMode, left: number, initial: number, expected: number | null, taskId: string) => {
    localStorage.setItem('timer_is_running', running ? 'true' : 'false');
    localStorage.setItem('timer_mode', mode);
    localStorage.setItem('timer_time_left', left.toString());
    localStorage.setItem('timer_initial_duration', initial.toString());
    localStorage.setItem('timer_expected_end', expected ? expected.toString() : '0');
    localStorage.setItem('timer_selected_task_id', taskId);
    localStorage.setItem('timer_last_saved', Date.now().toString());

    // Sync to cloud if user is logged in
    const user = auth.currentUser;
    if (user) {
      updateDoc(doc(db, 'users', user.uid), {
        timerState: {
          isRunning: running,
          mode,
          timeLeft: left,
          initialDuration: initial,
          expectedEnd: expected,
          selectedTaskId: taskId,
          lastUpdated: Date.now()
        }
      }).catch(err => console.error('Failed to sync timer state', err));
    }
  }, []);

  // Timer Actions
  const startTimer = React.useCallback(() => {
    audioEngine.init();
    audioEngine.playAlert('click');
    if (timerIsRunning) return;
    const endTimestamp = Date.now() + (timerTimeLeft * 1000);
    setTimerExpectedEnd(endTimestamp);
    setTimerIsRunning(true);
    saveTimerToLocalStorage(true, timerMode, timerTimeLeft, timerInitialDuration, endTimestamp, timerSelectedTaskId);
  }, [timerIsRunning, timerTimeLeft, timerMode, timerInitialDuration, timerSelectedTaskId, saveTimerToLocalStorage]);

  const pauseTimer = React.useCallback(() => {
    audioEngine.playAlert('click');
    if (!timerIsRunning) return;
    setTimerIsRunning(false);
    setTimerExpectedEnd(null);
    saveTimerToLocalStorage(false, timerMode, timerTimeLeft, timerInitialDuration, null, timerSelectedTaskId);
  }, [timerIsRunning, timerMode, timerTimeLeft, timerInitialDuration, timerSelectedTaskId, saveTimerToLocalStorage]);

  const resetTimer = React.useCallback(() => {
    audioEngine.playAlert('click');
    setTimerIsRunning(false);
    setTimerExpectedEnd(null);
    let duration = settings.pomodoroMinutes * 60;
    if (timerMode === 'shortBreak') duration = settings.shortBreakMinutes * 60;
    if (timerMode === 'longBreak') duration = settings.longBreakMinutes * 60;
    setTimerTimeLeft(duration);
    setTimerInitialDuration(duration);
    saveTimerToLocalStorage(false, timerMode, duration, duration, null, timerSelectedTaskId);
  }, [timerMode, settings.pomodoroMinutes, settings.shortBreakMinutes, settings.longBreakMinutes, timerSelectedTaskId, saveTimerToLocalStorage]);

  const skipTimer = React.useCallback(() => {
    audioEngine.playAlert('click');
    setTimerIsRunning(false);
    setTimerExpectedEnd(null);
    const nextMode = (timerMode === 'pomodoro' ? 'shortBreak' : 'pomodoro') as TimerMode;
    setTimerMode(nextMode);
    let duration = settings.pomodoroMinutes * 60;
    if (nextMode === 'shortBreak') duration = settings.shortBreakMinutes * 60;
    if (nextMode === 'longBreak') duration = settings.longBreakMinutes * 60;
    setTimerTimeLeft(duration);
    setTimerInitialDuration(duration);
    saveTimerToLocalStorage(false, nextMode, duration, duration, null, timerSelectedTaskId);
  }, [timerMode, settings.pomodoroMinutes, settings.shortBreakMinutes, settings.longBreakMinutes, timerSelectedTaskId, saveTimerToLocalStorage]);

  const changeTimerMode = React.useCallback((newMode: TimerMode) => {
    setTimerIsRunning(false);
    setTimerExpectedEnd(null);
    setTimerMode(newMode);
    let duration = settings.pomodoroMinutes * 60;
    if (newMode === 'shortBreak') duration = settings.shortBreakMinutes * 60;
    if (newMode === 'longBreak') duration = settings.longBreakMinutes * 60;
    setTimerTimeLeft(duration);
    setTimerInitialDuration(duration);
    saveTimerToLocalStorage(false, newMode, duration, duration, null, timerSelectedTaskId);
  }, [settings.pomodoroMinutes, settings.shortBreakMinutes, settings.longBreakMinutes, timerSelectedTaskId, saveTimerToLocalStorage]);

  // Listen for Auth changes and restore cloud state
  React.useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        setSyncStatus('saving');
        try {
          const userDocRef = doc(db, 'users', user.uid);
          const docSnap = await getDoc(userDocRef);
          if (docSnap.exists()) {
            const cloudData = docSnap.data();

            // Check account status
            if (cloudData.account_status === 'suspended' || cloudData.account_status === 'banned') {
              alert(`Your account has been ${cloudData.account_status}. Please contact support.`);
              await signOut(auth);
              setCurrentUser(null);
              return;
            }

            setCurrentUser(user);

            if (cloudData.state) {
              const parsedState = cloudData.state;
              setProjects(parsedState.projects || []);
              setTasks(parsedState.tasks || []);
              setHabits(parsedState.habits || []);
              setSessions(parsedState.sessions || []);
              setAchievements(parsedState.achievements || []);
              setSettings(parsedState.settings || settings);
              setStats(parsedState.stats || stats);
            }
            
            if (cloudData.timerState) {
              const { isRunning, mode, timeLeft, initialDuration, expectedEnd, selectedTaskId, lastUpdated } = cloudData.timerState;
              
              setTimerMode(mode);
              setTimerInitialDuration(initialDuration);
              setTimerSelectedTaskId(selectedTaskId || '');
              
              if (isRunning && expectedEnd && lastUpdated) {
                const now = Date.now();
                // If it was supposed to end in the past, let it just finish
                const remaining = Math.max(0, Math.round((expectedEnd - now) / 1000));
                
                setTimerExpectedEnd(expectedEnd);
                setTimerTimeLeft(remaining);
                setTimerIsRunning(true);
                
                // Write it to localStorage so other tabs know
                localStorage.setItem('timer_is_running', 'true');
                localStorage.setItem('timer_mode', mode);
                localStorage.setItem('timer_time_left', remaining.toString());
                localStorage.setItem('timer_initial_duration', initialDuration.toString());
                localStorage.setItem('timer_expected_end', expectedEnd.toString());
                localStorage.setItem('timer_selected_task_id', selectedTaskId || '');
                localStorage.setItem('timer_last_saved', now.toString());
              } else {
                setTimerIsRunning(false);
                setTimerTimeLeft(timeLeft);
                setTimerExpectedEnd(null);
                
                localStorage.setItem('timer_is_running', 'false');
                localStorage.setItem('timer_mode', mode);
                localStorage.setItem('timer_time_left', timeLeft.toString());
                localStorage.setItem('timer_initial_duration', initialDuration.toString());
                localStorage.setItem('timer_expected_end', '0');
                localStorage.setItem('timer_selected_task_id', selectedTaskId || '');
                localStorage.setItem('timer_last_saved', Date.now().toString());
              }
            }

            // Update user tracking on page load (interceptor)
            try {
              await updateDoc(userDocRef, {
                last_active_at: new Date().toISOString(),
                total_logins: (cloudData.total_logins || 0) + 1
              });
            } catch (err) {
              console.error('Failed to update tracking info', err);
            }

          } else {
            setCurrentUser(user);
            // New user, seed cloud document with a fresh, clean, minimum state
            const cleanState = getCleanState();
            setProjects(cleanState.projects);
            setTasks(cleanState.tasks);
            setHabits(cleanState.habits);
            setSessions(cleanState.sessions);
            setAchievements(cleanState.achievements);
            setStats(cleanState.stats);
            
            await setDoc(userDocRef, {
              email: user.email,
              displayName: user.displayName || 'Focus User',
              photoURL: user.photoURL || '',
              created_at: new Date().toISOString(),
              last_active_at: new Date().toISOString(),
              total_logins: 1,
              account_status: 'active',
              stats: {
                xp: cleanState.stats.xp,
                level: cleanState.stats.level,
                streakDays: cleanState.stats.streakDays,
                totalMinutes: cleanState.stats.totalMinutes,
                completedPomodoros: cleanState.stats.completedPomodoros
              },
              tasksCount: 0,
              state: cleanState,
              updatedAt: new Date().toISOString()
            });
          }
        } catch (e) {
          console.error('Failed to sync cloud state on login', e);
        } finally {
          setSyncStatus('saved');
        }
      } else {
        setCurrentUser(null);
      }
    });

    return () => unsubscribe();
  }, []);

  // Heartbeat to update user's last_active_at every 2 minutes while app is active
  React.useEffect(() => {
    if (!currentUser) return;
    
    // Initial ping
    const userDocRef = doc(db, 'users', currentUser.uid);
    updateDoc(userDocRef, {
      last_active_at: new Date().toISOString()
    }).catch(() => {});

    const interval = setInterval(() => {
      updateDoc(userDocRef, {
        last_active_at: new Date().toISOString()
      }).catch(() => {});
    }, 2 * 60 * 1000);

    return () => clearInterval(interval);
  }, [currentUser]);

  // Real-time synchronization of timer state from Firestore
  React.useEffect(() => {
    if (!currentUser) return;

    const userDocRef = doc(db, 'users', currentUser.uid);
    const unsubscribe = onSnapshot(userDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const cloudData = docSnap.data();
        if (cloudData.timerState) {
          const { isRunning, mode, timeLeft, initialDuration, expectedEnd, selectedTaskId, lastUpdated } = cloudData.timerState;
          
          // Compare with local storage to see if we need to sync
          const localLastSaved = parseInt(localStorage.getItem('timer_last_saved') || '0', 10);
          
          // Only apply if cloud update is newer than local update
          if (lastUpdated && lastUpdated > (localLastSaved + 1500)) {
            setTimerMode(mode);
            setTimerInitialDuration(initialDuration);
            setTimerSelectedTaskId(selectedTaskId || '');
            
            if (isRunning && expectedEnd) {
              const now = Date.now();
              const remaining = Math.max(0, Math.round((expectedEnd - now) / 1000));
              
              setTimerExpectedEnd(expectedEnd);
              setTimerTimeLeft(remaining);
              setTimerIsRunning(true);
              
              localStorage.setItem('timer_is_running', 'true');
              localStorage.setItem('timer_mode', mode);
              localStorage.setItem('timer_time_left', remaining.toString());
              localStorage.setItem('timer_initial_duration', initialDuration.toString());
              localStorage.setItem('timer_expected_end', expectedEnd.toString());
              localStorage.setItem('timer_selected_task_id', selectedTaskId || '');
              localStorage.setItem('timer_last_saved', lastUpdated.toString());
            } else {
              setTimerIsRunning(false);
              setTimerTimeLeft(timeLeft);
              setTimerExpectedEnd(null);
              
              localStorage.setItem('timer_is_running', 'false');
              localStorage.setItem('timer_mode', mode);
              localStorage.setItem('timer_time_left', timeLeft.toString());
              localStorage.setItem('timer_initial_duration', initialDuration.toString());
              localStorage.setItem('timer_expected_end', '0');
              localStorage.setItem('timer_selected_task_id', selectedTaskId || '');
              localStorage.setItem('timer_last_saved', lastUpdated.toString());
            }
          }
        }
      }
    });

    return () => unsubscribe();
  }, [currentUser]);

  // Listen for global announcement broadcast
  React.useEffect(() => {
    const unsubConfig = onSnapshot(doc(db, 'system', 'config'), (snapshot) => {
      if (snapshot.exists()) {
        setAnnouncement(snapshot.data().announcement || '');
      }
    }, (err) => {
      console.warn('Announcement listener blocked or empty.', err);
    });

    return () => unsubConfig();
  }, []);

  // Sync state to localStorage AND Firestore on any deep state changes
  React.useEffect(() => {
    setSyncStatus('saving');
    const newState: AppState = {
      projects,
      tasks,
      habits,
      sessions,
      achievements,
      settings,
      stats
    };
    saveState(newState);

    if (currentUser) {
      const saveToFirestore = async () => {
        try {
          const userDocRef = doc(db, 'users', currentUser.uid);
          await setDoc(userDocRef, {
            email: currentUser.email,
            displayName: currentUser.displayName || 'Focus User',
            photoURL: currentUser.photoURL || '',
            lastActive: new Date().toISOString(),
            stats: {
              xp: stats.xp,
              level: stats.level,
              streakDays: stats.streakDays,
              totalMinutes: stats.totalMinutes,
              completedPomodoros: stats.completedPomodoros
            },
            tasksCount: tasks.length,
            state: newState,
            updatedAt: new Date().toISOString()
          }, { merge: true });
        } catch (e) {
          console.error('Failed to save state to Firestore', e);
        }
      };
      saveToFirestore();
    }
    
    const t = setTimeout(() => {
      setSyncStatus('saved');
    }, 400);

    return () => clearTimeout(t);
  }, [projects, tasks, habits, sessions, achievements, settings, stats, currentUser]);

  // Sync back volume settings from stored settings
  React.useEffect(() => {
    // Initial audio setup from saved profile
    audioEngine.setVolume('master', settings.volumeMaster);
    audioEngine.setVolume('rain', settings.volumeRain);
    audioEngine.setVolume('forest', settings.volumeForest);
    audioEngine.setVolume('waves', settings.volumeWaves);
    audioEngine.setVolume('noise', settings.volumeNoise);
  }, []);

  // Award XP to user, handle level-ups
  const awardXP = React.useCallback((amount: number, reason: string) => {
    setStats(prev => {
      let newXp = prev.xp + amount;
      let newLevel = prev.level;
      const xpNeeded = newLevel * 1000;

      if (newXp >= xpNeeded) {
        newXp = newXp - xpNeeded;
        newLevel += 1;
        
        // Trigger Level-Up Celebration
        setLevelUpNotice(newLevel);
        audioEngine.init();
        audioEngine.playAlert('digital');
        
        setTimeout(() => {
          setLevelUpNotice(null);
        }, 5000);
      }

      return {
        ...prev,
        xp: newXp,
        level: newLevel
      };
    });
  }, []);

  // Check achievements after session completes
  const runAchievementsAudit = React.useCallback((updatedSessions: FocusSession[], updatedTasks: Task[], updatedHabits: Habit[]) => {
    const focusSeconds = updatedSessions.filter(s => !s.abandoned).reduce((sum, s) => sum + s.durationSeconds, 0);
    const focusMinutes = Math.floor(focusSeconds / 60);
    const pomodorosDone = updatedSessions.filter(s => s.type === 'pomodoro' && !s.abandoned).length;
    const completedTasks = updatedTasks.filter(t => t.status === 'done').length;

    setAchievements(prev => prev.map(ach => {
      if (ach.unlocked) return ach;

      let currentVal = 0;
      let shouldUnlock = false;

      switch (ach.id) {
        case 'ach_first_steps':
          currentVal = pomodorosDone;
          shouldUnlock = pomodorosDone >= 1;
          break;
        case 'ach_deep_diver':
          currentVal = focusMinutes;
          shouldUnlock = focusMinutes >= 150;
          break;
        case 'ach_task_crusher':
          currentVal = completedTasks;
          shouldUnlock = completedTasks >= 3;
          break;
        case 'ach_pomodoro_master':
          currentVal = pomodorosDone;
          shouldUnlock = pomodorosDone >= 10;
          break;
      }

      if (shouldUnlock) {
        // Award badge bonus XP!
        awardXP(ach.xpReward, `Unlocked Badge: ${ach.title}`);
        setAchievementNotice(ach.title);
        audioEngine.init();
        audioEngine.playAlert('bell');
        
        setTimeout(() => {
          setAchievementNotice(null);
        }, 5000);

        return {
          ...ach,
          unlocked: true,
          unlockedAt: new Date().toISOString(),
          progressCurrent: ach.progressTarget
        };
      }

      return {
        ...ach,
        progressCurrent: Math.min(ach.progressTarget, currentVal)
      };
    }));
  }, [awardXP]);

  // Handle completed focus / break sessions
  const handleSessionComplete = React.useCallback((type: TimerMode, durationSeconds: number, taskId: string | null, projectId: string | null) => {
    // 1. Add session record
    const newSession: FocusSession = {
      id: 's_' + Date.now(),
      type,
      startedAt: new Date(Date.now() - (durationSeconds * 1000)).toISOString(),
      completedAt: new Date().toISOString(),
      durationSeconds,
      taskId,
      projectId,
      abandoned: false
    };

    const updatedSessions = [...sessions, newSession];
    setSessions(updatedSessions);

    // 2. Increment stats
    const minutesFocused = Math.round(durationSeconds / 60);
    setStats(prev => ({
      ...prev,
      totalMinutes: prev.totalMinutes + minutesFocused,
      completedPomodoros: type === 'pomodoro' ? prev.completedPomodoros + 1 : prev.completedPomodoros
    }));

    // 3. Update task actual counts
    let updatedTasks = [...tasks];
    if (type === 'pomodoro' && taskId) {
      updatedTasks = tasks.map(t => {
        if (t.id === taskId) {
          const newActual = t.actualPomodoros + 1;
          // Auto-move task to "Done" if estimated is reached
          const newStatus = newActual >= t.estimatedPomodoros ? 'done' as const : t.status;
          return {
            ...t,
            actualPomodoros: newActual,
            status: newStatus
          };
        }
        return t;
      });
      setTasks(updatedTasks);
    }

    // 4. Award XP: 100 XP baseline + streak bonuses
    if (type === 'pomodoro') {
      const bonus = stats.streakDays * 15;
      awardXP(100 + bonus, `Completed ${minutesFocused}-minute focus session (+${bonus} streak bonus)`);
    } else {
      awardXP(50, `Successfully completed recovery break`);
    }

    // 5. Audit achievements
    runAchievementsAudit(updatedSessions, updatedTasks, habits);
  }, [sessions, tasks, habits, stats.streakDays, awardXP, runAchievementsAudit]);

  const handleTimerCompleteInApp = React.useCallback(() => {
    setTimerIsRunning(false);
    setTimerExpectedEnd(null);

    // Play alert sound based on settings
    if (settings.soundEnabled) {
      audioEngine.playAlert(settings.activeSoundPreset || 'digital');
    }

    const activeTask = tasks.find(t => t.id === timerSelectedTaskId);
    const projectId = activeTask?.projectId || null;

    // Trigger complete session hook (XP award, log stats, unlock achievements)
    handleSessionComplete(timerMode, timerInitialDuration, timerSelectedTaskId || null, projectId);

    // Auto transition logic
    if (timerMode === 'pomodoro') {
      const nextMode = 'shortBreak';
      setTimerMode(nextMode);
      const duration = settings.shortBreakMinutes * 60;
      setTimerTimeLeft(duration);
      setTimerInitialDuration(duration);
      
      if (settings.autoStartBreaks) {
        setTimeout(() => {
          const endTimestamp = Date.now() + (duration * 1000);
          setTimerExpectedEnd(endTimestamp);
          setTimerIsRunning(true);
          saveTimerToLocalStorage(true, nextMode, duration, duration, endTimestamp, timerSelectedTaskId);
        }, 1000);
      } else {
        saveTimerToLocalStorage(false, nextMode, duration, duration, null, timerSelectedTaskId);
      }
    } else {
      const nextMode = 'pomodoro';
      setTimerMode(nextMode);
      const duration = settings.pomodoroMinutes * 60;
      setTimerTimeLeft(duration);
      setTimerInitialDuration(duration);

      if (settings.autoStartPomodoros) {
        setTimeout(() => {
          const endTimestamp = Date.now() + (duration * 1000);
          setTimerExpectedEnd(endTimestamp);
          setTimerIsRunning(true);
          saveTimerToLocalStorage(true, nextMode, duration, duration, endTimestamp, timerSelectedTaskId);
        }, 1000);
      } else {
        saveTimerToLocalStorage(false, nextMode, duration, duration, null, timerSelectedTaskId);
      }
    }
  }, [timerMode, timerInitialDuration, timerSelectedTaskId, tasks, settings, handleSessionComplete, saveTimerToLocalStorage]);

  // Restore timer state on boot if within 15 minutes
  React.useEffect(() => {
    const savedIsRunning = localStorage.getItem('timer_is_running') === 'true';
    const savedMode = (localStorage.getItem('timer_mode') || 'pomodoro') as TimerMode;
    const savedTimeLeft = parseInt(localStorage.getItem('timer_time_left') || '0', 10);
    const savedInitialDuration = parseInt(localStorage.getItem('timer_initial_duration') || '0', 10);
    const savedExpectedEnd = parseInt(localStorage.getItem('timer_expected_end') || '0', 10);
    const savedSelectedTaskId = localStorage.getItem('timer_selected_task_id') || '';
    const savedLastSaved = parseInt(localStorage.getItem('timer_last_saved') || '0', 10);

    if (savedIsRunning && savedExpectedEnd && savedLastSaved) {
      const now = Date.now();
      const elapsedSinceClose = now - savedLastSaved;
      
      // If closed and reopened within 15 minutes (15 * 60 * 1000 = 900000ms)
      if (elapsedSinceClose <= 15 * 60 * 1000) {
        const remaining = Math.max(0, Math.round((savedExpectedEnd - now) / 1000));
        setTimerMode(savedMode);
        setTimerInitialDuration(savedInitialDuration);
        setTimerSelectedTaskId(savedSelectedTaskId);
        
        if (remaining > 0) {
          setTimerTimeLeft(remaining);
          setTimerExpectedEnd(savedExpectedEnd);
          setTimerIsRunning(true);
        } else {
          // Timer finished while closed! Show it at 0 and trigger completion
          setTimerTimeLeft(0);
          setTimerExpectedEnd(null);
          setTimerIsRunning(false);
          setTimeout(() => {
            handleTimerCompleteInApp();
          }, 1000);
        }
      } else {
        localStorage.removeItem('timer_is_running');
        localStorage.removeItem('timer_expected_end');
      }
    }
  }, [handleTimerCompleteInApp]);

  // Periodic save of timeLeft when running, and ticking drift correction
  React.useEffect(() => {
    let interval: any = null;
    if (timerIsRunning && timerExpectedEnd) {
      interval = setInterval(() => {
        const now = Date.now();
        const remaining = Math.max(0, Math.round((timerExpectedEnd - now) / 1000));
        setTimerTimeLeft(remaining);
        
        localStorage.setItem('timer_time_left', remaining.toString());
        localStorage.setItem('timer_last_saved', now.toString());

        if (remaining <= 0) {
          clearInterval(interval);
          handleTimerCompleteInApp();
        }
      }, 500);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerIsRunning, timerExpectedEnd, handleTimerCompleteInApp]);

  // Update tab title with countdown
  React.useEffect(() => {
    const min = Math.floor(timerTimeLeft / 60);
    const sec = timerTimeLeft % 60;
    const formatted = `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
    const statusText = timerMode === 'pomodoro' ? 'Focus' : 'Break';
    
    if (timerIsRunning) {
      document.title = `[${formatted}] ${statusText} | Pomodoro Pro`;
    } else {
      document.title = 'Pomodoro Pro — Productivity Suite';
    }
  }, [timerTimeLeft, timerIsRunning, timerMode]);

  // Import external backup JSON state
  const handleImportState = (newState: AppState) => {
    setProjects(newState.projects);
    setTasks(newState.tasks);
    setHabits(newState.habits);
    setSessions(newState.sessions);
    setAchievements(newState.achievements);
    setSettings(newState.settings);
    setStats(newState.stats);
    
    // Save to localStorage
    saveState(newState);
  };

  // Compile export state
  const handleExportState = (): AppState => {
    return {
      projects,
      tasks,
      habits,
      sessions,
      achievements,
      settings,
      stats
    };
  };

  // Grab active theme styles safely
  const activeTheme: AppTheme = settings.activeTheme === 'system' ? systemTheme : (settings.activeTheme || 'dark');
  const styles = THEME_MAP[activeTheme] || THEME_MAP['dark'];

  // Define if the user is classified as Admin
  const isAdmin = currentUser && currentUser.email === 'yoursalfred@gmail.com';

  return (
    <div className={`min-h-screen transition-colors duration-300 font-sans ${styles.bodyBg} relative overflow-hidden`}>
      <InteractiveBackground theme={activeTheme} />
      <div className="flex h-screen overflow-hidden relative z-10">
        
        {/* SIDEBAR NAVIGATION GRID */}
        <Sidebar 
          currentTab={currentTab} 
          setCurrentTab={setCurrentTab} 
          theme={activeTheme}
          xp={stats.xp}
          level={stats.level}
          streak={stats.streakDays}
          currentUser={currentUser}
          onAuthClick={() => setIsAuthModalOpen(true)}
          isAdmin={!!isAdmin}
        />

        {/* MAIN VIEWS WORKSPACE */}
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          
          {/* HEADER BACKDROP */}
          <header className={`px-6 py-4 flex items-center justify-between z-10 ${styles.headerBg}`}>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2.5">
                  <Ship className="w-6 h-6 text-indigo-600 dark:text-indigo-400 shrink-0" strokeWidth={2} />
                  <div className="flex items-center gap-2">
                    <h1 className="font-bold tracking-tight text-xl text-neutral-900 dark:text-white font-serif">Helm</h1>
                    <span className="text-[9px] px-1.5 py-0.5 rounded border border-indigo-200 dark:border-indigo-500/30 text-indigo-600 dark:text-indigo-400 font-mono tracking-widest uppercase">Pomodoro</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Offline and state sync indicators */}
            <div className="flex items-center gap-4">
              
              {/* Connection status indicator */}
              <div className="group relative flex items-center justify-center w-6 h-6 rounded-full hover:bg-neutral-500/10 transition-colors cursor-help">
                <div 
                  className={`w-2 h-2 rounded-full ${
                    connectionState === 'online' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]' : 
                    connectionState === 'offline' ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.8)] animate-pulse' : 
                    'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)] animate-pulse'
                  }`}
                />
                
                {/* Tooltip */}
                <div className="absolute top-full right-0 mt-2 whitespace-nowrap bg-neutral-900/95 backdrop-blur-md border border-neutral-700/50 text-neutral-200 text-xs py-1.5 px-3 rounded-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 shadow-xl font-mono flex flex-col gap-0.5">
                  <span className="font-bold text-white">
                    {connectionState === 'online' ? 'Online' : 
                     connectionState === 'offline' ? 'Offline' : 
                     'Connecting'}
                  </span>
                  {connectionState === 'offline' && (
                    <span className="text-[10px] text-neutral-400">
                      Last connected: {
                        (() => {
                          const diff = Date.now() - lastOnlineTime;
                          const mins = Math.floor(diff / 60000);
                          if (mins < 1) return 'just now';
                          if (mins < 60) return `${mins}m ago`;
                          return `${Math.floor(mins / 60)}h ago`;
                        })()
                      }
                    </span>
                  )}
                  {connectionState === 'slow' && (
                    <span className="text-[10px] text-neutral-400">Slow Internet</span>
                  )}
                </div>
              </div>

              {/* Profile card / Trigger button */}
              {currentUser ? (
                <button 
                  onClick={() => setIsAuthModalOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/15 border border-indigo-500/20 text-indigo-300 text-xs font-mono transition-all cursor-pointer"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="max-w-[120px] truncate">{currentUser.email}</span>
                </button>
              ) : (
                <button 
                  onClick={() => setIsAuthModalOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold font-mono tracking-wide transition-all cursor-pointer shadow-md"
                >
                  <span>Login</span>
                </button>
              )}
            </div>
          </header>

          {/* MAIN TAB PAGES RENDERING AREA */}
          <main className="flex-1 overflow-y-auto p-6 pb-28 md:p-8 md:pb-28">
            {currentTab === 'timer' && (
              <Dashboard 
                theme={activeTheme}
                tasks={tasks}
                projects={projects}
                setTasks={setTasks}
                stats={stats}
                settings={settings}
                onSessionComplete={handleSessionComplete}
                volumeSettings={volumeSettings}
                setVolumeSettings={setVolumeSettings}
                announcement={announcement}
                
                timerMode={timerMode}
                timerIsRunning={timerIsRunning}
                timerTimeLeft={timerTimeLeft}
                timerInitialDuration={timerInitialDuration}
                timerSelectedTaskId={timerSelectedTaskId}
                setTimerSelectedTaskId={setTimerSelectedTaskId}
                startTimer={startTimer}
                pauseTimer={pauseTimer}
                resetTimer={resetTimer}
                skipTimer={skipTimer}
                setTimerMode={changeTimerMode}
              />
            )}

            {currentTab === 'projects' && (
              <ProjectsTasks 
                theme={activeTheme}
                projects={projects}
                tasks={tasks}
                setProjects={setProjects}
                setTasks={setTasks}
              />
            )}

            {currentTab === 'analytics' && (
              <AnalyticsView 
                theme={activeTheme}
                sessions={sessions}
                tasks={tasks}
                projects={projects}
              />
            )}

            {currentTab === 'achievements' && (
              <AchievementsView 
                theme={activeTheme}
                achievements={achievements}
                stats={stats}
              />
            )}

            {currentTab === 'settings' && (
              <SettingsView 
                theme={activeTheme}
                settings={settings}
                setSettings={setSettings}
                onImportState={handleImportState}
                onExportState={handleExportState}
                isAdmin={isAdmin}
                onAdminClick={() => setCurrentTab('admin')}
              />
            )}

            {currentTab === 'about' && (
              <AboutView 
                theme={activeTheme}
                currentUser={currentUser}
                onAuthClick={() => setIsAuthModalOpen(true)}
              />
            )}

            {currentTab === 'admin' && isAdmin && (
              <AdminPanel theme={activeTheme} currentUser={currentUser} />
            )}

            {currentTab === 'admin' && !isAdmin && (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center h-full">
                <AlertCircle className="w-16 h-16 text-rose-500 mb-6 mx-auto opacity-80" />
                <h2 className="text-3xl font-display font-bold text-neutral-800 dark:text-white mb-3">Administrator Access Required</h2>
                <p className="text-neutral-500 dark:text-neutral-400 max-w-md mx-auto mb-8 leading-relaxed">
                  The Helm Command Center is restricted. You must be authenticated with valid administrator credentials to view this module.
                </p>
                <button 
                  onClick={() => setCurrentTab('timer')}
                  className="px-6 py-3 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl font-bold transition-all shadow-lg hover:shadow-indigo-500/25"
                >
                  Return to Dashboard
                </button>
              </div>
            )}
          </main>

        </div>

      </div>

      {/* FLOAT FLOATING CELEBRATION CARDS / POPUPS */}
      {/* 1. LEVEL UP CELEBRATION */}
      {levelUpNotice && (
        <div className="fixed bottom-20 md:bottom-6 right-6 p-5 rounded-2xl bg-indigo-600 text-white shadow-2xl z-50 max-w-sm border border-indigo-400/30 animate-bounce flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center font-black text-2xl">
            🎉
          </div>
          <div>
            <h4 className="font-bold text-sm tracking-tight">Level Up Reached!</h4>
            <p className="text-xs text-indigo-100 mt-0.5 leading-normal">You advanced to **Level {levelUpNotice} Focus Master**. Play audio mix presets to celebrate!</p>
          </div>
        </div>
      )}

      {/* 2. ACHIEVEMENT UNLOCKED */}
      {achievementNotice && (
        <div className="fixed bottom-20 md:bottom-6 right-6 p-5 rounded-2xl bg-emerald-600 text-white shadow-2xl z-50 max-w-sm border border-emerald-400/30 animate-pulse flex items-center gap-4">
          <div className="p-2.5 rounded-full bg-white/20 flex items-center justify-center">
            <Trophy className="w-6 h-6 fill-current" />
          </div>
          <div>
            <h4 className="font-bold text-sm tracking-tight">Badge Unlocked!</h4>
            <p className="text-xs text-emerald-100 mt-0.5 leading-normal">You unlocked: **{achievementNotice}**. Check details in the badges directory.</p>
          </div>
        </div>
      )}

      {/* 3. FIREBASE AUTH MODAL OVERLAY */}
      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
        currentUser={currentUser} 
        theme={activeTheme} 
      />

    </div>
  );
}
