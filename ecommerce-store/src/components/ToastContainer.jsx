import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';

const ICON_MAP = {
  success: CheckCircle2,
  info: Info,
  error: AlertCircle,
};

export default function ToastContainer({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-container" role="region" aria-label="Notifications" aria-live="polite">
      {toasts.map((toast) => {
        const Icon = ICON_MAP[toast.variant] || Info;
        return (
          <div key={toast.id} className={`toast toast--${toast.variant}`} role="status">
            <Icon size={16} strokeWidth={1.8} className="toast__icon" aria-hidden="true" />
            <span className="toast__message">{toast.message}</span>
            <button
              type="button"
              className="toast__close"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
            >
              <X size={14} strokeWidth={1.8} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
