import { createContext, useContext, useEffect, useState } from 'react';
import { currentUser, ensureSeed, login as doLogin, logout as doLogout, createUser } from '../lib/store';
const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);
export function AppProvider({ children }) {
    const [user, setUser] = useState(null);
    const [theme, setTheme] = useState(() => localStorage.getItem('ra_theme') || 'dark');
    useEffect(() => {
        ensureSeed();
        setUser(currentUser());
    }, []);
    useEffect(() => {
        const root = document.documentElement;
        if (theme === 'dark')
            root.classList.add('dark');
        else
            root.classList.remove('dark');
        localStorage.setItem('ra_theme', theme);
    }, [theme]);
    const value = {
        user,
        theme,
        toggleTheme: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
        login: (email, pw) => { setUser(doLogin(email, pw)); },
        signup: (name, email, pw) => { createUser(name, email, pw); setUser(doLogin(email, pw)); },
        logout: () => { doLogout(); setUser(null); },
        refresh: () => setUser(currentUser()),
    };
    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
