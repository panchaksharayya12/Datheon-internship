import { Minus, TrendingDown, TrendingUp } from 'lucide-react';

export default function SummaryCard({
  label,
  value,
  subtitle,
  icon: Icon,
  tone = 'balance',
  valueClassName = '',
  delta = null,
}) {
  const renderDelta = () => {
    if (!delta) return null;
    const DeltaIcon =
      delta.direction === 'up'
        ? TrendingUp
        : delta.direction === 'down'
          ? TrendingDown
          : Minus;

    return (
      <span className={`delta-badge num ${delta.sentiment || 'neutral'}`}>
        <DeltaIcon size={12} strokeWidth={2.5} aria-hidden="true" />
        <span>{delta.label}</span>
      </span>
    );
  };

  return (
    <article className={`summary-card tone-${tone}`}>
      <div className="summary-card-top">
        <span className="summary-label">{label}</span>
        {Icon && (
          <span className="summary-icon" aria-hidden="true">
            <Icon size={19} strokeWidth={2.2} />
          </span>
        )}
      </div>

      <div className={`summary-value num ${valueClassName}`}>{value}</div>

      <div className="summary-card-bottom">
        <span className="summary-subtitle">{subtitle}</span>
        {renderDelta()}
      </div>
    </article>
  );
}
