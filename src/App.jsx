import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import Landing from './pages/Landing';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Report from './pages/Report';
import Compare from './pages/Compare';
import Admin from './pages/Admin';
function Protected({ children }) {
    const { user } = useApp();
    if (!user)
        return <Navigate to="/login" replace/>;
    return <>{children}</>;
}
function Shell() {
    const { user } = useApp();
    return (<div className="min-h-screen bg-app text-app">
      <Navbar />
      <Routes>
        <Route path="/" element={user ? <Navigate to="/dashboard" replace/> : <Landing />}/>
        <Route path="/login" element={user ? <Navigate to="/dashboard" replace/> : <Auth />}/>
        <Route path="/dashboard" element={<Protected><Dashboard /></Protected>}/>
        <Route path="/report/:id" element={<Protected><Report /></Protected>}/>
        <Route path="/compare/:a/:b" element={<Protected><Compare /></Protected>}/>
        <Route path="/admin" element={<Protected><Admin /></Protected>}/>
        <Route path="*" element={<Navigate to="/" replace/>}/>
      </Routes>
    </div>);
}
export default function App() {
    return (<AppProvider>
      <BrowserRouter>
        <Shell />
      </BrowserRouter>
    </AppProvider>);
}
