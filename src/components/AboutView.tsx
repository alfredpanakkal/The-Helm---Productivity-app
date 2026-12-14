import React, { useState } from 'react';
import { AppTheme } from '../types';
import { THEME_MAP } from '../utils/themeUtils';
import { db, collection, addDoc } from '../utils/firebase';
import { 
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
              <div className="shrink-0 flex items-center justify-center">
                <svg
                className="h-10 w-auto shrink-0 block text-[var(--text-primary)]"
                viewBox="0 0 1008.0 711.3"
                fill="currentColor"
                aria-label="Helm" role="img"
                focusable="false"
              >
                <path d="M390.5 5.0L390.5 9.5L380.5 10.7C324.7 17.6 292.3 45.3 280.9 96.0C277.6 111.0 276.9 135.1 277.2 228.5L277.5 317.5L365.7 317.8L453.9 318.0L454.2 347.8C454.4 364.1 454.4 381.2 454.2 385.7L453.8 394.0L365.5 394.0L277.2 394.0L277.1 476.7C277.0 525.5 277.4 565.9 278.0 575.0C280.8 615.4 292.8 647.9 312.7 669.1C329.2 686.6 355.9 698.7 382.9 700.9L390.5 701.5L390.8 706.2L391.1 711.0L198.8 711.2C93.0 711.4 5.0 711.3 3.3 711.1C0.1 710.8 0.0 710.6 0.0 706.5C0.0 701.9 0.9 701.0 6.1 701.0C11.1 701.0 28.1 696.9 35.5 694.0C43.6 690.8 53.3 685.4 60.0 680.5C80.4 665.5 93.4 636.9 99.2 594.0C101.1 579.8 101.1 119.9 99.2 105.6C93.0 60.0 69.2 29.0 30.3 16.0C23.1 13.6 5.5 10.0 0.8 10.0C0.3 10.0 0.0 7.7 0.0 5.0L0.0 0.0L195.3 0.2L390.5 0.5L390.5 5.0ZM1008.0 4.8L1008.0 9.7L998.2 11.3C966.6 16.5 939.9 31.9 925.0 53.5C915.8 66.8 909.0 87.6 907.0 108.4C905.7 122.5 905.7 561.0 907.0 579.3C908.9 604.9 914.0 625.1 923.5 644.0C929.4 655.9 934.2 662.6 942.8 671.3C957.7 686.5 981.4 698.3 1001.9 700.6L1008.0 701.3L1008.0 706.1L1008.0 710.9L997.3 711.2C991.3 711.4 903.3 711.4 801.7 711.2L616.9 711.0L617.2 706.2L617.5 701.5L625.5 700.8C650.6 698.5 676.1 686.9 692.6 670.4C704.3 658.6 713.6 642.4 719.9 623.0C727.9 598.0 728.2 594.5 728.9 502.6L729.5 422.7L758.0 404.9C773.7 395.0 797.6 380.2 811.2 371.8C824.8 363.4 835.9 356.3 836.0 356.0C836.0 355.7 827.6 350.4 817.3 344.1C797.2 331.9 788.5 326.5 752.3 304.0L729.2 289.5L728.7 201.5C728.3 104.5 728.2 103.0 721.8 83.0C708.6 41.6 675.5 16.3 627.6 10.9L617.0 9.7L617.0 5.5C617.0 3.2 617.3 1.0 617.7 0.7C618.0 0.3 706.0 0.0 813.2 0.0L1008.0 0.0L1008.0 4.8ZM476.2 202.9C478.0 203.9 486.7 208.7 495.5 213.5C525.2 229.8 608.3 276.0 676.5 314.0C693.6 323.5 717.6 336.8 729.8 343.6C749.4 354.3 751.9 356.0 750.2 356.9C749.1 357.5 747.5 357.8 746.8 357.7C746.1 357.5 745.9 357.5 746.3 357.8C747.4 358.4 745.3 359.7 733.0 366.5C727.2 369.7 714.0 377.1 703.5 383.0C693.1 388.9 669.9 402.0 652.0 412.1C634.1 422.1 599.7 441.6 575.5 455.3C551.3 469.0 522.4 485.3 511.5 491.5C500.5 497.7 485.7 506.1 478.5 510.2C471.4 514.4 465.4 517.6 465.2 517.5C464.9 517.2 470.5 503.1 505.7 419.5C511.5 405.7 519.7 385.9 524.0 375.4L531.8 356.3L524.0 335.9C516.1 314.9 477.8 215.6 474.1 206.2C473.0 203.4 472.2 201.0 472.5 201.0C472.7 201.0 474.4 201.8 476.2 202.9Z" />
              </svg>
              </div>
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-2xl font-semibold text-[var(--text-primary)] tracking-tight">
                    Helm.Productivity
                  </h1>
                  
                </div>
                <p className="text-[var(--text-secondary)] leading-relaxed text-sm">
                  A Pomodoro timer and task manager for focused work. Plan projects, organize tasks, and use optional ambient soundscapes during a session.
                </p>
              </div>
            </section>

            {/* Core Capabilities */}
            <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className={`p-5 rounded-2xl border ${styles.border} ${styles.cardBg}`}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 rounded-xl bg-[var(--accent-light-bg)] text-[var(--accent-light)]">
                    <Timer className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-bold font-sans text-[var(--text-primary)]">Focus sessions</h3>
                </div>
                <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] list-disc list-inside">
                  <li>Configurable Pomodoro intervals.</li>
                  <li>Ambient soundscapes.</li>
                  <li>Long and short break tracking.</li>
                </ul>
              </div>

              <div className={`p-5 rounded-2xl border ${styles.border} ${styles.cardBg} `}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 rounded-xl bg-[var(--accent-light-bg)] text-[var(--accent-light)]">
                    <FolderKanban className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-bold font-sans text-[var(--text-primary)]">Projects and tasks</h3>
                </div>
                <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] list-disc list-inside">
                  <li>Hierarchical task breakdown.</li>
                  <li>Drag-and-drop prioritization.</li>
                  <li>Time estimation & tracking.</li>
                </ul>
              </div>

              <div className={`p-5 rounded-2xl border ${styles.border} ${styles.cardBg} `}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 rounded-xl bg-[var(--accent-light-bg)] text-[var(--accent-light)]">
                    <BarChart3 className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-bold font-sans text-[var(--text-primary)]">Analytics & Insights</h3>
                </div>
                <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] list-disc list-inside">
                  <li>Visualized productivity trends.</li>
                  <li>Focus distribution mapping.</li>
                  <li>Historical session logs.</li>
                </ul>
              </div>

              <div className={`p-5 rounded-2xl border ${styles.border} ${styles.cardBg} `}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 rounded-xl bg-[var(--accent-light-bg)] text-[var(--accent-light)]">
                    <CloudLightning className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-bold font-sans text-[var(--text-primary)]">Cloud Sync</h3>
                </div>
                <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] list-disc list-inside">
                  <li>Real-time state persistence.</li>
                  <li>Secure offline-first architecture.</li>
                  <li>JSON data export and import.</li>
                </ul>
              </div>
            </section>

            {/* Target Audience ("Built For") */}
            <section className={`p-6 rounded-3xl border ${styles.border} ${styles.cardBg}`}>
              <h2 className="text-lg font-bold font-sans text-[var(--text-primary)] mb-4">Designed For</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[var(--text-primary)] font-bold text-sm">
                    <Briefcase className="w-4 h-4 text-[var(--text-secondary)]" />
                    Knowledge Workers
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    Professionals requiring uninterrupted focus for high-value output.
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[var(--text-primary)] font-bold text-sm">
                    <User className="w-4 h-4 text-[var(--text-secondary)]" />
                    Independent Creators
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    Writers, designers, and developers balancing multiple projects.
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[var(--text-primary)] font-bold text-sm">
                    <Users className="w-4 h-4 text-[var(--text-secondary)]" />
                    Students & Academics
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    Individuals tackling rigorous study schedules and research.
                  </p>
                </div>
              </div>
            </section>
            
            {/* Footer / Disclaimer inline */}
            <div className={`p-5 rounded-2xl border border-amber-500/20 bg-amber-500/5 dark:bg-amber-500/5 flex gap-3 items-start`}>
              <Info className="w-5 h-5 text-amber-600 dark:text-amber-500 shrink-0 mt-0.5" />
              <p className="text-xs text-amber-800 dark:text-amber-200/70 leading-relaxed">
                <strong className="font-semibold text-amber-900 dark:text-amber-500">About this app:</strong> Helm.Productivity supports focused work through timed sessions, task planning and regular breaks. Adjust your sessions and take breaks in a way that works for you.
              </p>
            </div>
            
          </div>

          {/* RIGHT COLUMN: Feedback Form */}
          <div className="lg:w-[420px] shrink-0">
            <section className={`p-6 rounded-3xl border ${styles.border} ${styles.cardBg} h-full`}>
              <div className="flex gap-3 mb-6 pb-4 border-b border-neutral-200 dark:border-neutral-800">
                <div className="p-2 rounded-xl bg-[var(--accent-light-bg)] text-[var(--accent-light)] shrink-0">
                  <MessageSquarePlus className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold font-sans text-[var(--text-primary)] mb-1">
                    Feedback & Support
                  </h2>
                  <p className="text-[var(--text-secondary)] text-xs leading-relaxed">
                    Questions, feature suggestions, or advice? Reach out below.
                  </p>
                </div>
              </div>

              {!currentUser ? (
                <div className="py-8 text-center flex flex-col items-center justify-center h-[300px]">
                  <Info className="w-10 h-10 text-neutral-400 mb-4" />
                  <h3 className="text-base font-bold text-[var(--text-primary)] mb-2">Authentication Required</h3>
                  <p className="text-[var(--text-secondary)] mb-6 text-xs max-w-[250px]">
                    To submit feedback directly to the development team, you must be signed in.
                  </p>
                  <button
                    onClick={onAuthClick}
                    className="px-5 py-2 text-sm bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-foreground)] font-bold rounded-xl transition-colors "
                  >
                    Sign In to Continue
                  </button>
                </div>
              ) : (
                <form onSubmit={handleFeedbackSubmit} className="space-y-5">
                  {/* User Info */}
                  <div className={`flex items-center justify-between p-2.5 px-3 rounded-xl border ${styles.border} bg-[var(--input-bg)]`}>
                    <div className="flex items-center gap-2.5">
                      <div className="w-6 h-6 rounded-full overflow-hidden bg-[var(--card-bg-hover)] flex items-center justify-center text-[var(--text-secondary)]">
                        {currentUser.photoURL ? (
                          <img src={currentUser.photoURL} alt="User" className="w-full h-full object-cover" />
                        ) : (
                          <User className="w-3 h-3" />
                        )}
                      </div>
                      <span className="text-xs font-bold text-[var(--text-primary)] truncate max-w-[120px]">
                        {currentUser.displayName || currentUser.email || 'User'}
                      </span>
                    </div>
                    <div className="px-2 py-0.5 rounded text-emerald-600 dark:text-emerald-400 text-[10px] font-medium border border-emerald-500/20 uppercase tracking-wider">
                      Auth
                    </div>
                  </div>

                  {/* Categories */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold tracking-widest uppercase text-[var(--text-secondary)]">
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
                                ? 'bg-neutral-900 text-white border-neutral-900 dark:bg-white dark:text-neutral-900 dark:border-white ' 
                                : `bg-transparent text-[var(--text-secondary)] ${styles.border} hover:bg-neutral-100 dark:hover:bg-neutral-800`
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
                    <label htmlFor="feedback-subject" className="text-[10px] font-bold tracking-widest uppercase text-[var(--text-secondary)]">
                      Subject
                    </label>
                    <input
                      id="feedback-subject"
                      type="text"
                      value={feedbackSubject}
                      onChange={(e) => setFeedbackSubject(e.target.value)}
                      placeholder="e.g., Feature request"
                      className={`w-full px-3 py-2.5 rounded-lg border ${styles.border} bg-transparent text-[var(--text-primary)]  focus:ring-2 focus:ring-[var(--accent-primary)] text-xs`}
                    />
                  </div>

                  {/* Message */}
                  <div className="space-y-2">
                    <label htmlFor="feedback-message" className="text-[10px] font-bold tracking-widest uppercase text-[var(--text-secondary)]">
                      Message
                    </label>
                    <textarea
                      id="feedback-message"
                      required
                      value={feedbackText}
                      onChange={(e) => setFeedbackText(e.target.value)}
                      placeholder="Write your feedback..."
                      rows={4}
                      className={`w-full px-3 py-2.5 rounded-lg border ${styles.border} bg-transparent text-[var(--text-primary)]  focus:ring-2 focus:ring-[var(--accent-primary)] text-xs resize-none`}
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
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 dark:text-neutral-900 text-white font-bold rounded-lg transition-all  disabled:opacity-50 text-sm"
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
          <span className="text-[10px] font-mono tracking-widest uppercase text-neutral-400 dark:text-[var(--text-secondary)]">© {new Date().getFullYear()} AI Studio Systems</span>
        </div>
      </div>
    </div>
  );
}
