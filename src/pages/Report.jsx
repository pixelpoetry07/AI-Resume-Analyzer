import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, } from 'recharts';
import { Download, ArrowLeft, CheckCircle2, XCircle, AlertTriangle, Sparkles, ScanLine, Brain, MessagesSquare, GraduationCap, FileText, Lightbulb, Award, BookOpen, Wand2, Target, Zap, SpellCheck, } from 'lucide-react';
import { getReport } from '../lib/store';
import { exportReportPdf } from '../lib/pdf';
import ScoreRing from '../components/ScoreRing';
import ProgressBar from '../components/ProgressBar';
export default function Report() {
    const { id } = useParams();
    const nav = useNavigate();
    const [r, setR] = useState(null);
    useEffect(() => { setR(getReport(id || '') || null); }, [id]);
    if (!r)
        return (<div className="max-w-3xl mx-auto px-6 py-20 text-center">
      <p className="text-muted">Report not found.</p>
      <Link to="/dashboard" className="accent font-medium">← Back to dashboard</Link>
    </div>);
    return (<div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <button onClick={() => nav('/dashboard')} className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-app transition">
          <ArrowLeft size={16}/> Dashboard
        </button>
        <button onClick={() => exportReportPdf(r)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accent text-white font-semibold text-sm hover:opacity-90 transition">
          <Download size={16}/> Download PDF report
        </button>
      </div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <div className="flex items-center gap-2 text-xs text-muted mb-1">
          <FileText size={13}/> {r.fileName} · {r.wordCount} words · {new Date(r.createdAt).toLocaleString()}
        </div>
        <h1 className="font-display font-bold text-3xl text-app">Analysis for <span className="accent">{r.field}</span></h1>
      </motion.div>

      {/* Score rings */}
      <div className="card p-6 sm:p-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <ScoreRing value={r.overallScore} label="Overall Resume Score"/>
        <ScoreRing value={r.atsScore} label="ATS Compatibility"/>
        <ScoreRing value={r.careerReadiness} label="Career Readiness"/>
        <ScoreRing value={r.skillsMatch} label="Skills Match" unit="%"/>
      </div>

      {/* AI summary */}
      <Section icon={Sparkles} title="AI Summary — why these scores">
        <p className="text-app leading-relaxed">{r.summary}</p>
      </Section>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Strength radar + bars */}
        <Section icon={Zap} title="Resume Strength Analysis">
          <div className="h-56 -ml-4">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={r.strengths.map((s) => ({ subject: s.label.split(' ')[0], A: s.score }))}>
                <PolarGrid stroke="var(--border)"/>
                <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--muted)', fontSize: 11 }}/>
                <Radar dataKey="A" stroke="#2dd4bf" fill="#2dd4bf" fillOpacity={0.35}/>
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-3 mt-2">
            {r.strengths.map((s) => (<div key={s.key}>
                <ProgressBar label={s.label} value={s.score}/>
                <p className="text-xs text-muted mt-1">{s.reason}</p>
              </div>))}
          </div>
        </Section>

        {/* Section analysis */}
        <Section icon={Target} title="Section Analysis">
          <div className="grid gap-2">
            {r.sections.map((s) => <SectionRow key={s.key} s={s}/>)}
          </div>
        </Section>
      </div>

      {/* Skills + keywords */}
      <div className="grid lg:grid-cols-2 gap-6 mt-6">
        <Section icon={Brain} title="Skill Gap Analysis">
          <Chips title="Matched skills" items={r.skillGap.matched} tone="good" empty="No matched skills detected."/>
          <Chips title="Missing technical skills" items={r.skillGap.technical} tone="bad" empty="No technical gaps — great!"/>
          <Chips title="Missing soft skills" items={r.skillGap.soft} tone="warn" empty="Soft skills well covered."/>
        </Section>

        <Section icon={ScanLine} title="ATS Keyword Analysis">
          <div className="flex items-baseline gap-2 mb-3">
            <span className="font-display font-bold text-2xl accent">{r.keywords.found.length}</span>
            <span className="text-muted text-sm">of {r.keywords.found.length + r.keywords.missing.length} keywords found</span>
          </div>
          <ProgressBar value={Math.round((r.keywords.found.length / Math.max(r.keywords.found.length + r.keywords.missing.length, 1)) * 100)} showVal={false}/>
          <div className="mt-4">
            <Chips title="✓ Found keywords" items={r.keywords.found} tone="good" empty="None found."/>
            <Chips title="✗ Missing keywords" items={r.keywords.missing} tone="bad" empty="All covered!"/>
          </div>
        </Section>
      </div>

      {/* Suggestions */}
      <Section icon={Lightbulb} title="Personalized AI Suggestions">
        <div className="grid sm:grid-cols-2 gap-3">
          {r.suggestions.map((s, i) => (<div key={i} className="surface-2 rounded-xl p-4">
              <div className="flex items-start gap-2.5">
                <span className={`mt-0.5 text-[10px] font-bold uppercase px-2 py-1 rounded-md ${s.priority === 'high' ? 'bg-rose-500/15 text-rose-400' : s.priority === 'medium' ? 'bg-amber-500/15 text-amber-400' : 'bg-sky-500/15 text-sky-400'}`}>{s.priority}</span>
                <div>
                  <p className="font-semibold text-app text-sm">{s.title}</p>
                  <p className="text-xs text-muted mt-1 leading-relaxed">{s.detail}</p>
                </div>
              </div>
            </div>))}
        </div>
      </Section>

      {/* Grammar + Projects */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Section icon={SpellCheck} title="Grammar, Spelling & Tone">
          <div className="flex items-center gap-4 mb-4">
            <ScoreRing value={r.grammar.score} size={90} stroke={8} sub="grammar"/>
            <div>
              <p className="text-sm text-muted">Writing tone</p>
              <p className="font-semibold text-app">{r.grammar.tone}</p>
              <p className="text-xs text-muted mt-1">{r.grammar.passiveCount} passive · {r.grammar.fillerCount} filler phrases</p>
            </div>
          </div>
          <ul className="space-y-2">
            {r.grammar.issues.map((i, k) => (<li key={k} className="flex items-start gap-2 text-sm text-app"><Wand2 size={15} className="accent mt-0.5 shrink-0"/> {i}</li>))}
          </ul>
        </Section>

        <Section icon={FileText} title="Project Evaluation">
          <div className="space-y-4">
            {r.projects.map((p, i) => (<div key={i} className="surface-2 rounded-xl p-4">
                <p className="font-medium text-app text-sm mb-3">{p.name}</p>
                <div className="grid grid-cols-2 gap-x-4 gap-y-2 mb-2">
                  {[['Complexity', p.complexity], ['Relevance', p.relevance], ['Tech Usage', p.techUsage], ['Documentation', p.documentation]].map(([l, v]) => (<div key={l}>
                      <ProgressBar label={l} value={v}/>
                    </div>))}
                </div>
                <p className="text-xs text-muted">{p.note}</p>
              </div>))}
          </div>
        </Section>
      </div>

      {/* Experience / Education / Formatting */}
      <Section icon={GraduationCap} title="Experience, Education & Formatting">
        <div className="grid sm:grid-cols-3 gap-4">
          <InfoCard title="Experience" text={r.experienceNote}/>
          <InfoCard title="Education" text={r.educationNote}/>
          <InfoCard title="Formatting & ATS" text={r.formattingNote}/>
        </div>
      </Section>

      {/* Interview prep */}
      <Section icon={MessagesSquare} title="AI Interview Preparation">
        <div className="grid lg:grid-cols-3 gap-4">
          {['technical', 'hr', 'behavioral'].map((cat) => (<div key={cat}>
              <h4 className="font-display font-semibold text-app mb-2 capitalize flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${cat === 'technical' ? 'bg-teal-400' : cat === 'hr' ? 'bg-amber-400' : 'bg-violet-400'}`}/> {cat}
              </h4>
              <div className="space-y-2">
                {r.interview.filter((q) => q.category === cat).map((q, i) => (<div key={i} className="surface-2 rounded-xl p-3">
                    <p className="text-sm text-app font-medium">{q.question}</p>
                    <p className="text-xs text-muted mt-1">💡 {q.tip}</p>
                  </div>))}
              </div>
            </div>))}
        </div>
      </Section>

      {/* Certs + courses */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Section icon={Award} title="Recommended Certifications">
          <ul className="space-y-2.5">
            {r.certifications.map((c, i) => (<li key={i} className="flex items-center gap-2.5 surface-2 rounded-xl px-4 py-3 text-sm text-app"><Award size={16} className="accent shrink-0"/> {c}</li>))}
          </ul>
        </Section>
        <Section icon={BookOpen} title="Recommended Courses">
          <ul className="space-y-2.5">
            {r.courses.map((c, i) => (<li key={i} className="surface-2 rounded-xl px-4 py-3">
                <p className="text-sm text-app font-medium">{c.title}</p>
                <p className="text-xs text-muted">{c.provider}</p>
              </li>))}
          </ul>
        </Section>
      </div>

      {/* Roadmap */}
      <Section icon={Target} title="Personalized Learning Roadmap">
        <div className="relative pl-6 space-y-5 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-[var(--border)]">
          {r.roadmap.map((p, i) => (<div key={i} className="relative">
              <span className="absolute -left-[18px] top-1 w-3.5 h-3.5 rounded-full bg-accent ring-4 ring-[var(--bg)]"/>
              <div className="flex flex-wrap items-baseline gap-2">
                <h4 className="font-display font-semibold text-app">{p.phase}</h4>
                <span className="text-xs accent font-medium">{p.weeks}</span>
              </div>
              <p className="text-sm text-muted mt-1">{p.focus}</p>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {p.resources.map((res, k) => (<span key={k} className="text-xs surface-2 px-2.5 py-1 rounded-lg text-app">{res}</span>))}
              </div>
            </div>))}
        </div>
      </Section>

      <div className="card p-6 text-center mt-2 mb-8">
        <p className="text-muted text-sm mb-3">Improved your resume? Upload the new version and compare your progress.</p>
        <Link to="/dashboard" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent text-white font-semibold text-sm hover:opacity-90 transition">
          <Sparkles size={16}/> Analyze another resume
        </Link>
      </div>
    </div>);
}
function Section({ icon: Icon, title, children }) {
    return (<motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="card p-6 mb-6">
      <h2 className="font-display font-semibold text-lg text-app mb-4 flex items-center gap-2"><Icon size={18} className="accent"/> {title}</h2>
      {children}
    </motion.div>);
}
function SectionRow({ s }) {
    const map = {
        present: { icon: CheckCircle2, color: 'text-teal-400', bg: 'bg-teal-500/10', label: 'Present' },
        missing: { icon: XCircle, color: 'text-rose-400', bg: 'bg-rose-500/10', label: 'Missing' },
        improve: { icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-500/10', label: 'Improve' },
    }[s.status];
    const Icon = map.icon;
    return (<div className="flex items-start gap-3 surface-2 rounded-xl p-3">
      <Icon size={18} className={`${map.color} mt-0.5 shrink-0`}/>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-medium text-app text-sm">{s.label}</span>
          <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${map.bg} ${map.color}`}>{map.label}</span>
        </div>
        <p className="text-xs text-muted mt-0.5">{s.note}</p>
      </div>
    </div>);
}
function Chips({ title, items, tone, empty }) {
    const cls = tone === 'good' ? 'bg-teal-500/12 text-teal-400' : tone === 'bad' ? 'bg-rose-500/12 text-rose-400' : 'bg-amber-500/12 text-amber-400';
    return (<div className="mb-3">
      <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-1.5">{title}</p>
      {items.length ? (<div className="flex flex-wrap gap-1.5">
          {items.map((it) => <span key={it} className={`text-xs px-2.5 py-1 rounded-lg capitalize ${cls}`}>{it}</span>)}
        </div>) : <p className="text-xs text-muted">{empty}</p>}
    </div>);
}
function InfoCard({ title, text }) {
    return (<div className="surface-2 rounded-xl p-4">
      <h4 className="font-display font-semibold text-app text-sm mb-1.5">{title}</h4>
      <p className="text-xs text-muted leading-relaxed">{text}</p>
    </div>);
}
