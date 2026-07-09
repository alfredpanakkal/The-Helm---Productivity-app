import React from 'react';
import { 
  X, 
  LogOut, 
  Chrome, 
  CloudLightning,
  AlertCircle,
  CheckCircle2,
  LockKeyhole
} from 'lucide-react';
import { 
  auth, 
  googleProvider, 
  signInWithPopup, 
  signOut 
} from '../utils/firebase';
import { User as FirebaseUser } from 'firebase/auth';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: FirebaseUser | null;
  theme: string;
}

export default function AuthModal({ isOpen, onClose, currentUser, theme }: AuthModalProps) {
  const [error, setError] = React.useState('');
  const [success, setSuccess] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      setSuccess('Logged in successfully via Google!');
      setTimeout(() => {
        onClose();
        setSuccess('');
      }, 1500);
    } catch (err: any) {
      console.error('Login error:', err);
      if (err.code === 'auth/unauthorized-domain') {
        setError('Domain not authorized. Please add this URL to Firebase Console > Authentication > Settings > Authorized domains.');
      } else if (err.code === 'auth/popup-closed-by-user') {
        setError('Sign-in popup was closed before completing.');
      } else if (err.code === 'auth/web-storage-unsupported' || err.message?.includes('cross-origin') || err.message?.includes('iframe')) {
        setError('Authentication blocked by browser. Please open the app in a new tab (button in top right corner) and try again.');
      } else {
        setError(err.message || 'Google authentication failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    setError('');
    setLoading(true);
    try {
      await signOut(auth);
      setSuccess('Signed out successfully.');
      setTimeout(() => {
        onClose();
        setSuccess('');
      }, 1500);
    } catch (err: any) {
      console.error(err);
      setError('Failed to sign out.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
      <div 
        id="auth-modal-card"
        className="w-full max-w-md overflow-hidden rounded-3xl bg-neutral-900 border border-neutral-800 text-neutral-200 shadow-2xl relative"
      >
        {/* Header decoration banner */}
        <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 p-6 text-center relative">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full bg-black/20 text-indigo-200 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
          
          <div className="mx-auto w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-white mb-3 shadow-inner">
            <LockKeyhole className="w-6 h-6 text-indigo-100" />
          </div>
          
          <h3 className="text-lg font-bold font-display text-white">
            {currentUser ? 'Cloud Active Account' : 'Connect Focus Cloud'}
          </h3>
          <p className="text-xs text-indigo-100/80 mt-1 max-w-xs mx-auto">
            {currentUser ? 'Your sessions, tasks, and analytics are safely backup-synced.' : 'Sign in to seamlessly sync focus statistics and tasks across all devices.'}
          </p>
        </div>

        <div className="p-6 md:p-8 space-y-5">
          {error && (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex flex-col gap-2">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            </div>
          )}

          {success && (
            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          {currentUser ? (
            // SIGNED IN PANEL
            <div className="space-y-5 text-center">
              <div className="p-4 bg-neutral-950/45 rounded-2xl border border-neutral-800 flex flex-col items-center">
                <div className="w-14 h-14 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-lg border border-indigo-500/30 mb-2">
                  {currentUser.photoURL ? (
                    <img src={currentUser.photoURL} alt="avatar" className="w-full h-full rounded-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    currentUser.email?.charAt(0).toUpperCase() || 'U'
                  )}
                </div>
                <div className="text-sm font-semibold text-white">{currentUser.displayName || 'Focus User'}</div>
                <div className="text-xs text-neutral-400 font-mono mt-0.5">{currentUser.email}</div>
                
                <div className="mt-4 flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full text-[10px] font-mono font-bold tracking-wider uppercase">
                  <CloudLightning className="w-3.5 h-3.5" />
                  <span>Real-time Sync Active</span>
                </div>
              </div>

              <div className="text-xs text-neutral-500 leading-relaxed max-w-sm mx-auto">
                All data including current session streaks, focus levels, achievements, and active kanban backlogs are synchronized in real-time across your signed-in platforms.
              </div>

              <button
                onClick={handleSignOut}
                disabled={loading}
                className="w-full py-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-semibold text-xs tracking-wide transition-all border border-neutral-700/50 flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Disconnect Account</span>
              </button>
            </div>
          ) : (
            // SIGN IN/UP PANEL (Google Only)
            <div className="space-y-4">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-white text-neutral-900 hover:bg-neutral-100 font-semibold text-xs tracking-wide transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <Chrome className="w-4.5 h-4.5 text-red-500 fill-current" />
                <span>Continue with Google Account</span>
              </button>

              <p className="text-[10px] text-neutral-500 text-center font-mono leading-normal max-w-[280px] mx-auto pt-2">
                Securely logs in using Google OAuth identity provider to enable active database synchronization.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
