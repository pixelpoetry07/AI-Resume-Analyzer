import { useEffect, useState } from 'react';
function colorFor(v) {
    if (v >= 80)
        return '#2dd4bf';
    if (v >= 60)
        return '#60a5fa';
    if (v >= 40)
        return '#f59e0b';
    return '#fb7185';
}
export default function ScoreRing({ value, size = 130, stroke = 11, label, sub, unit = '' }) {
    const [animated, setAnimated] = useState(0);
    useEffect(() => {
        const t = setTimeout(() => setAnimated(value), 80);
        return () => clearTimeout(t);
    }, [value]);
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    const off = c - (animated / 100) * c;
    const col = colorFor(value);
    return (<div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--border)" strokeWidth={stroke}/>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={col} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={off} style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(.16,1,.3,1)', filter: `drop-shadow(0 0 6px ${col}66)` }}/>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display font-bold" style={{ fontSize: size * 0.26, color: col }}>
            {Math.round(animated)}{unit}
          </span>
          {sub && <span className="text-[10px] uppercase tracking-wider text-muted">{sub}</span>}
        </div>
      </div>
      {label && <span className="text-sm font-medium text-app text-center">{label}</span>}
    </div>);
}
