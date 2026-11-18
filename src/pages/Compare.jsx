import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, TrendingUp, TrendingDown, Minus, GitCompareArrows } from 'lucide-react';
import { getReport } from '../lib/store';
import ProgressBar from '../components/ProgressBar';
export default function Compare() {
    const { a, b } = useParams();
    const nav = useNavigate();
    const [ra, setRa] = useState(null);
    const [rb, setRb] = useState(null);
    useEffect(() => {
        const x = getReport(a || '');
        const y = getReport(b || '');
        if (!x || !y)
            return;
        // order: older = before, newer = after
        if (x.createdAt <= y.createdAt) {
            setRa(x);
            setRb(y);
        }
        else {
            setRa(y);
            setRb(x);
        }
    }, [a, b]);
    if (!ra || !rb)
        return (<div className="max-w-3xl mx-auto px-6 py-20 text-center">
      <p className="text-muted">Comparison data not found.</p>
      <Link to="/dashboard" className="accent font-medium">← Back</Link>
    </div>);
    const metrics = [
        { label: 'Overall Score', before: ra.overallScore, after: rb.overallScore },
        { label: 'ATS Compatibility', before: ra.atsScore, after: rb.atsScore },
        { label: 'Career Readiness', before: ra.careerReadiness, after: rb.careerReadiness },
        { label: 'Skills Match', before: ra.skillsMatch, after: rb.skillsMatch },
        { label: 'Grammar', before: ra.grammar.score, after: rb.grammar.score },
    ];
    const overallImp = rb.overallScore - ra.overallScore;
    const impPct = ra.overallScore ? Math.round((overallImp / ra.overallScore) * 100) : 0;
    return (<div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <button onClick={() => nav('/dashboard')} className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-app transition mb-6">
        <ArrowLeft size={16}/> Dashboard
      </button>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display font-bold text-3xl text-app flex items-center gap-2"><GitCompareArrows className="accent"/> Before vs After</h1>
        <p className="text-muted mt-1">Comparing two of your analyses to measure improvement.</p>
      </motion.div>

      {/* improvement banner */}
      <div className={`card p-8 my-6 text-center ${overallImp >= 0 ? 'bg-teal-500/5' : 'bg-rose-500/5'}`}>
        <p className="text-muted text-sm uppercase tracking-wider">Overall improvement</p>
        <div className="flex items-center justify-center gap-3 mt-2">
          {overallImp > 0 ? <TrendingUp size={40} className="text-teal-400"/> : overallImp < 0 ? <TrendingDown size={40} className="text-rose-400"/> : <Minus size={40} className="text-muted"/>}
          <span className="font-display font-extrabold text-5xl" style={{ color: overallImp >= 0 ? '#2dd4bf' : '#fb7185' }}>
            {overallImp >= 0 ? '+' : ''}{overallImp}
          </span>
          <span className="text-2xl text-muted">pts</span>
        </div>
        <p className="text-muted mt-2">{overallImp >= 0 ? `Your resume improved by ${impPct}% overall. Keep going!` : `Score dropped ${Math.abs(impPct)}% — review the suggestions again.`}</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <FileCard tag="Before" report={ra} tone="muted"/>
        <FileCard tag="After" report={rb} tone="accent"/>
      </div>

      <div className="card p-6">
        <h2 className="font-display font-semibold text-lg text-app mb-5">Metric-by-metric comparison</h2>
        <div className="space-y-6">
          {metrics.map((m) => {
            const diff = m.after - m.before;
            return (<div key={m.label}>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-app text-sm">{m.label}</span>
                  <span className={`text-sm font-bold flex items-center gap-1 ${diff > 0 ? 'text-teal-400' : diff < 0 ? 'text-rose-400' : 'text-muted'}`}>
                    {diff > 0 ? <TrendingUp size={14}/> : diff < 0 ? <TrendingDown size={14}/> : <Minus size={14}/>}
                    {diff >= 0 ? '+' : ''}{diff}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><p className="text-xs text-muted mb-1">Before · {m.before}</p><ProgressBar value={m.before} showVal={false}/></div>
                  <div><p className="text-xs text-muted mb-1">After · {m.after}</p><ProgressBar value={m.after} showVal={false}/></div>
                </div>
              </div>);
        })}
        </div>
      </div>
    </div>);
}
function FileCard({ tag, report, tone }) {
    return (<div className={`card p-5 ${tone === 'accent' ? 'ring-2 ring-accent/30' : ''}`}>
      <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded ${tone === 'accent' ? 'bg-accent/15 accent' : 'surface-2 text-muted'}`}>{tag}</span>
      <p className="font-medium text-app text-sm mt-2 truncate">{report.fileName}</p>
      <p className="text-xs text-muted">{report.field} · {new Date(report.createdAt).toLocaleDateString()}</p>
      <div className="font-display font-extrabold text-3xl mt-2" style={{ color: report.overallScore >= 70 ? '#2dd4bf' : '#f59e0b' }}>{report.overallScore}<span className="text-base text-muted">/100</span></div>
    </div>);
}
