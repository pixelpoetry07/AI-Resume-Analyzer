import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Moon, Sun, LogOut, LayoutDashboard, ShieldCheck, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
export default function Navbar() {
    const { user, theme, toggleTheme, logout } = useApp();
    const nav = useNavigate();
    const loc = useLocation();
    const active = (p) => loc.pathname === p;
    return (<header className="sticky top-0 z-40 backdrop-blur-xl bg-surface/80 border-b border-app">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to={user ? '/dashboard' : '/'} className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-400 to-violet-500 grid place-items-center text-white">
            <Sparkles size={18}/>
          </div>
          <span className="font-display font-bold text-lg text-app">Resume<span className="accent">IQ</span></span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          {user && (<Link to="/dashboard" className={`hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition ${active('/dashboard') ? 'bg-accent/10 accent' : 'text-muted hover:text-app'}`}>
              <LayoutDashboard size={16}/> Dashboard
            </Link>)}
          {user?.role === 'admin' && (<Link to="/admin" className={`hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition ${active('/admin') ? 'bg-accent/10 accent' : 'text-muted hover:text-app'}`}>
              <ShieldCheck size={16}/> Admin
            </Link>)}
          <button onClick={toggleTheme} aria-label="Toggle theme" className="w-9 h-9 grid place-items-center rounded-lg surface-2 text-app hover:text-accent transition">
            {theme === 'dark' ? <Sun size={17}/> : <Moon size={17}/>}
          </button>
          {user ? (<div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-2 pl-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-pink-500 grid place-items-center text-white text-xs font-bold">
                  {user.name.slice(0, 1).toUpperCase()}
                </div>
                <span className="text-sm text-app font-medium max-w-[120px] truncate">{user.name}</span>
              </div>
              <button onClick={() => { logout(); nav('/'); }} className="w-9 h-9 grid place-items-center rounded-lg surface-2 text-muted hover:text-rose-400 transition" aria-label="Logout">
                <LogOut size={17}/>
              </button>
            </div>) : (<Link to="/login" className="px-4 py-2 rounded-lg bg-accent text-white text-sm font-semibold hover:opacity-90 transition">
              Sign in
            </Link>)}
        </nav>
      </div>
    </header>);
}
