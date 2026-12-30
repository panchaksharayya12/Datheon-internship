import { RefreshCw, RotateCcw } from 'lucide-react';

export default function EmptyState({
  variant = 'empty',
  title,
  message,
  actionLabel,
  onAction,
}) {
  const isError = variant === 'error';

  return (
    <div className={`empty-state${isError ? ' empty-state--error' : ''}`} role={isError ? 'alert' : 'status'}>
      <div className="empty-state__icon" aria-hidden="true">
        {isError ? (
          <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
            <circle cx="28" cy="28" r="26" stroke="currentColor" strokeWidth="1.2" opacity="0.35" />
            <path d="M28 17V31" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="28" cy="38" r="1.6" fill="currentColor" />
          </svg>
        ) : (
          <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
            <circle cx="25" cy="25" r="13" stroke="currentColor" strokeWidth="1.3" />
            <path d="M35 35L45 45" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M20 25H30" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.45" />
          </svg>
        )}
      </div>

      <h3 className="empty-state__title">{title}</h3>
      <p className="empty-state__message">{message}</p>

      {actionLabel && onAction && (
        <button type="button" className="btn btn--primary" onClick={onAction}>
          {isError ? (
            <RefreshCw size={15} strokeWidth={1.7} aria-hidden="true" />
          ) : (
            <RotateCcw size={15} strokeWidth={1.7} aria-hidden="true" />
          )}
          <span>{actionLabel}</span>
        </button>
      )}
    </div>
  );
}
