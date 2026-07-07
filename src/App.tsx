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
  Trophy
} from 'lucide-react';

import { AppState, Project, Task, Habit, FocusSession, Achievement, AppSettings, UserStats, TimerMode } from './types';
import { loadState, saveState } from './utils/appState';
import { THEME_MAP } from './utils/themeUtils';
import { audioEngine } from './utils/AudioEngine';

// Firebase imports
import { auth, db, doc, setDoc, getDoc, onSnapshot, onAuthStateChanged } from './utils/firebase';

// Components
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ProjectsTasks from './components/ProjectsTasks';
import KanbanBoard from './components/KanbanBoard';
import HabitTracker from './components/HabitTracker';
import AnalyticsView from './components/AnalyticsView';
import AchievementsView from './components/AchievementsView';
import SettingsView from './components/SettingsView';
import AdminPanel from './components/AdminPanel';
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
          } else {
            // New user, seed cloud document with current local/default state
            const currentState: AppState = {
              projects,
              tasks,
              habits,
              sessions,
              achievements,
              settings,
              stats
            };
            await setDoc(userDocRef, {
              email: user.email,
              displayName: user.displayName || 'Focus User',
              photoURL: user.photoURL || '',
              lastActive: new Date().toISOString(),
              stats: {
                xp: stats.xp,
                level: stats.level,
                streakDays: stats.streakDays,
                totalMinutes: stats.totalMinutes,
                completedPomodoros: stats.completedPomodoros
              },
              tasksCount: tasks.length,
              state: currentState,
              updatedAt: new Date().toISOString()
            });
          }
        } catch (e) {
          console.error('Failed to sync cloud state on login', e);
        } finally {
          setSyncStatus('saved');
        }
      }
    });

    return () => unsubscribe();
  }, []);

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

  // Grab active theme styles
  const styles = THEME_MAP[settings.activeTheme];

  // Define if the user is classified as Admin
  const isAdmin = currentUser && (
    currentUser.email === 'yoursalfred@gmail.com' ||
    currentUser.email?.startsWith('admin') ||
    currentUser.email?.endsWith('.admin')
  );

  return (
    <div className={`min-h-screen transition-colors duration-300 font-sans ${styles.bodyBg}`}>
      <div className="flex h-screen overflow-hidden">
        
        {/* SIDEBAR NAVIGATION GRID */}
        <Sidebar 
          currentTab={currentTab} 
          setCurrentTab={setCurrentTab} 
          theme={settings.activeTheme}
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
              <span className="text-xs font-bold font-mono tracking-wide text-neutral-400 capitalize hidden sm:inline">Active view /</span>
              <h2 className="text-sm font-bold text-white capitalize tracking-wide font-mono">
                {currentTab === 'timer' ? '🎛️ focus deck' : currentTab === 'admin' ? '👑 team admin panel' : `📂 ${currentTab} panel`}
              </h2>
            </div>

            {/* Offline and state sync indicators */}
            <div className="flex items-center gap-4">
              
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
                  <span>Connect Cloud</span>
                </button>
              )}

              {/* Sync check dots */}
              <div className="flex items-center gap-1.5 text-xs font-mono text-neutral-500 font-bold bg-neutral-500/5 px-2.5 py-1.5 rounded-xl border border-neutral-500/10">
                {syncStatus === 'saved' ? (
                  <>
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span className="text-emerald-400 hidden sm:inline">Offline Synced</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                    <span className="text-indigo-400 hidden sm:inline">Syncing...</span>
                  </>
                )}
              </div>
            </div>
          </header>

          {/* MAIN TAB PAGES RENDERING AREA */}
          <main className="flex-1 overflow-y-auto p-6 md:p-8">
            {currentTab === 'timer' && (
              <Dashboard 
                theme={settings.activeTheme}
                tasks={tasks}
                projects={projects}
                setTasks={setTasks}
                stats={stats}
                settings={settings}
                onSessionComplete={handleSessionComplete}
                volumeSettings={volumeSettings}
                setVolumeSettings={setVolumeSettings}
                announcement={announcement}
              />
            )}

            {currentTab === 'projects' && (
              <ProjectsTasks 
                theme={settings.activeTheme}
                projects={projects}
                tasks={tasks}
                setProjects={setProjects}
                setTasks={setTasks}
              />
            )}

            {currentTab === 'kanban' && (
              <KanbanBoard 
                theme={settings.activeTheme}
                tasks={tasks}
                projects={projects}
                setTasks={setTasks}
                onAwardXP={(amt, reason) => awardXP(amt, reason)}
              />
            )}

            {currentTab === 'habits' && (
              <HabitTracker 
                theme={settings.activeTheme}
                habits={habits}
                setHabits={setHabits}
                onAwardXP={(amt, reason) => awardXP(amt, reason)}
              />
            )}

            {currentTab === 'analytics' && (
              <AnalyticsView 
                theme={settings.activeTheme}
                sessions={sessions}
                tasks={tasks}
                projects={projects}
              />
            )}

            {currentTab === 'achievements' && (
              <AchievementsView 
                theme={settings.activeTheme}
                achievements={achievements}
                stats={stats}
              />
            )}

            {currentTab === 'settings' && (
              <SettingsView 
                theme={settings.activeTheme}
                settings={settings}
                setSettings={setSettings}
                onImportState={handleImportState}
                onExportState={handleExportState}
              />
            )}

            {currentTab === 'admin' && isAdmin && (
              <AdminPanel theme={settings.activeTheme} />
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
        theme={settings.activeTheme} 
      />

    </div>
  );
}
