import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';

const ICON_BY_TYPE = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
};

export default function ToastContainer({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-container" aria-live="polite" aria-atomic="true">
      {toasts.map((toast) => {
        const Icon = ICON_BY_TYPE[toast.type] || Info;
        return (
          <div key={toast.id} className={`toast-item ${toast.type}`} role="status">
            <Icon size={18} className="toast-icon" aria-hidden="true" />
            <div className="toast-content">
              {toast.title && <div className="toast-title">{toast.title}</div>}
              {toast.message && <div className="toast-message">{toast.message}</div>}
            </div>
            <button
              type="button"
              className="toast-dismiss"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
