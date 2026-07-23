import React, { useState } from 'react';
import { AppTheme } from '../types';
import { THEME_MAP } from '../utils/themeUtils';
import { 
  Info, 
  Send,
  AlertTriangle,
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
  Check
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

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!feedbackText.trim()) {
      setSubmitStatus('error');
      setTimeout(() => setSubmitStatus('idle'), 4000);
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus('idle');

    // Simulate submission
    setTimeout(() => {
      setIsSubmitting(false);
      setFeedbackText('');
      setFeedbackSubject('');
      setSubmitStatus('success');
      
      setTimeout(() => {
        setSubmitStatus('idle');
      }, 5000);
    }, 1000);
  };

  return (
    <div className={`flex-1 h-full overflow-y-auto ${styles.bodyBg}`}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
        
        {/* A. Hero / Introduction Block */}
        <section className="text-center space-y-6">
          <div className="inline-block">
            <span className="text-[10px] uppercase tracking-widest font-mono font-bold text-indigo-500 bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20">
              Reference Manual
            </span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-display font-bold text-neutral-900 dark:text-white tracking-tight">
            Helm.Pomodoro
          </h1>
          <p className="max-w-2xl mx-auto text-base sm:text-lg text-neutral-600 dark:text-neutral-400 leading-relaxed">
            The Helm is an integrated suite of productivity tools designed to navigate your deep work sessions. 
            It combines scientifically-backed focus intervals with robust project management to keep your daily tasks on course.
          </p>
        </section>

        {/* B. Core Capabilities (Grid Layout) */}
        <section className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className={`p-6 rounded-2xl border ${styles.border} ${styles.cardBg} shadow-sm`}>
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                  <Timer className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold font-display text-neutral-900 dark:text-white">Time Management</h3>
              </div>
              <ul className="space-y-2.5 text-sm text-neutral-600 dark:text-neutral-400 list-disc list-inside">
                <li>Configurable Pomodoro intervals for optimal cognitive stamina.</li>
                <li>Ambient soundscapes to mask distractions and anchor attention.</li>
                <li>Long and short break cadence tracking.</li>
              </ul>
            </div>

            <div className={`p-6 rounded-2xl border ${styles.border} ${styles.cardBg} shadow-sm`}>
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                  <FolderKanban className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold font-display text-neutral-900 dark:text-white">Project Orchestration</h3>
              </div>
              <ul className="space-y-2.5 text-sm text-neutral-600 dark:text-neutral-400 list-disc list-inside">
                <li>Hierarchical task breakdown and structured sub-tasks.</li>
                <li>Drag-and-drop prioritization and status management.</li>
                <li>Time estimation and effort tracking per objective.</li>
              </ul>
            </div>

            <div className={`p-6 rounded-2xl border ${styles.border} ${styles.cardBg} shadow-sm`}>
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold font-display text-neutral-900 dark:text-white">Analytics & Insights</h3>
              </div>
              <ul className="space-y-2.5 text-sm text-neutral-600 dark:text-neutral-400 list-disc list-inside">
                <li>Visualized productivity trends over rolling periods.</li>
                <li>Focus distribution mapping across different projects.</li>
                <li>Historical session logs and performance metrics.</li>
              </ul>
            </div>

            <div className={`p-6 rounded-2xl border ${styles.border} ${styles.cardBg} shadow-sm`}>
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                  <CloudLightning className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold font-display text-neutral-900 dark:text-white">Cloud Synchronization</h3>
              </div>
              <ul className="space-y-2.5 text-sm text-neutral-600 dark:text-neutral-400 list-disc list-inside">
                <li>Real-time state persistence across all authenticated devices.</li>
                <li>Secure offline-first architecture with conflict resolution.</li>
                <li>Portable JSON data export and import capabilities.</li>
              </ul>
            </div>
          </div>
        </section>

        {/* C. Target Audience ("Built For") */}
        <section className={`p-8 rounded-3xl border ${styles.border} ${styles.cardBg}`}>
          <h2 className="text-2xl font-bold font-display text-neutral-900 dark:text-white mb-6">Designed For</h2>
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="p-2 mt-0.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-neutral-900 dark:text-white mr-2">Knowledge Workers</span>
                <span className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  Professionals requiring long stretches of uninterrupted focus to process complex information and produce high-value output.
                </span>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="p-2 mt-0.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400">
                <User className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-neutral-900 dark:text-white mr-2">Independent Creators</span>
                <span className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  Writers, designers, and developers balancing multiple self-directed projects without external oversight.
                </span>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-2 mt-0.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-neutral-900 dark:text-white mr-2">Students & Academics</span>
                <span className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  Individuals tackling rigorous study schedules, research papers, and demanding educational milestones.
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* D. Feedback & Support Component */}
        <section className="space-y-6">
          <div className={`p-8 rounded-2xl border ${styles.border} ${styles.cardBg}`}>
            <div className="flex gap-4 mb-6 pb-6 border-b border-neutral-200 dark:border-neutral-800">
              <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 h-fit mt-1">
                <MessageSquarePlus className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold font-display text-neutral-900 dark:text-white mb-2">
                  Feedback, Questions & Contributions
                </h2>
                <p className="text-neutral-600 dark:text-neutral-400 text-sm leading-relaxed max-w-3xl">
                  Feedback and contributions are always welcome! Whether you have a question, a feature suggestion, advice on calculations, or want to submit a pull request, feel free to reach out.
                </p>
              </div>
            </div>

            {!currentUser ? (
              <div className="py-12 text-center">
                <Info className="w-10 h-10 mx-auto text-neutral-400 mb-4" />
                <h3 className="text-lg font-bold text-neutral-900 dark:text-white mb-2">Authentication Required</h3>
                <p className="text-neutral-600 dark:text-neutral-400 mb-6 max-w-md mx-auto text-sm">
                  To submit feedback, feature requests, or bug reports directly to the development team, you must be signed in to your account.
                </p>
                <button
                  onClick={onAuthClick}
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-colors shadow-sm"
                >
                  Sign In to Continue
                </button>
              </div>
            ) : (
              <form onSubmit={handleFeedbackSubmit} className="space-y-8">
                {/* User Info Bar */}
                <div className={`flex items-center justify-between p-3 px-4 rounded-xl border ${styles.border} bg-neutral-50 dark:bg-neutral-900/50`}>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full overflow-hidden bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center text-neutral-500 dark:text-neutral-400">
                      {currentUser.photoURL ? (
                        <img src={currentUser.photoURL} alt={currentUser.displayName || "User"} className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-4 h-4" />
                      )}
                    </div>
                    <span className="text-sm font-bold text-neutral-900 dark:text-white">
                      {currentUser.displayName || currentUser.email || 'Authenticated User'}
                    </span>
                  </div>
                  <div className="px-3 py-1 rounded-md bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-medium border border-emerald-500/20 tracking-wider">
                    Authenticated
                  </div>
                </div>

                {/* Categories */}
                <div className="space-y-3">
                  <label className="text-xs font-bold tracking-widest uppercase text-neutral-500 dark:text-neutral-400">
                    Select Category
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: 'question', label: 'Question', icon: CircleHelp },
                      { id: 'feature', label: 'Feature Suggestion', icon: Lightbulb },
                      { id: 'math', label: 'Math & Nav Advice', icon: Compass },
                      { id: 'pr', label: 'Pull Request / Contribution', icon: GitPullRequest },
                      { id: 'general', label: 'General Feedback', icon: MessageCircle },
                    ].map((cat) => {
                      const Icon = cat.icon;
                      const isSelected = feedbackCategory === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setFeedbackCategory(cat.id)}
                          className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl border transition-all ${
                            isSelected 
                              ? 'bg-neutral-900 text-white border-neutral-900 dark:bg-white dark:text-neutral-900 dark:border-white shadow-md' 
                              : `bg-transparent text-neutral-600 dark:text-neutral-400 ${styles.border} hover:bg-neutral-100 dark:hover:bg-neutral-800`
                          }`}
                        >
                          <Icon className={`w-4 h-4 ${isSelected ? 'opacity-100' : 'opacity-70'}`} />
                          {cat.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Subject */}
                <div className="space-y-3">
                  <label htmlFor="feedback-subject" className="text-xs font-bold tracking-widest uppercase text-neutral-500 dark:text-neutral-400">
                    Subject / Topic
                  </label>
                  <input
                    id="feedback-subject"
                    type="text"
                    value={feedbackSubject}
                    onChange={(e) => setFeedbackSubject(e.target.value)}
                    placeholder="e.g., Question about Sight Reduction math or feature request"
                    className={`w-full px-4 py-3 rounded-xl border ${styles.border} bg-transparent text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-sm`}
                  />
                </div>

                {/* Message */}
                <div className="space-y-3">
                  <label htmlFor="feedback-message" className="text-xs font-bold tracking-widest uppercase text-neutral-500 dark:text-neutral-400">
                    Message / Details
                  </label>
                  <textarea
                    id="feedback-message"
                    required
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    placeholder="Write your feedback, question, or advice here..."
                    rows={6}
                    className={`w-full px-4 py-3 rounded-xl border ${styles.border} bg-transparent text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-sm resize-y min-h-[120px]`}
                  ></textarea>
                  <div className="text-right text-xs text-neutral-500">
                    {feedbackText.length} / 2000
                  </div>
                </div>

                {/* Submit */}
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-2">
                  <div className="flex-1">
                    {submitStatus === 'error' && (
                      <p className="text-sm text-red-500 font-medium animate-in fade-in slide-in-from-bottom-2">
                        Please provide some details before submitting.
                      </p>
                    )}
                    {submitStatus === 'success' && (
                      <p className="text-sm text-emerald-500 font-medium flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2">
                        <Check className="w-4 h-4" />
                        Feedback sent successfully. Thank you!
                      </p>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`flex items-center gap-2 px-6 py-3 bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 dark:text-neutral-900 text-white font-bold rounded-xl transition-all shadow-md self-end disabled:opacity-50 disabled:cursor-not-allowed`}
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
          </div>
        </section>

        {/* E. Footer & Disclaimers */}
        <footer className="pt-16 pb-32 md:pb-8 text-center space-y-4 border-t border-neutral-200 dark:border-neutral-800">
          <div className="flex flex-col items-center gap-3 max-w-lg mx-auto">
            <AlertTriangle className="w-5 h-5 text-amber-500 opacity-80" />
            <p className="text-xs text-neutral-500 dark:text-neutral-500 leading-relaxed">
              <strong>Navigational Disclaimer:</strong> The Helm is provided for productivity mapping and time management purposes only. 
              It does not replace official medical advice regarding mental fatigue, burnout, or cognitive health. Always prioritize your well-being.
            </p>
          </div>
          
          <div className="pt-6 flex flex-col items-center gap-1">
            <span className="text-[10px] font-mono tracking-widest uppercase text-neutral-400 dark:text-neutral-600">Version 2.2.0 PRO</span>
            <span className="text-xs text-neutral-400 dark:text-neutral-600">© {new Date().getFullYear()} AI Studio Systems</span>
          </div>
        </footer>

      </div>
    </div>
  );
}
