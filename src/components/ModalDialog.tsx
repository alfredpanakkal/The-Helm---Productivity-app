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
  if (!isOpen) return null;

  const styles = THEME_MAP[theme] || THEME_MAP.dark;

  // Icon selector based on type
  const getIcon = () => {
    switch (type) {
      case 'confirm':
        return <HelpCircle className="w-6 h-6 text-indigo-500 shrink-0" />;
      case 'warn':
        return <AlertTriangle className="w-6 h-6 text-amber-500 shrink-0" />;
      case 'success':
        return <CheckCircle className="w-6 h-6 text-emerald-500 shrink-0" />;
      default:
        return <Info className="w-6 h-6 text-blue-500 shrink-0" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
      <div 
        id="modal-dialog-container"
        className={`w-full max-w-sm rounded-2xl p-6 ${styles.cardBg} border ${styles.border} shadow-2xl relative animate-scale-up`}
      >
        {/* Close Button */}
        <button
          onClick={onCancel}
          className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-neutral-500/10 text-neutral-400 hover:text-neutral-200 transition-colors cursor-pointer"
          aria-label="Close dialog"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Content */}
        <div className="flex items-start gap-4 mt-2">
          <div className="p-2.5 rounded-xl bg-neutral-500/5">
            {getIcon()}
          </div>
          <div className="space-y-1.5 flex-1">
            <h3 className="text-sm font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
              {title}
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed font-normal">
              {message}
            </p>
          </div>
        </div>

        {/* Footer Actions with large touch targets (WCAG 2.2 compliant) */}
        <div className="flex items-center gap-3 mt-6 justify-end">
          {type === 'confirm' || type === 'warn' ? (
            <>
              <button
                id="btn-dialog-cancel"
                onClick={onCancel}
                className="px-4 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-semibold text-neutral-500 hover:text-neutral-800 dark:hover:text-white transition-all cursor-pointer min-h-[40px] px-5"
              >
                {cancelLabel}
              </button>
              <button
                id="btn-dialog-confirm"
                onClick={onConfirm}
                className={`px-4 py-2.5 rounded-xl text-xs font-semibold text-white transition-all cursor-pointer min-h-[40px] px-5 ${
                  type === 'warn' ? 'bg-red-500 hover:bg-red-600' : 'bg-indigo-500 hover:bg-indigo-600'
                }`}
              >
                {confirmLabel}
              </button>
            </>
          ) : (
            <button
              id="btn-dialog-ok"
              onClick={onConfirm}
              className="px-5 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-xs font-semibold text-white transition-all cursor-pointer min-h-[40px]"
            >
              Okay
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
