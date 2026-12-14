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
import { THEME_MAP, normalizeThemePreference, resolveActiveTheme } from './utils/themeUtils';
import { audioEngine } from './utils/AudioEngine';
import { getNextFocusRound } from './utils/timerCycle';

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
  const [currentTab, setCurrentTab] = React.useState<string>("timer");
  
  // Ensure we don't stay on a hidden tab
  React.useEffect(() => {
    if (settings.hiddenTabs?.includes(currentTab)) {
      setCurrentTab('timer');
    }
  }, [settings.hiddenTabs, currentTab]);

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
  const [completedFocusRounds, setCompletedFocusRounds] = React.useState<number>(() => {
    const storedRounds = Number(localStorage.getItem('completed_focus_rounds') || 0);
    return Number.isFinite(storedRounds) ? Math.max(0, Math.floor(storedRounds)) : 0;
  });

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
          completedFocusRounds: Number(localStorage.getItem('completed_focus_rounds') || 0),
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

  const applyTimerPreset = React.useCallback((focus: number, shortBreak: number, longBreak: number) => {
    setSettings(prev => ({
      ...prev,
      pomodoroMinutes: focus,
      shortBreakMinutes: shortBreak,
      longBreakMinutes: longBreak
    }));
    if (!timerIsRunning) {
      setTimerMode('pomodoro');
      setTimerTimeLeft(focus * 60);
      setTimerInitialDuration(focus * 60);
      setTimerExpectedEnd(null);
      saveTimerToLocalStorage(false, 'pomodoro', focus * 60, focus * 60, null, timerSelectedTaskId);
    }
  }, [timerIsRunning, timerSelectedTaskId, saveTimerToLocalStorage]);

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
              setSettings({
                ...settings,
                ...(parsedState.settings || {}),
                activeTheme: normalizeThemePreference(parsedState.settings?.activeTheme),
                activeFont: 'inter',
              });
              setStats(parsedState.stats || stats);
            }
            
            if (cloudData.timerState) {
              const { isRunning, mode, timeLeft, initialDuration, expectedEnd, selectedTaskId, lastUpdated, completedFocusRounds: cloudCompletedFocusRounds } = cloudData.timerState;
              
              setTimerMode(mode);
              setTimerInitialDuration(initialDuration);
              setTimerSelectedTaskId(selectedTaskId || '');
              const restoredRounds = Number(cloudCompletedFocusRounds);
              const safeRestoredRounds = Number.isFinite(restoredRounds)
                ? Math.max(0, Math.floor(restoredRounds))
                : Number(localStorage.getItem('completed_focus_rounds') || 0);
              setCompletedFocusRounds(safeRestoredRounds);
              localStorage.setItem('completed_focus_rounds', String(safeRestoredRounds));
              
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
          const { isRunning, mode, timeLeft, initialDuration, expectedEnd, selectedTaskId, lastUpdated, completedFocusRounds: cloudCompletedFocusRounds } = cloudData.timerState;
          
          // Compare with local storage to see if we need to sync
          const localLastSaved = parseInt(localStorage.getItem('timer_last_saved') || '0', 10);
          
          // Only apply if cloud update is newer than local update
          if (lastUpdated && lastUpdated > (localLastSaved + 1500)) {
            setTimerMode(mode);
            setTimerInitialDuration(initialDuration);
            setTimerSelectedTaskId(selectedTaskId || '');
            const restoredRounds = Number(cloudCompletedFocusRounds);
            const safeRestoredRounds = Number.isFinite(restoredRounds)
              ? Math.max(0, Math.floor(restoredRounds))
              : Number(localStorage.getItem('completed_focus_rounds') || 0);
            setCompletedFocusRounds(safeRestoredRounds);
            localStorage.setItem('completed_focus_rounds', String(safeRestoredRounds));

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
          return {
            ...t,
            actualPomodoros: newActual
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
      const transition = getNextFocusRound(completedFocusRounds, settings.roundsBeforeLongBreak || 4);
      const nextMode: TimerMode = transition.mode;
      const nextCompletedRounds = transition.completedRounds;
      const takeLongBreak = nextMode === 'longBreak';
      setCompletedFocusRounds(nextCompletedRounds);
      localStorage.setItem('completed_focus_rounds', String(nextCompletedRounds));
      setTimerMode(nextMode);
      const duration = (takeLongBreak ? settings.longBreakMinutes : settings.shortBreakMinutes) * 60;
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
  }, [timerMode, timerInitialDuration, timerSelectedTaskId, tasks, settings, completedFocusRounds, handleSessionComplete, saveTimerToLocalStorage]);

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
      document.title = `[${formatted}] ${statusText} | Helm.Productivity`;
    } else {
      document.title = 'Helm.Productivity — Pomodoro timer';
    }
  }, [timerTimeLeft, timerIsRunning, timerMode]);

  // Import external backup JSON state
  const handleImportState = (newState: AppState) => {
    setProjects(newState.projects);
    setTasks(newState.tasks);
    setHabits(newState.habits);
    setSessions(newState.sessions);
    setAchievements(newState.achievements);
    const importedSettings: AppSettings = {
      ...newState.settings,
      activeTheme: normalizeThemePreference(newState.settings?.activeTheme),
      activeFont: 'inter',
    };
    setSettings(importedSettings);
    setStats(newState.stats);
    
    // Save to localStorage
    saveState({ ...newState, settings: importedSettings });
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

  // Grab active theme & font styles safely according to Helm UI guidelines
  const activeTheme: AppTheme = resolveActiveTheme(settings.activeTheme, systemTheme);
  const activeFont = 'inter';

  React.useEffect(() => {
    document.documentElement.setAttribute('data-theme', activeTheme);
    document.documentElement.classList.toggle('dark', activeTheme === 'dark');
    document.documentElement.setAttribute('data-font', activeFont);
    document.documentElement.style.colorScheme = activeTheme;
  }, [activeTheme, activeFont]);

  const styles = THEME_MAP[activeTheme] || THEME_MAP['slate'];

  // Define if the user is classified as Admin
  const isAdmin = currentUser && currentUser.email === 'yoursalfred@gmail.com';

  return (
    <div className={`min-h-screen transition-colors duration-300 font-sans ${styles.bodyBg} relative overflow-hidden`}>
      <a className="skip-link" href="#app-main">Skip to content</a>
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
          hiddenTabs={settings.hiddenTabs}
        />

        {/* MAIN VIEWS WORKSPACE */}
        <div className="relative flex-1 min-w-0 h-full overflow-hidden">
          
          {/* HEADER BACKDROP */}
          <header className="nav absolute top-0 left-0 right-0 h-16 sm:h-20 z-30 bg-[var(--app-bg)] border-b border-[var(--card-border)]">
            <div className="wrap h-full flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <img src="/logo.svg" alt="" aria-hidden="true" className="h-7 w-7 shrink-0 object-contain" />
                <span className="font-semibold text-base sm:text-lg text-[var(--text-primary)] tracking-tight">Helm.Productivity</span>
              </div>
            </div>

            {/* Offline and state sync indicators */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Connection status indicator */}
              <div className="flex items-center gap-1.5 sm:gap-2 px-2.5 py-1 sm:px-3 sm:py-1.5 text-[11px] sm:text-xs font-mono">
                <div 
                  className={`w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full ${
                    connectionState === 'online' ? 'bg-zinc-900 dark:bg-zinc-100' : 
                    connectionState === 'offline' ? 'bg-zinc-400 dark:bg-zinc-600' : 
                    'bg-zinc-500 animate-pulse'
                  }`}
                />
                <span className="capitalize font-semibold text-[var(--text-primary)] hidden sm:inline">{connectionState}</span>
              </div>

              {/* Profile card / Trigger button */}
              {currentUser ? (
                <button 
                  onClick={() => setIsAuthModalOpen(true)}
                  className="flex items-center gap-1.5 sm:gap-2 min-h-[44px] px-3 py-0 sm:px-4 tactile-btn text-[11px] sm:text-xs font-mono cursor-pointer"
                >
                  <span className="w-2 h-2 rounded-full bg-zinc-900 dark:bg-zinc-100"></span>
                  <span className="max-w-[100px] sm:max-w-[140px] truncate text-[var(--text-primary)] font-semibold">{currentUser.email}</span>
                </button>
              ) : (
                <button 
                  onClick={() => setIsAuthModalOpen(true)}
                  className="min-h-[44px] px-3 py-0 sm:px-4 tactile-btn-primary text-xs font-medium cursor-pointer"
                >
                  Sign in to sync
                </button>
              )}
            </div>
                      </div>
          </header>

          {/* MAIN TAB PAGES RENDERING AREA */}
          <main id="app-main" className="app-main relative h-full overflow-y-auto overscroll-contain">
            {currentTab === 'timer' && (
              <Dashboard
                theme={activeTheme}
                tasks={tasks}
                projects={projects}
                setTasks={setTasks}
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
                completedFocusRounds={completedFocusRounds}
                roundsBeforeLongBreak={settings.roundsBeforeLongBreak || 4}
                onApplyPreset={applyTimerPreset}
              />
            )}

            {currentTab === 'projects' && (
              <section className="app-page-section min-h-screen pt-20 sm:pt-24 pb-28">
                <div className="wrap">
                  <ProjectsTasks
                    theme={activeTheme}
                    projects={projects}
                    tasks={tasks}
                    setProjects={setProjects}
                    setTasks={setTasks}
                  />
                </div>
              </section>
            )}

            {currentTab === 'analytics' && (
              <section className="app-page-section min-h-screen pt-20 sm:pt-24 pb-28">
                <div className="wrap">
                  <AnalyticsView
                    theme={activeTheme}
                    sessions={sessions}
                    tasks={tasks}
                    habits={habits}
                    projects={projects}
                    stats={stats}
                  />
                </div>
              </section>
            )}

            {currentTab === 'achievements' && (
              <section className="app-page-section min-h-screen pt-20 sm:pt-24 pb-28">
                <div className="wrap">
                  <AchievementsView
                    theme={activeTheme}
                    achievements={achievements}
                    stats={stats}
                  />
                </div>
              </section>
            )}

            {currentTab === 'settings' && (
              <section className="app-page-section min-h-screen pt-20 sm:pt-24 pb-28">
                <div className="wrap">
                  <SettingsView
                    theme={activeTheme}
                    settings={settings}
                    setSettings={setSettings}
                    onImportState={handleImportState}
                    onExportState={handleExportState}
                    isAdmin={isAdmin}
                    onAdminClick={() => setCurrentTab('admin')}
                  />
                </div>
              </section>
            )}

            {currentTab === 'about' && (
              <section className="app-page-section min-h-screen pt-20 sm:pt-24 pb-28">
                <div className="wrap">
                  <AboutView
                    theme={activeTheme}
                    currentUser={currentUser}
                    onAuthClick={() => setIsAuthModalOpen(true)}
                  />
                </div>
              </section>
            )}

            {currentTab === 'admin' && isAdmin && (
              <section className="app-page-section min-h-screen pt-20 sm:pt-24 pb-28">
                <div className="wrap">
                  <AdminPanel theme={activeTheme} currentUser={currentUser} />
                </div>
              </section>
            )}

            {currentTab === 'admin' && !isAdmin && (
              <section className="app-page-section min-h-screen pt-20 sm:pt-24 pb-28 flex items-center justify-center">
                <div className="wrap flex flex-col items-center text-center">
                  <AlertCircle className="w-12 h-12 text-[var(--text-secondary)] mb-4" aria-hidden="true" />
                  <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-2">Administrator access required</h2>
                  <p className="text-sm text-[var(--text-secondary)] max-w-md mb-6">
                    This workspace is available to authorized administrators.
                  </p>
                  <button
                    type="button"
                    onClick={() => setCurrentTab('timer')}
                    className="min-h-[44px] px-4 tactile-btn-primary text-sm"
                  >
                    Return to timer
                  </button>
                </div>
              </section>
            )}

          </main>

        </div>

      </div>

      {/* FLOAT FLOATING CELEBRATION CARDS / POPUPS */}
      {/* 1. LEVEL UP CELEBRATION */}
      {levelUpNotice && (
        <div className="fixed bottom-14 right-6 p-4 rounded-md bg-zinc-900 text-white z-50 max-w-sm border border-zinc-700 flex items-center justify-between gap-3 text-xs">
          <div>
            <h4 className="font-semibold">Level Up Reached</h4>
            <p className="text-zinc-300 mt-0.5">Advanced to Level {levelUpNotice}.</p>
          </div>
          <button 
            onClick={() => setLevelUpNotice(null)} 
            className="text-zinc-400 hover:text-white px-2 py-1 border border-zinc-700 rounded text-[11px]"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 2. ACHIEVEMENT UNLOCKED */}
      {achievementNotice && (
        <div className="fixed bottom-14 right-6 p-4 rounded-md bg-zinc-900 text-white z-50 max-w-sm border border-zinc-700 flex items-center justify-between gap-3 text-xs">
          <div>
            <h4 className="font-semibold">Achievement Unlocked</h4>
            <p className="text-zinc-300 mt-0.5">{achievementNotice}</p>
          </div>
          <button 
            onClick={() => setAchievementNotice(null)} 
            className="text-zinc-400 hover:text-white px-2 py-1 border border-zinc-700 rounded text-[11px]"
          >
            Dismiss
          </button>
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
