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
  AlertCircle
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

      {systemAlert && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs flex items-center gap-2.5">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{systemAlert} (Try configuring the system settings or creating documents in the console)</span>
        </div>
      )}

      {/* METRICS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className={`p-4 rounded-2xl border ${styles.cardBg} ${styles.border} flex items-center justify-between`}>
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 font-bold block mb-1">Total Users</span>
            <span className="text-2xl font-bold font-display text-neutral-800 dark:text-white">{totalUsers}</span>
          </div>
          <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className={`p-4 rounded-2xl border ${styles.cardBg} ${styles.border} flex items-center justify-between`}>
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 font-bold block mb-1">Active Today</span>
            <span className="text-2xl font-bold font-display text-emerald-400">{dailyActive}</span>
          </div>
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400">
            <CheckCircle className="w-5 h-5" />
          </div>
        </div>

        <div className={`p-4 rounded-2xl border ${styles.cardBg} ${styles.border} flex items-center justify-between`}>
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
        <div className={`lg:col-span-4 p-6 rounded-3xl border ${styles.cardBg} ${styles.border} space-y-4`}>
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

        {/* ACCOUNT LIST & SYNC RECORDS */}
        <div className={`lg:col-span-8 p-6 rounded-3xl border ${styles.cardBg} ${styles.border} space-y-4`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-400" />
              <h3 className="text-sm font-bold text-neutral-800 dark:text-white font-display">Synchronized Cloud Users</h3>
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
                            className="p-1.5 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-500 transition-colors inline-block"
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
        </div>

      </div>

    </div>
  );
}
