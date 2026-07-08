import React from 'react';
import { 
  X, 
  Mail, 
  Lock, 
  User, 
  Sparkles, 
  LogIn, 
  UserPlus, 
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
  signOut, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword 
} from '../utils/firebase';
import { User as FirebaseUser } from 'firebase/auth';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: FirebaseUser | null;
  theme: string;
}

export default function AuthModal({ isOpen, onClose, currentUser, theme }: AuthModalProps) {
  const [isSignUp, setIsSignUp] = React.useState(false);
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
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
      console.error(err);
      setError(err.message || 'Google authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (!email || !password) {
      setError('Please provide both email and password.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, email, password);
        setSuccess('Account created successfully! Cloud backup active.');
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        setSuccess('Welcome back! Cloud state restoring...');
      }
      setTimeout(() => {
        onClose();
        setSuccess('');
        setEmail('');
        setPassword('');
      }, 1500);
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/user-not-found') {
        setError('No account found with this email. Please register!');
      } else if (err.code === 'auth/wrong-password') {
        setError('Invalid password. Please try again.');
      } else if (err.code === 'auth/email-already-in-use') {
        setError('An account already exists with this email.');
      } else if (err.code === 'auth/operation-not-allowed') {
        setError('This sign-in method is not enabled in the Firebase Console. Please go to your Firebase Authentication tab and enable "Email/Password" or "Google" provider under Sign-in method.');
      } else {
        setError(err.message || 'Authentication failed.');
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
              {error.includes('already exists') && (
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(false);
                    setError('');
                  }}
                  className="text-left text-xs font-semibold text-indigo-400 hover:text-indigo-300 underline ml-6.5 cursor-pointer"
                >
                  Switch to Sign In →
                </button>
              )}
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
            // SIGN IN/UP PANEL
            <div className="space-y-4">
              <form onSubmit={handleEmailAuth} className="space-y-3.5">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-mono text-neutral-400 font-bold mb-1.5">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                    <input 
                      type="email" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com" 
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-800 bg-black/15 text-xs focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 text-white"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-mono text-neutral-400 font-bold mb-1.5">Secret Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                    <input 
                      type="password" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••" 
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-800 bg-black/15 text-xs focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 text-white"
                      required
                    />
                  </div>
                </div>

                <button 
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs tracking-wider uppercase transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
                >
                  {isSignUp ? <UserPlus className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
                  <span>{isSignUp ? 'Create Cloud Account' : 'Authenticate Credentials'}</span>
                </button>
              </form>

              {/* Federated Social Login */}
              <div className="relative my-4 flex items-center justify-center">
                <span className="absolute left-0 right-0 border-t border-neutral-800"></span>
                <span className="relative z-10 px-3 bg-neutral-900 text-[10px] uppercase tracking-wider font-mono text-neutral-500">Or use identity provider</span>
              </div>

              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full py-3 rounded-xl bg-white text-neutral-900 hover:bg-neutral-100 font-semibold text-xs tracking-wide transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <Chrome className="w-4 h-4 text-red-500 fill-current" />
                <span>Continue with Google Account</span>
              </button>

              <div className="text-center pt-2">
                <button 
                  type="button"
                  onClick={() => setIsSignUp(!isSignUp)}
                  className="text-xs text-indigo-400 hover:text-indigo-300 underline font-medium cursor-pointer"
                >
                  {isSignUp ? 'Already have an account? Sign In' : 'New to The Helm? Sign Up Free'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
