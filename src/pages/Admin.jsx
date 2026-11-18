import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, Tooltip, PieChart, Pie, LineChart, Line, CartesianGrid, } from 'recharts';
import { Users, FileText, TrendingUp, ShieldCheck, Trash2, Activity, Target, Star, } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getUsers, getAllReports, getEvents, deleteUser } from '../lib/store';
const PIE = ['#2dd4bf', '#60a5fa', '#f59e0b', '#8b5cf6', '#fb7185', '#34d399', '#facc15', '#a78bfa'];
export default function Admin() {
    const { user } = useApp();
    const nav = useNavigate();
    const [users, setUsers] = useState([]);
    const [reports, setReports] = useState([]);
    const load = () => { setUsers(getUsers()); setReports(getAllReports()); };
    useEffect(load, []);
    if (!user || user.role !== 'admin') {
        nav('/dashboard');
        return null;
    }
    const events = getEvents();
    const avgScore = reports.length ? Math.round(reports.reduce((s, r) => s + r.overallScore, 0) / reports.length) : 0;
    // field popularity
    const fieldCounts = {};
    reports.forEach((r) => { fieldCounts[r.field] = (fieldCounts[r.field] || 0) + 1; });
    const fieldData = Object.entries(fieldCounts).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
    // activity over last 7 days
    const days = Array.from({ length: 7 }).map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        d.setHours(0, 0, 0, 0);
        const next = d.getTime() + 86400000;
        const count = reports.filter((r) => r.createdAt >= d.getTime() && r.createdAt < next).length;
        return { day: d.toLocaleDateString(undefined, { weekday: 'short' }), analyses: count };
    });
    const scoreBuckets = [
        { name: '0-40', count: reports.filter(r => r.overallScore < 40).length },
        { name: '40-60', count: reports.filter(r => r.overallScore >= 40 && r.overallScore < 60).length },
        { name: '60-80', count: reports.filter(r => r.overallScore >= 60 && r.overallScore < 80).length },
        { name: '80-100', count: reports.filter(r => r.overallScore >= 80).length },
    ];
    const removeUser = (id) => {
        if (id === 'admin-seed') {
            alert('Cannot delete the seed admin.');
            return;
        }
        if (confirm('Delete this user and all their data?')) {
            deleteUser(id);
            load();
        }
    };
    return (<div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3 mb-2">
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-500 to-teal-400 grid place-items-center text-white"><ShieldCheck size={22}/></div>
        <div>
          <h1 className="font-display font-bold text-3xl text-app">Admin Dashboard</h1>
          <p className="text-muted text-sm">Platform usage, analytics & user management.</p>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 my-6">
        <Stat icon={Users} label="Total Users" value={users.length} color="#2dd4bf"/>
        <Stat icon={FileText} label="Resumes Analyzed" value={reports.length} color="#60a5fa"/>
        <Stat icon={Star} label="Avg Resume Score" value={avgScore} color="#f59e0b"/>
        <Stat icon={Activity} label="Total Events" value={events.length} color="#8b5cf6"/>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Field popularity */}
        <Card title="Popular Career Fields" icon={Target}>
          {fieldData.length ? (<div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={fieldData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={(e) => `${e.name} (${e.value})`} labelLine={false}>
                    {fieldData.map((_, i) => <Cell key={i} fill={PIE[i % PIE.length]}/>)}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle}/>
                </PieChart>
              </ResponsiveContainer>
            </div>) : <Empty />}
        </Card>

        {/* Activity */}
        <Card title="Analyses — Last 7 Days" icon={TrendingUp}>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={days}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/>
                <XAxis dataKey="day" tick={{ fill: 'var(--muted)', fontSize: 12 }}/>
                <YAxis allowDecimals={false} tick={{ fill: 'var(--muted)', fontSize: 12 }}/>
                <Tooltip contentStyle={tooltipStyle}/>
                <Line type="monotone" dataKey="analyses" stroke="#2dd4bf" strokeWidth={3} dot={{ fill: '#2dd4bf', r: 4 }}/>
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Score distribution */}
        <Card title="Score Distribution" icon={BarChart}>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scoreBuckets}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/>
                <XAxis dataKey="name" tick={{ fill: 'var(--muted)', fontSize: 12 }}/>
                <YAxis allowDecimals={false} tick={{ fill: 'var(--muted)', fontSize: 12 }}/>
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'var(--surface-2)' }}/>
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {scoreBuckets.map((_, i) => <Cell key={i} fill={PIE[i]}/>)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Recent resumes */}
        <Card title="Recently Uploaded Resumes" icon={FileText}>
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {reports.length ? [...reports].sort((a, b) => b.createdAt - a.createdAt).slice(0, 12).map((r) => {
            const owner = users.find((u) => u.id === r.userId);
            return (<div key={r.id} className="flex items-center justify-between surface-2 rounded-lg px-3 py-2.5">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-app truncate">{r.fileName}</p>
                    <p className="text-xs text-muted truncate">{owner?.email || 'unknown'} · {r.field}</p>
                  </div>
                  <span className="font-display font-bold text-sm shrink-0" style={{ color: r.overallScore >= 70 ? '#2dd4bf' : '#f59e0b' }}>{r.overallScore}</span>
                </div>);
        }) : <Empty />}
          </div>
        </Card>
      </div>

      {/* Users table */}
      <Card title="User Management" icon={Users} className="mt-6">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-muted border-b border-app">
                <th className="py-2.5 pr-4 font-medium">Name</th>
                <th className="py-2.5 pr-4 font-medium">Email</th>
                <th className="py-2.5 pr-4 font-medium">Role</th>
                <th className="py-2.5 pr-4 font-medium">Resumes</th>
                <th className="py-2.5 pr-4 font-medium">Joined</th>
                <th className="py-2.5 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (<tr key={u.id} className="border-b border-app/50">
                  <td className="py-3 pr-4 text-app font-medium">{u.name}</td>
                  <td className="py-3 pr-4 text-muted">{u.email}</td>
                  <td className="py-3 pr-4">
                    <span className={`text-xs px-2 py-0.5 rounded font-semibold ${u.role === 'admin' ? 'bg-violet-500/15 text-violet-400' : 'bg-teal-500/15 text-teal-400'}`}>{u.role}</span>
                  </td>
                  <td className="py-3 pr-4 text-app">{reports.filter((r) => r.userId === u.id).length}</td>
                  <td className="py-3 pr-4 text-muted">{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td className="py-3 text-right">
                    <button onClick={() => removeUser(u.id)} className="w-8 h-8 grid place-items-center rounded-lg text-muted hover:text-rose-400 ml-auto" disabled={u.id === 'admin-seed'}>
                      <Trash2 size={15}/>
                    </button>
                  </td>
                </tr>))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>);
}
const tooltipStyle = { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, color: 'var(--text)' };
function Stat({ icon: Icon, label, value, color }) {
    return (<div className="card p-5">
      <div className="w-10 h-10 rounded-xl grid place-items-center mb-3" style={{ background: `${color}1f`, color }}><Icon size={20}/></div>
      <div className="font-display font-extrabold text-3xl text-app">{value}</div>
      <div className="text-sm text-muted">{label}</div>
    </div>);
}
function Card({ title, icon: Icon, children, className = '' }) {
    return (<div className={`card p-6 ${className}`}>
      <h2 className="font-display font-semibold text-lg text-app mb-4 flex items-center gap-2"><Icon size={18} className="accent"/> {title}</h2>
      {children}
    </div>);
}
function Empty() { return <p className="text-muted text-sm text-center py-10">No data yet.</p>; }
