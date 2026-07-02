export function MetricCard({ icon, label, value, helper, tone = "neutral" }) {
  return (
    <article className={`metric-card metric-card--${tone}`}>
      <div className="metric-card__icon" aria-hidden="true">
        {icon}
      </div>
      <div>
        <p className="eyebrow">{label}</p>
        <strong>{value}</strong>
        {helper ? <span>{helper}</span> : null}
      </div>
    </article>
  );
}
