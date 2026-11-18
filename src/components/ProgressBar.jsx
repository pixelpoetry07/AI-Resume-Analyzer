import { useEffect, useState } from 'react';
function color(v) {
    if (v >= 80)
        return 'linear-gradient(90deg,#2dd4bf,#34d399)';
    if (v >= 60)
        return 'linear-gradient(90deg,#60a5fa,#818cf8)';
    if (v >= 40)
        return 'linear-gradient(90deg,#fbbf24,#f59e0b)';
    return 'linear-gradient(90deg,#fb7185,#f43f5e)';
}
export default function ProgressBar({ value, label, showVal = true }) {
    const [w, setW] = useState(0);
    useEffect(() => { const t = setTimeout(() => setW(value), 100); return () => clearTimeout(t); }, [value]);
    return (<div>
      {(label || showVal) && (<div className="flex justify-between items-baseline mb-1.5">
          {label && <span className="text-sm font-medium text-app">{label}</span>}
          {showVal && <span className="text-sm font-semibold tabular-nums text-muted">{value}{value <= 100 ? '' : ''}</span>}
        </div>)}
      <div className="h-2.5 rounded-full surface-2 overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${w}%`, background: color(value), transition: 'width 1s cubic-bezier(.16,1,.3,1)' }}/>
      </div>
    </div>);
}
