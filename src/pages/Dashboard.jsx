import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UploadCloud, FileText, Loader2, Target, X, History, Trash2, TrendingUp, GitCompareArrows, AlertCircle, ChevronRight, } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CAREER_FIELDS } from '../lib/fields';
import { extractText } from '../lib/parse';
import { analyzeResume } from '../lib/analyzer';
import { saveReport, getUserReports, deleteReport, deleteUserReports } from '../lib/store';
export default function Dashboard() {
    const { user } = useApp();
    const nav = useNavigate();
    const [field, setField] = useState('software-developer');
    const [custom, setCustom] = useState('');
    const [file, setFile] = useState(null);
    const [drag, setDrag] = useState(false);
    const [loading, setLoading] = useState(false);
    const [stage, setStage] = useState('');
    const [err, setErr] = useState('');
    const [reports, setReports] = useState([]);
    const [selected, setSelected] = useState([]);
    const inputRef = useRef(null);
    useEffect(() => { if (user)
        setReports(getUserReports(user.id)); }, [user]);
    if (!user) {
        nav('/login');
        return null;
    }
    const validate = (f) => {
        const ok = /\.(pdf|docx|doc|txt)$/i.test(f.name);
        if (!ok) {
            setErr('Please upload a PDF, DOCX, DOC or TXT file.');
            return false;
        }
        if (f.size > 8 * 1024 * 1024) {
            setErr('File too large (max 8MB).');
            return false;
        }
        setErr('');
        return true;
    };
    const onFile = (f) => { if (f && validate(f))
        setFile(f); };
    const run = async () => {
        if (!file) {
            setErr('Please choose a resume file first.');
            return;
        }
        if (field === 'custom' && custom.trim().length < 2) {
            setErr('Enter a custom career field name.');
            return;
        }
        setLoading(true);
        setErr('');
        try {
            setStage('Extracting text from your resume…');
            const text = await extractText(file);
            if (text.trim().length < 40)
                throw new Error('Could not read meaningful text. Try a text-based PDF or DOCX.');
            setStage('Running AI analysis & scoring…');
            await new Promise((r) => setTimeout(r, 700));
            const report = analyzeResume({
                text, fileName: file.name, fieldId: field, customField: custom, userId: user.id,
            });
            setStage('Generating dashboard…');
            await new Promise((r) => setTimeout(r, 400));
            saveReport(report);
            nav(`/report/${report.id}`);
        }
        catch (e) {
            setErr(e.message || 'Analysis failed. Try another file.');
            setLoading(false);
            setStage('');
        }
    };
    const remove = (id) => { deleteReport(id); setReports(getUserReports(user.id)); setSelected(s => s.filter(x => x !== id)); };
    const clearAll = () => { if (confirm('Delete ALL your analysis history? This cannot be undone.')) {
        deleteUserReports(user.id);
        setReports([]);
        setSelected([]);
    } };
    const toggleSel = (id) => setSelected((s) => s.includes(id) ? s.filter(x => x !== id) : s.length < 2 ? [...s, id] : [s[1], id]);
    return (<div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display font-bold text-3xl text-app">Hi {user.name.split(' ')[0]} 👋</h1>
        <p className="text-muted mt-1">Upload a resume and pick a target field to get your full analysis.</p>
      </motion.div>

      <div className="grid lg:grid-cols-5 gap-6 mt-8">
        {/* Upload */}
        <div className="lg:col-span-3 space-y-6">
          <div className="card p-6">
            <h2 className="font-display font-semibold text-lg text-app mb-4 flex items-center gap-2"><UploadCloud size={18} className="accent"/> Upload resume</h2>

            <div onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={(e) => { e.preventDefault(); setDrag(false); onFile(e.dataTransfer.files?.[0] || null); }} onClick={() => inputRef.current?.click()} className={`cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center transition ${drag ? 'border-accent bg-accent/5' : 'border-app surface-2'}`}>
              <input ref={inputRef} type="file" accept=".pdf,.docx,.doc,.txt" hidden onChange={(e) => onFile(e.target.files?.[0] || null)}/>
              {file ? (<div className="flex items-center justify-center gap-3">
                  <FileText size={28} className="accent"/>
                  <div className="text-left">
                    <p className="font-medium text-app">{file.name}</p>
                    <p className="text-xs text-muted">{(file.size / 1024).toFixed(0)} KB · ready to analyze</p>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); setFile(null); }} className="w-8 h-8 grid place-items-center rounded-lg surface text-muted hover:text-rose-400"><X size={16}/></button>
                </div>) : (<>
                  <UploadCloud size={36} className="mx-auto text-muted mb-3 animate-floaty"/>
                  <p className="font-medium text-app">Drag & drop your resume here</p>
                  <p className="text-sm text-muted mt-1">or click to browse · PDF, DOCX, DOC, TXT (max 8MB)</p>
                </>)}
            </div>
          </div>

          <div className="card p-6">
            <h2 className="font-display font-semibold text-lg text-app mb-4 flex items-center gap-2"><Target size={18} className="accent"/> Target career field</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {CAREER_FIELDS.map((f) => (<button key={f.id} onClick={() => setField(f.id)} className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-left transition ${field === f.id ? 'bg-accent/10 accent ring-2 ring-accent/30' : 'surface-2 text-app hover:text-accent'}`}>
                  <span>{f.icon}</span> <span className="truncate">{f.label}</span>
                </button>))}
              <button onClick={() => setField('custom')} className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-left transition ${field === 'custom' ? 'bg-accent/10 accent ring-2 ring-accent/30' : 'surface-2 text-app hover:text-accent'}`}>
                🎯 Custom
              </button>
            </div>
            {field === 'custom' && (<input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="e.g. Product Manager, DevOps, Game Developer…" className="mt-3 w-full surface-2 border border-app rounded-xl px-4 py-3 text-app outline-none focus:border-accent transition"/>)}
          </div>

          {err && (<div className="flex items-start gap-2 text-sm text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-4 py-3">
              <AlertCircle size={16} className="mt-0.5 shrink-0"/> {err}
            </div>)}

          <button onClick={run} disabled={loading} className="w-full py-4 rounded-xl bg-accent text-white font-semibold text-lg glow-teal hover:opacity-90 disabled:opacity-60 transition flex items-center justify-center gap-2">
            {loading ? (<><Loader2 size={20} className="animate-spin"/> {stage || 'Analyzing…'}</>) : (<><TrendingUp size={20}/> Analyze my resume</>)}
          </button>
        </div>

        {/* History */}
        <div className="lg:col-span-2">
          <div className="card p-6 sticky top-20">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-semibold text-lg text-app flex items-center gap-2"><History size={18} className="accent"/> Your history</h2>
              {reports.length > 0 && (<button onClick={clearAll} className="text-xs text-muted hover:text-rose-400 flex items-center gap-1"><Trash2 size={13}/> Clear</button>)}
            </div>

            {selected.length === 2 && (<button onClick={() => nav(`/compare/${selected[0]}/${selected[1]}`)} className="w-full mb-4 py-2.5 rounded-xl bg-violet-500/15 text-violet-400 font-medium text-sm flex items-center justify-center gap-2 hover:bg-violet-500/25 transition">
                <GitCompareArrows size={16}/> Compare selected (before vs after)
              </button>)}

            {reports.length === 0 ? (<div className="text-center py-10 text-muted text-sm">
                <FileText size={28} className="mx-auto mb-2 opacity-50"/>
                No analyses yet. Upload a resume to begin.
              </div>) : (<div className="space-y-2.5 max-h-[60vh] overflow-y-auto pr-1">
                <p className="text-xs text-muted mb-1">Tap the circle to select up to 2 for comparison.</p>
                {reports.map((r) => (<div key={r.id} className={`surface-2 rounded-xl p-3 flex items-center gap-3 transition ${selected.includes(r.id) ? 'ring-2 ring-violet-400/50' : ''}`}>
                    <button onClick={() => toggleSel(r.id)} className={`w-5 h-5 rounded-full border-2 shrink-0 transition ${selected.includes(r.id) ? 'bg-violet-500 border-violet-500' : 'border-app'}`}/>
                    <button onClick={() => nav(`/report/${r.id}`)} className="flex-1 text-left min-w-0">
                      <p className="font-medium text-app text-sm truncate">{r.fileName}</p>
                      <p className="text-xs text-muted">{r.field} · {new Date(r.createdAt).toLocaleDateString()}</p>
                    </button>
                    <div className="text-right shrink-0">
                      <div className="font-display font-bold text-lg" style={{ color: r.overallScore >= 70 ? '#2dd4bf' : r.overallScore >= 50 ? '#f59e0b' : '#fb7185' }}>{r.overallScore}</div>
                    </div>
                    <button onClick={() => remove(r.id)} className="w-7 h-7 grid place-items-center rounded-lg text-muted hover:text-rose-400 shrink-0"><Trash2 size={14}/></button>
                    <ChevronRight size={16} className="text-muted shrink-0"/>
                  </div>))}
              </div>)}
          </div>
        </div>
      </div>
    </div>);
}
