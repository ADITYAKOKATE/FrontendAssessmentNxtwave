// MetricCard — renders a single overview metric with colored icon box
const ICON_SYMBOLS = ['$', '%', '#', '↑', '%', '$', '%', '$']

export default function MetricCard({ label, value, index = 0 }) {
  const colorIdx = (index % 8) + 1

  return (
    <div className="metric-card">
      <div
        className="metric-icon"
        style={{
          background: `var(--icon-bg-${colorIdx})`,
          color: `var(--icon-color-${colorIdx})`,
        }}
      >
        <span aria-hidden="true">{ICON_SYMBOLS[index % 8]}</span>
      </div>
      <div className="metric-value">{value}</div>
      <div className="metric-label">{label}</div>
    </div>
  )
}
