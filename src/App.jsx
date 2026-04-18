import { BrowserRouter as Router, Routes, Route, Link, useLocation, Navigate, Outlet } from 'react-router-dom';
import { LayoutDashboard, Users, Car, Wrench, FileText, Blocks, Package, LogOut } from 'lucide-react';
import React, { useState, useEffect, createContext, useContext } from 'react';
import { supabase } from './lib/supabase';

import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import Vehicles from './pages/Vehicles';
import Mechanics from './pages/Mechanics';
import SpareParts from './pages/SpareParts';
import Services from './pages/Services';
import Billing from './pages/Billing';

// --- Auth Context ---
const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ session, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

// --- Protected Route Wrapper ---
const ProtectedRoute = ({ children }) => {
  const { session } = useAuth();
  if (!session) {
    return <Navigate to="/" replace />;
  }
  return children;
};


// --- Sidebar ---
const Sidebar = () => {
  const location = useLocation();
  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { path: '/customers', label: 'Customers', icon: <Users size={20} /> },
    { path: '/vehicles', label: 'Vehicles', icon: <Car size={20} /> },
    { path: '/mechanics', label: 'Mechanics', icon: <Wrench size={20} /> },
    { path: '/spare-parts', label: 'Spare Parts', icon: <Package size={20} /> },
    { path: '/services', label: 'Service Records', icon: <Blocks size={20} /> },
    { path: '/billing', label: 'Billing', icon: <FileText size={20} /> },
  ];

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <Car size={32} style={{ marginRight: '0.5rem' }} />
        AutoManage
      </div>
      <nav className="nav-links">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
          >
            {item.icon}
            {item.label}
          </Link>
        ))}
      </nav>
      
      <div style={{ padding: '2rem 1.5rem', marginTop: 'auto', borderTop: '1px solid var(--border-color)' }}>
        <button onClick={handleLogout} className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
          <LogOut size={16} /> Logout Access
        </button>
      </div>
    </div>
  );
};

// --- Topbar ---
const Topbar = () => {
  const { session } = useAuth();
  const fallbackEmail = session?.user?.email || "Admin User";

  return (
    <header className="topbar">
      <div></div> {/* Left Spacer if needed */}
      <div className="topbar-right">
        <div style={{ textAlign: 'right', lineHeight: '1.2' }}>
          <div style={{ fontWeight: '700', fontSize: '0.9rem', color: 'var(--text-dark)' }}>{fallbackEmail}</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: '500' }}>System Administrator</div>
        </div>
        <div style={{ 
          width: '42px', 
          height: '42px', 
          borderRadius: '50%', 
          backgroundColor: 'var(--primary-light)', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          color: 'var(--primary)', 
          fontWeight: '700',
          fontSize: '1.1rem',
          textTransform: 'uppercase'
        }}>
          {fallbackEmail.charAt(0)}
        </div>
      </div>
    </header>
  );
};

// --- Layout Wrapper ---
const LayoutWrapper = () => {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-wrapper">
        <Topbar />
        <main className="main-content">
          <Outlet /> 
        </main>
      </div>
    </div>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Landing Route */}
          <Route path="/" element={<Landing />} />
          
          {/* Protected Dashboard Routes */}
          <Route element={<ProtectedRoute><LayoutWrapper /></ProtectedRoute>}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/vehicles" element={<Vehicles />} />
            <Route path="/mechanics" element={<Mechanics />} />
            <Route path="/spare-parts" element={<SpareParts />} />
            <Route path="/services" element={<Services />} />
            <Route path="/billing" element={<Billing />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default App;
