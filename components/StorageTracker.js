'use client';
import { CATS } from '@/lib/types';
import { CAT_COLORS, STORAGE_LIMIT, fmtBytes, fmtRemainingGb, fmtUsedHeadline } from '@/lib/format';

export default function StorageTracker({ usage }) {
  const used = usage?.total || 0;
  const types = usage?.types || {};
  const pct = ((used / STORAGE_LIMIT) * 100).toFixed(1);
  const almostFull = used > STORAGE_LIMIT * 0.8;

  return (
    <section className="tracker-card" aria-label="Storage usage">
      <div className="tracker-top">
        <div className="tracker-used">
          <span className="t-mono-md tracker-used-primary">{fmtUsedHeadline(used)} USED</span>
          <span className="t-mono-sm tracker-used-total">of 10 GB · {pct}%</span>
        </div>
        <div className="tracker-right">
          {almostFull && <span className="t-label-md tracker-warn">Almost full</span>}
          <span className="t-mono-sm tracker-remaining">{fmtRemainingGb(used)} remaining</span>
        </div>
      </div>

      <div className="meter" role="img" aria-label={`${fmtBytes(used)} of 10 GB used`}>
        {CATS.map(([key]) =>
          types[key] ? (
            <span
              key={key}
              className="meter-seg"
              style={{
                width: `${Math.max((types[key] / STORAGE_LIMIT) * 100, 0.8)}%`,
                background: CAT_COLORS[key],
              }}
            />
          ) : null
        )}
      </div>

      <ul className="tracker-legend">
        {CATS.map(([key, label]) => (
          <li key={key} className="legend-item">
            <span className="legend-swatch" style={{ background: CAT_COLORS[key] }} aria-hidden="true" />
            <span className="t-label-md legend-label">{label}</span>
            <span className="t-mono-sm legend-val">{fmtBytes(types[key] || 0)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
