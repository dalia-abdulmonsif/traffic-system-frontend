import React from 'react';

interface CapacityBarProps {
  used: number;
  total: number;
  showLabel?: boolean;
}

const CapacityBar: React.FC<CapacityBarProps> = ({ used, total, showLabel = true }) => {
  const pct = total > 0 ? Math.min((used / total) * 100, 100) : 0;
  const color = pct > 80 ? 'var(--danger)' : pct > 50 ? 'var(--warning)' : 'var(--success)';

  return (
    <div className="capacity-bar-wrapper">
      <div className="capacity-bar-track">
        <div
          className="capacity-bar-fill"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
      {showLabel && (
        <span className="capacity-bar-label" style={{ color }}>
          {used}/{total} units ({Math.round(pct)}%)
        </span>
      )}
    </div>
  );
};

export default CapacityBar;
