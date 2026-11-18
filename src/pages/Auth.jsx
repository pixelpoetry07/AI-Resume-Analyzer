import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, Mail, Lock, User as UserIcon, AlertCircle, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
export default function Auth() {
    const [mode, setMode] = useState('login');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [pw, setPw] = useState('');
    const [err, setErr] = useState('');
    const { login, signup } = useApp();
    const nav = useNavigate();
    const submit = (e) => {
        e.preventDefault();
        setErr('');
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
            setErr('Enter a valid email address.');
            return;
        }
        if (pw.length < 6) {
            setErr('Password must be at least 6 characters.');
            return;
        }
        if (mode === 'signup' && name.trim().length < 2) {
            setErr('Please enter your name.');
            return;
        }
        try {
            if (mode === 'login')
                login(email, pw);
            else
                signup(name.trim(), email, pw);
            nav('/dashboard');
        }
        catch (e) {
            setErr(e.message || 'Something went wrong.');
        }
    };
    const demo = (e, p) => { setEmail(e); setPw(p); setMode('login'); };
    return (<div className="grid-bg min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .5 }} className="w-full max-w-md">
        <div className="card p-8">
          <div className="flex items-center gap-2.5 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-400 to-violet-500 grid place-items-center text-white">
              <Sparkles size={20}/>
            </div>
            <span className="font-display font-bold text-xl text-app">Resume<span className="accent">IQ</span></span>
          </div>

          <h1 className="font-display font-bold text-2xl text-app">
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </h1>
          <p className="text-muted text-sm mt-1 mb-6">
            {mode === 'login' ? 'Sign in to access your analysis dashboard.' : 'Start analyzing your resume in seconds.'}
          </p>

          {err && (<div className="flex items-start gap-2 text-sm text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2.5 mb-4">
              <AlertCircle size={16} className="mt-0.5 shrink-0"/> <span>{err}</span>
            </div>)}

          <form onSubmit={submit} className="space-y-4">
            {mode === 'signup' && (<Field icon={UserIcon} placeholder="Full name" value={name} onChange={setName}/>)}
            <Field icon={Mail} placeholder="Email address" type="email" value={email} onChange={setEmail}/>
            <Field icon={Lock} placeholder="Password" type="password" value={pw} onChange={setPw}/>
            <button type="submit" className="w-full py-3 rounded-xl bg-accent text-white font-semibold hover:opacity-90 transition">
              {mode === 'login' ? 'Sign in' : 'Create account'}
            </button>
          </form>

          <p className="text-sm text-muted text-center mt-5">
            {mode === 'login' ? "Don't have an account? " : 'Already registered? '}
            <button onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setErr(''); }} className="accent font-semibold hover:underline">
              {mode === 'login' ? 'Sign up' : 'Sign in'}
            </button>
          </p>

          <div className="mt-6 pt-5 border-t border-app">
            <p className="text-xs text-muted mb-2 flex items-center gap-1.5"><ShieldCheck size={13}/> Quick demo logins</p>
            <div className="flex gap-2">
              <button onClick={() => demo('admin@resumeiq.app', 'admin123')} className="flex-1 text-xs px-3 py-2 rounded-lg surface-2 text-app hover:text-accent transition">
                Admin demo
              </button>
              <button onClick={() => { setMode('signup'); setName('Demo User'); setEmail('demo@resumeiq.app'); setPw('demo123'); }} className="flex-1 text-xs px-3 py-2 rounded-lg surface-2 text-app hover:text-accent transition">
                New user
              </button>
            </div>
          </div>
        </div>
        <p className="text-center text-xs text-muted mt-4">Data is stored locally in your browser only.</p>
      </motion.div>
    </div>);
}
function Field({ icon: Icon, placeholder, value, onChange, type = 'text' }) {
    return (<div className="relative">
      <Icon size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"/>
      <input type={type} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} className="w-full surface-2 border border-app rounded-xl pl-11 pr-4 py-3 text-app placeholder:text-muted outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition"/>
    </div>);
}
