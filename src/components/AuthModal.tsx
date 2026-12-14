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
import { AppTheme } from '../types';
import { THEME_MAP } from '../utils/themeUtils';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: FirebaseUser | null;
  theme: AppTheme;
}

export default function AuthModal({ isOpen, onClose, currentUser, theme }: AuthModalProps) {
  const [error, setError] = React.useState('');
  const [success, setSuccess] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const modalRef = React.useRef<HTMLDivElement>(null);
  const onCloseRef = React.useRef(onClose);

  React.useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  React.useEffect(() => {
    if (!isOpen) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const modal = modalRef.current;
    const getFocusable = () => modal?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
    );
    getFocusable()?.[0]?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = getFocusable();
      if (!focusable?.length) { event.preventDefault(); modal?.focus(); return; }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previousFocus?.focus();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const styles = THEME_MAP[theme] || THEME_MAP.dark;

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
        ref={modalRef}
        id="auth-modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        tabIndex={-1}
        className={`w-full max-w-md overflow-hidden rounded-3xl ${styles.cardBg} ${styles.glowEffect} relative`}
      >
        {/* Header decoration banner */}
        <div className="bg-[var(--accent-primary)] p-6 text-center relative">
          <button 
            type="button"
            aria-label="Close account dialog"
            onClick={onClose}
            className="absolute top-3 right-3 inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-black/20 text-[var(--accent-foreground)]/80 hover:text-[var(--accent-foreground)] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
          
          <div className="mx-auto w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-[var(--accent-foreground)] mb-3 shadow-inner">
            <LockKeyhole className="w-6 h-6 text-[var(--accent-foreground)]" />
          </div>
          
          <h3 id="auth-modal-title" className="text-lg font-bold text-[var(--accent-foreground)]">
            {currentUser ? 'Cloud Active Account' : 'Connect Focus Cloud'}
          </h3>
          <p className="text-xs text-[var(--accent-foreground)]/85 mt-1 max-w-xs mx-auto">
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
              <div className={`p-4 bg-black/5 dark:bg-black/30 rounded-2xl border ${styles.border} flex flex-col items-center`}>
                <div className="w-14 h-14 rounded-full bg-[var(--accent-light-bg)] text-[var(--accent-light)] flex items-center justify-center font-bold text-lg border border-[var(--card-border)] mb-2">
                  {currentUser.photoURL ? (
                    <img src={currentUser.photoURL} alt="avatar" className="w-full h-full rounded-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    currentUser.email?.charAt(0).toUpperCase() || 'U'
                  )}
                </div>
                <div className={`text-sm font-semibold ${styles.textPrimary}`}>{currentUser.displayName || 'Focus User'}</div>
                <div className={`text-xs ${styles.textSecondary} font-mono mt-0.5`}>{currentUser.email}</div>
                
                <div className="mt-4 flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full text-[10px] font-mono font-bold tracking-wider uppercase">
                  <CloudLightning className="w-3.5 h-3.5" />
                  <span>Real-time Sync Active</span>
                </div>
              </div>

              <div className={`text-xs ${styles.textSecondary} leading-relaxed max-w-sm mx-auto`}>
                All data including current session streaks, focus levels, achievements, and active kanban backlogs are synchronized in real-time across your signed-in platforms.
              </div>

              <button
                onClick={handleSignOut}
                disabled={loading}
                className="w-full py-3 rounded-xl bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-white font-semibold text-xs tracking-wide transition-all border border-neutral-200 dark:border-neutral-700/50 flex items-center justify-center gap-2 cursor-pointer"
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
                className="w-full py-3.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-foreground)] font-semibold text-xs tracking-wide transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <Chrome className="w-4.5 h-4.5 text-[var(--accent-foreground)] fill-current" />
                <span>Continue with Google Account</span>
              </button>

              <p className={`text-[10px] ${styles.textSecondary} text-center font-mono leading-normal max-w-[280px] mx-auto pt-2`}>
                Securely logs in using Google OAuth identity provider to enable active database synchronization.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
