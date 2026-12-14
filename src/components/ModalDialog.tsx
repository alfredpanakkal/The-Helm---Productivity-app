import React from 'react';
import { AlertTriangle, HelpCircle, Info, CheckCircle, X } from 'lucide-react';
import { AppTheme } from '../types';
import { THEME_MAP } from '../utils/themeUtils';

interface ModalDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  type: 'info' | 'confirm' | 'warn' | 'success';
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  theme: AppTheme;
}

export default function ModalDialog({
  isOpen,
  title,
  message,
  type = 'info',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
  theme
}: ModalDialogProps) {
  const dialogRef = React.useRef<HTMLDivElement>(null);
  const styles = THEME_MAP[theme] || THEME_MAP.light;
  const onCancelRef = React.useRef(onCancel);

  React.useEffect(() => {
    onCancelRef.current = onCancel;
  }, [onCancel]);

  React.useEffect(() => {
    if (!isOpen) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const dialog = dialogRef.current;
    const getFocusable = () => dialog?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
    );
    getFocusable()?.[0]?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCancelRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = getFocusable();
      if (!focusable?.length) {
        event.preventDefault();
        dialog?.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previousFocus?.focus();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const getIcon = () => {
    switch (type) {
      case 'confirm':
        return <HelpCircle className="w-6 h-6 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />;
      case 'warn':
        return <AlertTriangle className="w-6 h-6 text-amber-500 shrink-0" aria-hidden="true" />;
      case 'success':
        return <CheckCircle className="w-6 h-6 text-emerald-500 shrink-0" aria-hidden="true" />;
      default:
        return <Info className="w-6 h-6 text-blue-500 shrink-0" aria-hidden="true" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
      <div
        ref={dialogRef}
        id="modal-dialog-container"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-dialog-title"
        aria-describedby="modal-dialog-message"
        tabIndex={-1}
        className={`w-full max-w-sm rounded-2xl p-6 ${styles.cardBg} border ${styles.border} shadow-2xl relative animate-scale-up`}
      >
        <button
          type="button"
          onClick={onCancel}
          className="absolute top-3 right-3 inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--card-bg-hover)] transition-colors cursor-pointer"
          aria-label="Close dialog"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="flex items-start gap-4 mt-2">
          <div className="p-2.5 rounded-xl bg-[var(--input-bg)]">
            {getIcon()}
          </div>
          <div className="space-y-1.5 flex-1 min-w-0">
            <h3 id="modal-dialog-title" className={`text-sm font-bold tracking-tight ${styles.textPrimary}`}>
              {title}
            </h3>
            <p id="modal-dialog-message" className={`text-sm ${styles.textSecondary} leading-relaxed font-normal`}>
              {message}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 mt-6 justify-end">
          {type === 'confirm' || type === 'warn' ? (
            <>
              <button
                id="btn-dialog-cancel"
                type="button"
                onClick={onCancel}
                className="px-4 rounded-lg border border-[var(--card-border)] text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--card-bg-hover)] transition-colors cursor-pointer min-h-11"
              >
                {cancelLabel}
              </button>
              <button
                id="btn-dialog-confirm"
                type="button"
                onClick={onConfirm}
                className={`px-4 rounded-lg text-sm font-semibold transition-colors cursor-pointer min-h-11 ${type === 'warn' ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-foreground)]'}`}
              >
                {confirmLabel}
              </button>
            </>
          ) : (
            <button
              id="btn-dialog-ok"
              type="button"
              onClick={onConfirm}
              className="px-5 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-sm font-semibold text-[var(--accent-foreground)] transition-colors cursor-pointer min-h-11"
            >
              Okay
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
