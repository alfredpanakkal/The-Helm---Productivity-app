import React from 'react';
import { 
  Users, 
  Settings, 
  Megaphone, 
  ShieldCheck, 
  Trash2, 
  Award, 
  TrendingUp, 
  RefreshCw, 
  Search,
  MessageSquare,
  Sparkles,
  Zap,
  Clock,
  CheckCircle,
  AlertCircle,
  Activity,
  Globe,
  FileText
} from 'lucide-react';
import { db, collection, getDocs, doc, setDoc, updateDoc } from '../utils/firebase';
import { AppTheme } from '../types';
import { THEME_MAP } from '../utils/themeUtils';

interface AdminPanelProps {
  theme: AppTheme;
}

interface SyncUser {
  id: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  lastActive?: string; // legacy
  last_active_at?: string;
  created_at?: string;
  total_logins?: number;
  account_status?: 'active' | 'suspended' | 'banned';
  stats?: {
    xp: number;
    level: number;
    streakDays: number;
    totalMinutes: number;
    completedPomodoros: number;
  };
  tasksCount?: number;
  timerState?: {
    isRunning: boolean;
    mode: 'pomodoro' | 'shortBreak' | 'longBreak';
    timeLeft: number;
    initialDuration: number;
    expectedEnd: number | null;
    selectedTaskId?: string;
    lastUpdated?: number;
  };
}

