import React, { useState } from 'react';
import { AppTheme } from '../types';
import { THEME_MAP } from '../utils/themeUtils';
import { db, collection, addDoc } from '../utils/firebase';
import { 
  AlertTriangle, 
  Send, 
  User, 
  Users, 
  Briefcase, 
  Timer, 
  FolderKanban, 
  BarChart3, 
  CloudLightning, 
  MessageSquarePlus, 
  CircleHelp, 
  Lightbulb, 
  Compass, 
  GitPullRequest, 
  MessageCircle, 
  Check,
  Ship,
  Info
} from 'lucide-react';

interface AboutViewProps {
  theme: AppTheme;
  currentUser: any;
  onAuthClick: () => void;
}

export default function AboutView({ theme, currentUser, onAuthClick }: AboutViewProps) {
  const styles = THEME_MAP[theme];
  const [feedbackCategory, setFeedbackCategory] = useState('feature');
  const [feedbackSubject, setFeedbackSubject] = useState('');
  const [feedbackText, setFeedbackText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!feedbackText.trim()) {
      setSubmitStatus('error');
      setTimeout(() => setSubmitStatus('idle'), 4000);
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      await addDoc(collection(db, 'feedback'), {
        category: feedbackCategory,
        subject: feedbackSubject.trim() || 'General Feedback',
        message: feedbackText.trim(),
        userId: currentUser ? currentUser.uid : 'anonymous',
        userEmail: currentUser ? currentUser.email : 'guest@helm.app',
        userName: currentUser ? (currentUser.displayName || currentUser.email) : 'Guest Explorer',
        createdAt: new Date().toISOString(),
        status: 'unread'
      });

      setIsSubmitting(false);
      setFeedbackText('');
      setFeedbackSubject('');
      setSubmitStatus('success');
      
      setTimeout(() => {
        setSubmitStatus('idle');
      }, 5000);
    } catch (error) {
      console.error('Error submitting feedback to Firestore:', error);
      setIsSubmitting(false);
      setSubmitStatus('error');
      setTimeout(() => setSubmitStatus('idle'), 5000);
    }
  };

  return (
    <div className={`flex-1 h-full overflow-y-auto ${styles.bodyBg}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        
        <div className="flex flex-col lg:flex-row gap-6">
          {/* LEFT COLUMN: Info & Capabilities */}
          <div className="flex-1 space-y-6">
            
            {/* Hero / Introduction Block */}
            <section className={`p-8 rounded-3xl border ${styles.border} ${styles.cardBg} flex flex-col sm:flex-row gap-6 items-center sm:items-start`}>
              <div className="p-4 rounded-2xl bg-indigo-500 text-white shrink-0">
                <Ship className="w-12 h-12" strokeWidth={1.5} />
              </div>
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl font-display font-bold text-neutral-900 dark:text-white tracking-tight">
                    Helm.Pomodoro
                  </h1>
                  <span className="text-[10px] uppercase tracking-widest font-mono font-bold text-indigo-500 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                    v2.2 PRO
                  </span>
                </div>
                <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed text-sm">
                  The Helm is an integrated suite of productivity tools designed to navigate your deep work sessions. 
                  It combines scientifically-backed focus intervals with robust project management to keep your daily tasks on course.
                </p>
              </div>
            </section>

            {/* Core Capabilities */}
            <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className={`p-5 rounded-2xl border ${styles.border} ${styles.cardBg} shadow-sm`}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                    <Timer className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-bold font-display text-neutral-900 dark:text-white">Time Management</h3>
                </div>
                <ul className="space-y-1.5 text-xs text-neutral-600 dark:text-neutral-400 list-disc list-inside">
                  <li>Configurable Pomodoro intervals.</li>
                  <li>Ambient soundscapes.</li>
                  <li>Long and short break tracking.</li>
                </ul>
              </div>

              <div className={`p-5 rounded-2xl border ${styles.border} ${styles.cardBg} shadow-sm`}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                    <FolderKanban className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-bold font-display text-neutral-900 dark:text-white">Project Orchestration</h3>
                </div>
                <ul className="space-y-1.5 text-xs text-neutral-600 dark:text-neutral-400 list-disc list-inside">
                  <li>Hierarchical task breakdown.</li>
                  <li>Drag-and-drop prioritization.</li>
                  <li>Time estimation & tracking.</li>
                </ul>
              </div>

              <div className={`p-5 rounded-2xl border ${styles.border} ${styles.cardBg} shadow-sm`}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                    <BarChart3 className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-bold font-display text-neutral-900 dark:text-white">Analytics & Insights</h3>
                </div>
                <ul className="space-y-1.5 text-xs text-neutral-600 dark:text-neutral-400 list-disc list-inside">
                  <li>Visualized productivity trends.</li>
                  <li>Focus distribution mapping.</li>
                  <li>Historical session logs.</li>
                </ul>
              </div>

              <div className={`p-5 rounded-2xl border ${styles.border} ${styles.cardBg} shadow-sm`}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                    <CloudLightning className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-bold font-display text-neutral-900 dark:text-white">Cloud Sync</h3>
                </div>
                <ul className="space-y-1.5 text-xs text-neutral-600 dark:text-neutral-400 list-disc list-inside">
                  <li>Real-time state persistence.</li>
                  <li>Secure offline-first architecture.</li>
                  <li>JSON data export and import.</li>
                </ul>
              </div>
            </section>

            {/* Target Audience ("Built For") */}
            <section className={`p-6 rounded-3xl border ${styles.border} ${styles.cardBg}`}>
              <h2 className="text-lg font-bold font-display text-neutral-900 dark:text-white mb-4">Designed For</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-neutral-900 dark:text-white font-bold text-sm">
                    <Briefcase className="w-4 h-4 text-neutral-500" />
                    Knowledge Workers
                  </div>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    Professionals requiring uninterrupted focus for high-value output.
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-neutral-900 dark:text-white font-bold text-sm">
                    <User className="w-4 h-4 text-neutral-500" />
                    Independent Creators
                  </div>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    Writers, designers, and developers balancing multiple projects.
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-neutral-900 dark:text-white font-bold text-sm">
                    <Users className="w-4 h-4 text-neutral-500" />
                    Students & Academics
                  </div>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    Individuals tackling rigorous study schedules and research.
                  </p>
                </div>
              </div>
            </section>
            
            {/* Footer / Disclaimer inline */}
            <div className={`p-5 rounded-2xl border border-amber-500/20 bg-amber-500/5 dark:bg-amber-500/5 flex gap-3 items-start`}>
              <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-500 shrink-0 mt-0.5" />
              <p className="text-xs text-amber-800 dark:text-amber-200/70 leading-relaxed">
                <strong className="font-semibold text-amber-900 dark:text-amber-500">Navigational Disclaimer:</strong> The Helm is provided for productivity mapping and time management purposes only. It does not replace official medical advice regarding mental fatigue, burnout, or cognitive health. Always prioritize your well-being.
              </p>
            </div>
            
          </div>

          {/* RIGHT COLUMN: Feedback Form */}
          <div className="lg:w-[420px] shrink-0">
            <section className={`p-6 rounded-3xl border ${styles.border} ${styles.cardBg} h-full`}>
              <div className="flex gap-3 mb-6 pb-4 border-b border-neutral-200 dark:border-neutral-800">
                <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 shrink-0">
                  <MessageSquarePlus className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold font-display text-neutral-900 dark:text-white mb-1">
                    Feedback & Support
                  </h2>
                  <p className="text-neutral-600 dark:text-neutral-400 text-xs leading-relaxed">
                    Questions, feature suggestions, or advice? Reach out below.
                  </p>
                </div>
              </div>

              {!currentUser ? (
                <div className="py-8 text-center flex flex-col items-center justify-center h-[300px]">
                  <Info className="w-10 h-10 text-neutral-400 mb-4" />
                  <h3 className="text-base font-bold text-neutral-900 dark:text-white mb-2">Authentication Required</h3>
                  <p className="text-neutral-600 dark:text-neutral-400 mb-6 text-xs max-w-[250px]">
                    To submit feedback directly to the development team, you must be signed in.
                  </p>
                  <button
                    onClick={onAuthClick}
                    className="px-5 py-2 text-sm bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-colors shadow-sm"
                  >
                    Sign In to Continue
                  </button>
                </div>
              ) : (
                <form onSubmit={handleFeedbackSubmit} className="space-y-5">
                  {/* User Info */}
                  <div className={`flex items-center justify-between p-2.5 px-3 rounded-xl border ${styles.border} bg-neutral-50 dark:bg-neutral-900/50`}>
                    <div className="flex items-center gap-2.5">
                      <div className="w-6 h-6 rounded-full overflow-hidden bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center text-neutral-500">
                        {currentUser.photoURL ? (
                          <img src={currentUser.photoURL} alt="User" className="w-full h-full object-cover" />
                        ) : (
                          <User className="w-3 h-3" />
                        )}
                      </div>
                      <span className="text-xs font-bold text-neutral-900 dark:text-white truncate max-w-[120px]">
                        {currentUser.displayName || currentUser.email || 'User'}
                      </span>
                    </div>
                    <div className="px-2 py-0.5 rounded text-emerald-600 dark:text-emerald-400 text-[10px] font-medium border border-emerald-500/20 uppercase tracking-wider">
                      Auth
                    </div>
                  </div>

                  {/* Categories */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold tracking-widest uppercase text-neutral-500">
                      Category
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { id: 'question', label: 'Question', icon: CircleHelp },
                        { id: 'feature', label: 'Feature', icon: Lightbulb },
                        { id: 'math', label: 'Advice', icon: Compass },
                        { id: 'general', label: 'General', icon: MessageCircle },
                      ].map((cat) => {
                        const Icon = cat.icon;
                        const isSelected = feedbackCategory === cat.id;
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => setFeedbackCategory(cat.id)}
                            className={`flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border transition-all ${
                              isSelected 
                                ? 'bg-neutral-900 text-white border-neutral-900 dark:bg-white dark:text-neutral-900 dark:border-white shadow-sm' 
                                : `bg-transparent text-neutral-600 dark:text-neutral-400 ${styles.border} hover:bg-neutral-100 dark:hover:bg-neutral-800`
                            }`}
                          >
                            <Icon className={`w-3.5 h-3.5 ${isSelected ? 'opacity-100' : 'opacity-70'}`} />
                            {cat.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Subject */}
                  <div className="space-y-2">
                    <label htmlFor="feedback-subject" className="text-[10px] font-bold tracking-widest uppercase text-neutral-500">
                      Subject
                    </label>
                    <input
                      id="feedback-subject"
                      type="text"
                      value={feedbackSubject}
                      onChange={(e) => setFeedbackSubject(e.target.value)}
                      placeholder="e.g., Feature request"
                      className={`w-full px-3 py-2.5 rounded-lg border ${styles.border} bg-transparent text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-xs`}
                    />
                  </div>

                  {/* Message */}
                  <div className="space-y-2">
                    <label htmlFor="feedback-message" className="text-[10px] font-bold tracking-widest uppercase text-neutral-500">
                      Message
                    </label>
                    <textarea
                      id="feedback-message"
                      required
                      value={feedbackText}
                      onChange={(e) => setFeedbackText(e.target.value)}
                      placeholder="Write your feedback..."
                      rows={4}
                      className={`w-full px-3 py-2.5 rounded-lg border ${styles.border} bg-transparent text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-xs resize-none`}
                    ></textarea>
                  </div>

                  {/* Submit */}
                  <div className="pt-2">
                    {submitStatus === 'error' && (
                      <p className="text-xs text-red-500 font-medium mb-3">
                        Please provide some details before submitting.
                      </p>
                    )}
                    {submitStatus === 'success' && (
                      <p className="text-xs text-emerald-500 font-medium flex items-center gap-1.5 mb-3">
                        <Check className="w-3.5 h-3.5" />
                        Feedback sent successfully!
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 dark:text-neutral-900 text-white font-bold rounded-lg transition-all shadow-sm disabled:opacity-50 text-sm"
                    >
                      {isSubmitting ? (
                        <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                      <span>Submit Feedback</span>
                    </button>
                  </div>
                </form>
              )}
            </section>
          </div>
        </div>
        
        <div className="pb-12 text-center flex flex-col items-center gap-1 opacity-60">
          <span className="text-[10px] font-mono tracking-widest uppercase text-neutral-400 dark:text-neutral-500">© {new Date().getFullYear()} AI Studio Systems</span>
        </div>
      </div>
    </div>
  );
}
