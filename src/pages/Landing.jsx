import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, Target, ScanLine, Brain, FileSearch, ShieldCheck, BarChart3, GraduationCap, MessagesSquare, ArrowRight, CheckCircle2, Gauge, } from 'lucide-react';
import { CAREER_FIELDS } from '../lib/fields';
const features = [
    { icon: Gauge, title: 'Multi-dimensional Scoring', desc: 'Overall, ATS, career readiness & skills-match scores — each explained, never just a number.' },
    { icon: ScanLine, title: 'ATS Keyword Engine', desc: 'See exactly which ATS keywords you have and which you’re missing for your target role.' },
    { icon: FileSearch, title: 'Section-by-Section Audit', desc: 'Every section graded Present, Missing or Needs Improvement with specific fixes.' },
    { icon: Brain, title: 'Skill Gap Analysis', desc: 'Pinpoints missing technical & soft skills against your chosen career field.' },
    { icon: MessagesSquare, title: 'Interview Prep', desc: 'Personalized technical, HR & behavioral questions generated from your resume.' },
    { icon: GraduationCap, title: 'Learning Roadmap', desc: 'Certifications, courses & a week-by-week plan to close your gaps.' },
];
export default function Landing() {
    return (<div className="grid-bg">
      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-20 pb-24 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .6 }}>
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full surface text-xs font-medium accent mb-6">
            <Sparkles size={13}/> AI-powered resume intelligence
          </span>
          <h1 className="font-display font-extrabold text-4xl sm:text-6xl leading-[1.05] tracking-tight text-app max-w-4xl mx-auto">
            Beat the bots. <br />
            <span className="bg-gradient-to-r from-teal-400 via-cyan-400 to-violet-500 bg-clip-text text-transparent">Land the interview.</span>
          </h1>
          <p className="mt-6 text-lg text-muted max-w-2xl mx-auto">
            Upload your resume, pick a career field, and get a recruiter-grade analysis — ATS scores, skill gaps,
            keyword audits, interview questions and a personalized roadmap. Every score explains <em>why</em>.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link to="/login" className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-accent text-white font-semibold glow-teal hover:opacity-90 transition">
              Analyze my resume <ArrowRight size={18} className="group-hover:translate-x-1 transition"/>
            </Link>
            <a href="#features" className="px-6 py-3.5 rounded-xl surface text-app font-semibold hover:border-app transition">
              See features
            </a>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted">
            {['No sign-up cost', 'PDF / DOCX / TXT', 'Privacy-first — delete anytime'].map((t) => (<span key={t} className="inline-flex items-center gap-1.5"><CheckCircle2 size={15} className="accent"/> {t}</span>))}
          </div>
        </motion.div>

        {/* floating score preview */}
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7, delay: .2 }} className="mt-16 max-w-4xl mx-auto card p-6 sm:p-8 grid sm:grid-cols-4 gap-6">
          {[
            { l: 'Overall', v: 82, c: '#2dd4bf' },
            { l: 'ATS Score', v: 76, c: '#60a5fa' },
            { l: 'Readiness', v: 71, c: '#f59e0b' },
            { l: 'Skills Match', v: 68, c: '#8b5cf6' },
        ].map((s) => (<div key={s.l} className="text-center">
              <div className="font-display font-extrabold text-4xl" style={{ color: s.c }}>{s.v}</div>
              <div className="text-xs uppercase tracking-wider text-muted mt-1">{s.l}</div>
              <div className="h-1.5 rounded-full surface-2 mt-3 overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${s.v}%`, background: s.c }}/>
              </div>
            </div>))}
        </motion.div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center mb-14">
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-app">Everything a recruiter checks — automated</h2>
          <p className="text-muted mt-3 max-w-2xl mx-auto">A complete analysis suite built for serious job seekers and final-year portfolios.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f, i) => (<motion.div key={f.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }} className="card p-6 hover:glow-teal transition group">
              <div className="w-11 h-11 rounded-xl bg-accent/10 grid place-items-center accent mb-4 group-hover:scale-110 transition">
                <f.icon size={20}/>
              </div>
              <h3 className="font-display font-semibold text-lg text-app">{f.title}</h3>
              <p className="text-muted text-sm mt-2 leading-relaxed">{f.desc}</p>
            </motion.div>))}
        </div>
      </section>

      {/* Fields */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="card p-8 sm:p-10">
          <div className="flex items-center gap-2 accent mb-4"><Target size={18}/><span className="font-semibold">Tailored to your career field</span></div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-app mb-6">12+ fields, each with its own ATS keyword set</h2>
          <div className="flex flex-wrap gap-2.5">
            {CAREER_FIELDS.map((f) => (<span key={f.id} className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full surface-2 text-sm text-app font-medium">
                <span>{f.icon}</span> {f.label}
              </span>))}
            <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full surface-2 text-sm text-app font-medium">🎯 + Custom field</span>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <div className="card p-10 sm:p-14 text-center bg-gradient-to-br from-teal-500/10 to-violet-500/10">
          <BarChart3 size={36} className="accent mx-auto mb-4"/>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-app">Ready to see your score?</h2>
          <p className="text-muted mt-3 max-w-xl mx-auto">Create a free account, upload your resume, and get an actionable report in seconds.</p>
          <Link to="/login" className="mt-8 inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-accent text-white font-semibold glow-teal hover:opacity-90 transition">
            Get started free <ArrowRight size={18}/>
          </Link>
          <p className="text-xs text-muted mt-5 flex items-center justify-center gap-1.5"><ShieldCheck size={14}/> Your data stays in your browser. Delete it any time.</p>
        </div>
      </section>

      <footer className="border-t border-app py-8 text-center text-sm text-muted">
        ResumeIQ — AI Resume Analyzer · Built as a final-year B.Sc. Computer Science project demo.
      </footer>
    </div>);
}