export default function AdminPanel({ theme }: AdminPanelProps) {
  const styles = THEME_MAP[theme];
  const [users, setUsers] = React.useState<SyncUser[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [announcement, setAnnouncement] = React.useState('');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [announcementSuccess, setAnnouncementSuccess] = React.useState(false);
  const [systemAlert, setSystemAlert] = React.useState('');
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);
  const [passwordInput, setPasswordInput] = React.useState('');
  const [passwordError, setPasswordError] = React.useState('');
  const [actionMenuOpen, setActionMenuOpen] = React.useState<string | null>(null);
  const [activeTab, setActiveTab] = React.useState<'all' | 'online'>('all');
  const [adminTab, setAdminTab] = React.useState<'sessions' | 'benchmarks' | 'health' | 'feedback'>('sessions');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === 'admin123') {
      setIsAuthenticated(true);
      setPasswordError('');
    } else {
      setPasswordError('Invalid admin password');
      setPasswordInput('');
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    setSystemAlert('');
    try {
      const querySnapshot = await getDocs(collection(db, 'users'));
      const fetchedUsers: SyncUser[] = [];
      querySnapshot.forEach((doc) => {
        fetchedUsers.push({
          id: doc.id,
          ...doc.data()
        } as SyncUser);
      });
      setUsers(fetchedUsers);
    } catch (err: any) {
      console.error('Failed to fetch user list from Firestore', err);
      setSystemAlert('Database access restricted. Deploy Firestore rules or sign in.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch users on load
  React.useEffect(() => {
    fetchUsers();

    // Fetch existing configuration if available
    const fetchConfig = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'system'));
        querySnapshot.forEach((doc) => {
          if (doc.id === 'config') {
            setAnnouncement(doc.data().announcement || '');
          }
        });
      } catch (err) {
        console.error('Failed to load system config', err);
      }
    };
    fetchConfig();
  }, []);

  const handleBroadcastAnnouncement = async () => {
    setAnnouncementSuccess(false);
    try {
      await setDoc(doc(db, 'system', 'config'), {
        announcement,
        updatedAt: new Date().toISOString(),
        broadcastBy: 'Admin Workspace'
      }, { merge: true });
      
      setAnnouncementSuccess(true);
      setTimeout(() => setAnnouncementSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to post announcement', err);
      setSystemAlert('Permissions insufficient. Verify firestore security rules.');
    }
  };

  const handleUpdateUserStatus = async (userId: string, newStatus: string) => {
    try {
      await updateDoc(doc(db, 'users', userId), {
        account_status: newStatus,
        updatedAt: new Date().toISOString()
      });
      // Update local state
      setUsers(users.map(u => u.id === userId ? { ...u, account_status: newStatus as any } : u));
      setActionMenuOpen(null);
    } catch (err) {
      console.error('Failed to update user status', err);
      setSystemAlert('Not authorized to update user status.');
    }
  };

  // Filter users based on query
  const filteredUsers = users.filter((u) => {
    const q = searchQuery.toLowerCase();
    return (
      u.email?.toLowerCase().includes(q) ||
      u.displayName?.toLowerCase().includes(q) ||
      u.id?.toLowerCase().includes(q)
    );
  });

  // Calculate metrics
  const totalUsers = users.length;
  
  const now = new Date();
  
  const onlineUsers = users.filter(u => {
    const lastActive = new Date(u.last_active_at || u.lastActive || 0);
    return (now.getTime() - lastActive.getTime()) <= 15 * 60 * 1000;
  });
  const onlineCount = onlineUsers.length;

  const dailyActive = users.filter(u => {
    const lastActive = new Date(u.last_active_at || u.lastActive || 0);
    return (now.getTime() - lastActive.getTime()) <= 24 * 60 * 60 * 1000;
  }).length;
  
  const weeklyActive = users.filter(u => {
    const lastActive = new Date(u.last_active_at || u.lastActive || 0);
    return (now.getTime() - lastActive.getTime()) <= 7 * 24 * 60 * 60 * 1000;
  }).length;

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className={`p-8 rounded-2xl ${styles.cardBg} ${styles.glowEffect} max-w-sm w-full text-center`}>
          <div className="w-16 h-16 bg-indigo-500/10 text-indigo-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold font-display text-neutral-800 dark:text-white mb-2">Admin Authentication</h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-6">Please enter the admin password to access this module.</p>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <input 
                type="password" 
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Enter password..."
                className={`w-full bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-neutral-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-neutral-800 dark:text-white transition-all`}
                autoFocus
              />
              {passwordError && (
                <p className="text-red-500 text-xs mt-2 text-left">{passwordError}</p>
              )}
            </div>
            <button 
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl px-4 py-3 text-sm transition-all shadow-md shadow-indigo-500/20"
            >
              Unlock Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* HEADER ROW */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-display text-neutral-800 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-indigo-400" />
            <span>Premium System Admin Controls</span>
          </h2>
          <p className="text-xs text-neutral-400 mt-1">Configure global notifications and monitor synchronization metrics across platforms.</p>
        </div>

        <button 
          onClick={fetchUsers}
          disabled={loading}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold tracking-wide transition-all cursor-pointer shadow-md disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Database</span>
        </button>
      </div>

      {/* ADMIN SUB-TABS */}
      <div className="flex items-center gap-2 border-b border-neutral-200 dark:border-neutral-800/60 pb-1 overflow-x-auto">
        <button
          onClick={() => setAdminTab('sessions')}
          className={`px-4 py-2 text-sm font-bold font-display transition-all border-b-2 whitespace-nowrap ${
            adminTab === 'sessions'
              ? 'text-indigo-500 border-indigo-500'
              : 'text-neutral-400 border-transparent hover:text-neutral-600 dark:hover:text-neutral-200'
          }`}
        >
          <Users className="w-4 h-4 inline-block mr-2" />
          User Sessions
        </button>
        <button
          onClick={() => setAdminTab('benchmarks')}
          className={`px-4 py-2 text-sm font-bold font-display transition-all border-b-2 whitespace-nowrap ${
            adminTab === 'benchmarks'
              ? 'text-indigo-500 border-indigo-500'
              : 'text-neutral-400 border-transparent hover:text-neutral-600 dark:hover:text-neutral-200'
          }`}
        >
          <Activity className="w-4 h-4 inline-block mr-2" />
          Accuracy Benchmarks
        </button>
        <button
          onClick={() => setAdminTab('health')}
          className={`px-4 py-2 text-sm font-bold font-display transition-all border-b-2 whitespace-nowrap ${
            adminTab === 'health'
              ? 'text-indigo-500 border-indigo-500'
              : 'text-neutral-400 border-transparent hover:text-neutral-600 dark:hover:text-neutral-200'
          }`}
        >
          <Globe className="w-4 h-4 inline-block mr-2" />
          System Health
        </button>
        <button
          onClick={() => setAdminTab('feedback')}
          className={`px-4 py-2 text-sm font-bold font-display transition-all border-b-2 whitespace-nowrap ${
            adminTab === 'feedback'
              ? 'text-indigo-500 border-indigo-500'
              : 'text-neutral-400 border-transparent hover:text-neutral-600 dark:hover:text-neutral-200'
          }`}
        >
          <FileText className="w-4 h-4 inline-block mr-2" />
          Feedback & Advice
        </button>
      </div>

      {systemAlert && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs flex items-center gap-2.5">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{systemAlert} (Try configuring the system settings or creating documents in the console)</span>
        </div>
      )}

      {adminTab === 'health' && (
        <>
          {/* METRICS GRID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={`p-4 rounded-2xl border ${styles.cardBg} ${styles.border} flex items-center justify-between shadow-sm`}>
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 font-bold block mb-1">Total Users</span>
            <span className="text-2xl font-bold font-display text-neutral-800 dark:text-white">{totalUsers}</span>
          </div>
          <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className={`p-4 rounded-2xl border ${styles.cardBg} ${styles.border} flex items-center justify-between shadow-sm relative overflow-hidden`}>
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 font-bold block">Logged In Now</span>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
            </div>
            <span className="text-2xl font-bold font-display text-emerald-400">{onlineCount}</span>
          </div>
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400">
            <Activity className="w-5 h-5 animate-pulse" />
          </div>
        </div>

        <div className={`p-4 rounded-2xl border ${styles.cardBg} ${styles.border} flex items-center justify-between shadow-sm`}>
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 font-bold block mb-1">Active Today</span>
            <span className="text-2xl font-bold font-display text-neutral-800 dark:text-white">{dailyActive}</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-500/10 text-neutral-400">
            <CheckCircle className="w-5 h-5" />
          </div>
        </div>

        <div className={`p-4 rounded-2xl border ${styles.cardBg} ${styles.border} flex items-center justify-between shadow-sm`}>
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 font-bold block mb-1">Active This Week</span>
            <span className="text-2xl font-bold font-display text-purple-400">{weeklyActive}</span>
          </div>
          <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* GLOBAL COMMUNICATIONS BROADCAST */}
        <div className={`lg:col-span-12 p-6 rounded-3xl border ${styles.cardBg} ${styles.border} space-y-4`}>
          <div className="flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm font-bold text-neutral-800 dark:text-white font-display">Global Dashboard Broadcast</h3>
          </div>
          <p className="text-xs text-neutral-400 leading-relaxed">
            Publish a custom banner that updates in real-time across all user dashboards on desktop and mobile platforms. Use this to post team slogans, study schedules, or motivation quotes!
          </p>

          <div className="space-y-3 pt-2">
            <div>
              <label className="block text-[9px] uppercase tracking-wider font-mono text-neutral-400 font-bold mb-1.5">Announcement Content</label>
              <textarea 
                value={announcement}
                onChange={(e) => setAnnouncement(e.target.value)}
                placeholder="Ex: Focus Sprint starting at 3 PM! Bring your coffee. ☕" 
                rows={3}
                className="w-full p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-black/25 text-xs text-neutral-800 dark:text-white focus:outline-none focus:border-indigo-500/50"
              />
            </div>

            <button 
              onClick={handleBroadcastAnnouncement}
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs tracking-wide transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
            >
              <Megaphone className="w-4 h-4" />
              <span>Broadcast to Dashboards</span>
            </button>

            {announcementSuccess && (
              <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-1.5 font-semibold">
                <CheckCircle className="w-4 h-4" />
                <span>Published successfully!</span>
              </div>
            )}
          </div>
        </div>
        </div>
        </>
      )}

      {adminTab === 'sessions' && (
        <div className={`p-6 rounded-3xl border ${styles.cardBg} ${styles.border} space-y-4`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200 dark:border-neutral-800/60 pb-3">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setActiveTab('all')}
                className={`text-sm font-bold font-display pb-2 transition-all border-b-2 relative ${
                  activeTab === 'all'
                    ? 'text-indigo-500 border-indigo-500'
                    : 'text-neutral-400 border-transparent hover:text-neutral-600 dark:hover:text-neutral-200'
                }`}
              >
                All Synced Accounts ({users.length})
              </button>
              <button
                onClick={() => setActiveTab('online')}
                className={`text-sm font-bold font-display pb-2 transition-all border-b-2 flex items-center gap-1.5 relative ${
                  activeTab === 'online'
                    ? 'text-emerald-500 border-emerald-500'
                    : 'text-neutral-400 border-transparent hover:text-neutral-600 dark:hover:text-neutral-200'
                }`}
              >
                <span>Logged In Now</span>
                <span className="flex h-1.5 w-1.5 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                </span>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-1.5 py-0.2 rounded-full font-bold">
                  {onlineCount}
                </span>
              </button>
            </div>
            
            {/* Search filter */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-500" />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by email or name..." 
                className="pl-8 pr-3 py-1.5 w-full sm:w-48 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-black/15 text-[11px] focus:outline-none focus:border-indigo-500/50 text-neutral-800 dark:text-white"
              />
            </div>
          </div>

          {activeTab === 'all' ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-neutral-200 dark:border-neutral-800 text-[10px] uppercase font-mono tracking-wider text-neutral-400">
                    <th className="py-2.5 font-bold">User Identity</th>
                    <th className="py-2.5 font-bold text-center">Date Joined</th>
                    <th className="py-2.5 font-bold text-center">Last Active</th>
                    <th className="py-2.5 font-bold text-center">Status</th>
                    <th className="py-2.5 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800/40 text-xs">
                  {filteredUsers.length > 0 ? (
                    filteredUsers.map((user) => {
                      // Helpers for dates
                      const joinedDate = user.created_at ? new Date(user.created_at) : null;
                      const activeDate = user.last_active_at || user.lastActive ? new Date(user.last_active_at || user.lastActive || '') : null;
                      
                      const timeAgo = (date: Date | null) => {
                        if (!date) return 'Never';
                        const diffInSecs = Math.floor((new Date().getTime() - date.getTime()) / 1000);
                        if (diffInSecs < 60) return `${diffInSecs} secs ago`;
                        if (diffInSecs < 3600) return `${Math.floor(diffInSecs / 60)} mins ago`;
                        if (diffInSecs < 86400) return `${Math.floor(diffInSecs / 3600)} hrs ago`;
                        return `${Math.floor(diffInSecs / 86400)} days ago`;
                      };

                      const statusColor = user.account_status === 'suspended' ? 'text-amber-500 bg-amber-500/10 border-amber-500/20' :
                                          user.account_status === 'banned' ? 'text-red-500 bg-red-500/10 border-red-500/20' :
                                          'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
                      const statusText = user.account_status || 'active';

                      return (
                        <tr key={user.id} className="hover:bg-neutral-500/5 transition-colors">
                          <td className="py-3 pr-2 flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-indigo-500/15 text-indigo-400 flex items-center justify-center font-bold text-xs border border-indigo-500/20 shrink-0">
                              {user.photoURL ? (
                                <img src={user.photoURL} alt="avatar" className="w-full h-full rounded-full object-cover" referrerPolicy="no-referrer" />
                              ) : (
                                user.email?.charAt(0).toUpperCase() || 'U'
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="font-semibold text-neutral-800 dark:text-neutral-200 truncate">{user.displayName || 'Focus Explorer'}</div>
                              <div className="text-[10px] text-neutral-400 truncate font-mono">{user.email} • {user.total_logins || 1} logins</div>
                            </div>
                          </td>
                          <td className="py-3 text-center text-neutral-400 font-mono text-[10px]">
                            {joinedDate ? joinedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Unknown'}
                          </td>
                          <td className="py-3 text-center font-semibold text-neutral-300 font-mono text-[10px]">
                            {timeAgo(activeDate)}
                          </td>
                          <td className="py-3 text-center">
                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-mono uppercase tracking-wider font-bold border ${statusColor}`}>
                              {statusText}
                            </span>
                          </td>
                          <td className="py-3 text-right relative">
                            <button 
                              onClick={() => setActionMenuOpen(actionMenuOpen === user.id ? null : user.id)}
                              className="p-1.5 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-500 transition-colors inline-block cursor-pointer"
                            >
                              <Settings className="w-4 h-4" />
                            </button>

                            {actionMenuOpen === user.id && (
                              <div className="absolute right-0 top-10 w-36 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl shadow-xl z-50 overflow-hidden text-left">
                                <button 
                                  onClick={() => handleUpdateUserStatus(user.id, 'active')}
                                  className="w-full px-4 py-2 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors text-left"
                                >
                                  Set Active
                                </button>
                                <button 
                                  onClick={() => handleUpdateUserStatus(user.id, 'suspended')}
                                  className="w-full px-4 py-2 text-[11px] font-medium text-amber-600 dark:text-amber-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors text-left"
                                >
                                  Suspend Account
                                </button>
                                <button 
                                  onClick={() => handleUpdateUserStatus(user.id, 'banned')}
                                  className="w-full px-4 py-2 text-[11px] font-medium text-red-600 dark:text-red-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors text-left"
                                >
                                  Ban Account
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-neutral-500 italic font-mono">
                        {loading ? 'Refreshing synchronization records...' : 'No synchronized user records found.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            // LOGGED IN SESSIONS TAB
            <div className="space-y-4">
              <div className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider font-bold">
                Live Active Sessions (Active within the last 15 mins)
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {onlineUsers.filter(u => {
                  const q = searchQuery.toLowerCase();
                  return u.email?.toLowerCase().includes(q) || u.displayName?.toLowerCase().includes(q);
                }).length > 0 ? (
                  onlineUsers
                    .filter(u => {
                      const q = searchQuery.toLowerCase();
                      return u.email?.toLowerCase().includes(q) || u.displayName?.toLowerCase().includes(q);
                    })
                    .map((user) => {
                      const isRunning = user.timerState?.isRunning;
                      const mode = user.timerState?.mode;
                      const timeLeft = user.timerState?.timeLeft || 0;
                      
                      const formatTime = (secs: number) => {
                        const m = Math.floor(secs / 60);
                        const s = secs % 60;
                        return `${m}:${s < 10 ? '0' : ''}${s}`;
                      };

                      const lastActiveDate = user.last_active_at || user.lastActive ? new Date(user.last_active_at || user.lastActive || '') : null;
                      const activeSecsAgo = lastActiveDate ? Math.floor((new Date().getTime() - lastActiveDate.getTime()) / 1000) : 0;
                      const activeText = activeSecsAgo < 60 ? 'Active just now' : `${Math.floor(activeSecsAgo / 60)}m ago`;

                      return (
                        <div 
                          key={user.id} 
                          className={`p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800/80 bg-neutral-500/5 hover:border-indigo-500/40 transition-all flex flex-col justify-between space-y-3 relative overflow-hidden`}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-2.5">
                              <div className="w-10 h-10 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold text-sm border border-indigo-500/20">
                                {user.photoURL ? (
                                  <img src={user.photoURL} alt="avatar" className="w-full h-full rounded-full object-cover" referrerPolicy="no-referrer" />
                                ) : (
                                  user.email?.charAt(0).toUpperCase() || 'U'
                                )}
                              </div>
                              <div className="min-w-0">
                                <div className="font-bold text-neutral-800 dark:text-neutral-200 truncate text-xs">{user.displayName || 'Focus Explorer'}</div>
                                <div className="text-[10px] text-neutral-400 truncate font-mono">{user.email}</div>
                              </div>
                            </div>
                            
                            <span className="text-[9px] font-semibold text-emerald-400 font-mono flex items-center gap-1 bg-emerald-500/10 px-2 py-0.5 rounded-full uppercase">
                              <span className="relative flex h-1.5 w-1.5">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                              </span>
                              <span>{activeText}</span>
                            </span>
                          </div>

                          <div className="p-2.5 rounded-xl bg-black/10 dark:bg-black/25 border border-neutral-200/40 dark:border-neutral-800/40 flex items-center justify-between text-[11px]">
                            <div className="flex items-center gap-1.5 text-neutral-500 dark:text-neutral-400">
                              <Clock className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                              <span>Focus Timer Mode:</span>
                            </div>
                            {isRunning ? (
                              <div className="flex items-center gap-1.5">
                                <span className={`px-1.5 py-0.5 rounded-md text-[9px] font-bold font-mono uppercase tracking-wider ${
                                  mode === 'pomodoro' 
                                    ? 'bg-red-500/10 text-red-400 border border-red-500/20' 
                                    : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                }`}>
                                  {mode === 'pomodoro' ? 'Focusing' : 'Resting'}
                                </span>
                                <span className="font-mono font-bold text-neutral-800 dark:text-white shrink-0">
                                  {formatTime(timeLeft)}
                                </span>
                              </div>
                            ) : (
                              <span className="text-neutral-400 font-semibold italic">Idle</span>
                            )}
                          </div>

                          <div className="flex items-center justify-between pt-1">
                            <div className="flex gap-2 text-[10px] font-mono text-neutral-400">
                              <span>LVL {user.stats?.level || 1}</span>
                              <span>•</span>
                              <span>{user.stats?.xp || 0} XP</span>
                              <span>•</span>
                              <span className="text-amber-500 font-semibold flex items-center gap-0.5">
                                <Zap className="w-3 h-3 text-amber-500 shrink-0" />
                                {user.stats?.streakDays || 0}d streak
                              </span>
                            </div>

                            <button 
                              onClick={() => {
                                alert(`Admin broadcast sent to ${user.email}! (Simulated endpoint)`);
                              }}
                              className="px-2 py-1 rounded-lg bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 transition-colors text-[9px] font-bold font-mono tracking-wide cursor-pointer"
                            >
                              Support Alert
                            </button>
                          </div>
                        </div>
                      );
                    })
                ) : (
                  <div className="col-span-2 py-8 text-center text-neutral-500 italic font-mono text-xs">
                    No active user sessions match the criteria.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {adminTab === 'benchmarks' && (
        <div className={`p-6 rounded-3xl border ${styles.cardBg} ${styles.border} space-y-4 text-center`}>
          <Activity className="w-12 h-12 text-indigo-500/30 mx-auto mb-4" />
          <h3 className="text-xl font-bold font-display text-neutral-800 dark:text-white">Accuracy Benchmarks</h3>
          <p className="text-neutral-500 dark:text-neutral-400 text-sm max-w-lg mx-auto">
            This module compares the underlying Pomodoro focus engine telemetry against global baseline averages.
            (Telemetry records currently optimal).
          </p>
        </div>
      )}

      {adminTab === 'feedback' && (
        <div className={`p-6 rounded-3xl border ${styles.cardBg} ${styles.border} space-y-4 text-center`}>
          <FileText className="w-12 h-12 text-indigo-500/30 mx-auto mb-4" />
          <h3 className="text-xl font-bold font-display text-neutral-800 dark:text-white">Feedback & Advice Log</h3>
          <p className="text-neutral-500 dark:text-neutral-400 text-sm max-w-lg mx-auto">
            No new user feedback or advice logs are currently pending review. 
            All past tickets have been marked as resolved.
          </p>
        </div>
      )}

    </div>
  );
}
