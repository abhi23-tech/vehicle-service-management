import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Car, ShieldCheck, Zap, Settings2, ArrowRight } from 'lucide-react';
import { supabase } from '../lib/supabase';

const Landing = () => {
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });
  }, []);

  const handleDashboardClick = (e) => {
    if (session) {
      // If already logged in, navigate straight to dashboard
      return;
    } else {
      // Prevent default navigation and show login modal
      e.preventDefault();
      setShowLoginModal(true);
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setLoginError('');

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
      
      // Successfully logged in
      setShowLoginModal(false);
      navigate('/dashboard');
    } catch (err) {
      setLoginError(err.message || 'Invalid login credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#0f172a', minHeight: '100vh', color: 'white', fontFamily: 'var(--font-body)' }}>
      {/* Landing Navbar */}
      <nav style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          padding: '1.5rem 5%', 
          position: 'absolute', 
          top: 0, 
          left: 0, 
          right: 0, 
          zIndex: 10 
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontFamily: 'var(--font-heading)', fontSize: '1.5rem', fontWeight: 800 }}>
          <Car color="var(--primary)" size={32} />
          <span>Auto<span style={{ color: 'var(--primary)' }}>Manage</span></span>
        </div>
        <Link to="/dashboard" onClick={handleDashboardClick} style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(10px)',
            color: 'white',
            padding: '0.75rem 1.5rem',
            borderRadius: '9999px',
            textDecoration: 'none',
            fontFamily: 'var(--font-heading)',
            fontWeight: 600,
            border: '1px solid rgba(255,255,255,0.2)',
            transition: 'all 0.3s ease'
        }}
        onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--primary)';
            e.currentTarget.style.borderColor = 'var(--primary)';
        }}
        onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)';
        }}
        >
          {session ? 'Return to Dashboard' : 'Login / Access'} <ArrowRight size={18} />
        </Link>
      </nav>

      {/* Hero Section */}
      <div style={{
          position: 'relative',
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          overflow: 'hidden',
          padding: '0 5%'
      }}>
        {/* Background Image with Overlay */}
        <div style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: "url('https://images.unsplash.com/photo-1625047509248-ec889cbff17f?q=80&w=2670&auto=format&fit=crop')",
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            zIndex: 0
        }}></div>
        <div style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to bottom, rgba(15, 23, 42, 0.7) 0%, rgba(15, 23, 42, 0.95) 100%)',
            zIndex: 1
        }}></div>

        {/* Hero Content */}
        <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', maxWidth: '800px', marginTop: '4rem' }}>

          <h1 style={{ 
              fontFamily: 'var(--font-heading)', 
              fontSize: 'clamp(3rem, 5vw, 4.5rem)', 
              lineHeight: 1.1, 
              fontWeight: 800, 
              marginBottom: '1.5rem',
              textShadow: '0 10px 30px rgba(0,0,0,0.5)'
          }}>
            Next-Generation <span style={{ color: 'var(--primary-light)' }}>Vehicle Service</span> Management.
          </h1>
          
          <Link to="/dashboard" onClick={handleDashboardClick} style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.75rem',
              backgroundColor: 'var(--primary)',
              color: 'white',
              padding: '1rem 2.5rem',
              borderRadius: '9999px',
              textDecoration: 'none',
              fontFamily: 'var(--font-heading)',
              fontWeight: 700,
              fontSize: '1.1rem',
              boxShadow: '0 10px 25px -5px rgba(67, 56, 202, 0.5)',
              transition: 'transform 0.2s',
          }}
          onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
          >
            {session ? 'Enter Platform' : 'Secure Login'}
          </Link>
        </div>
      </div>

      {/* Features / About Section */}
      <div style={{ backgroundColor: '#0f172a', padding: '6rem 5%', position: 'relative', zIndex: 5 }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '2.5rem', marginBottom: '1rem' }}>Powerful System Capabilities</h2>

          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
            {/* Feature 1 */}
            <div style={{ 
                backgroundColor: 'rgba(30, 41, 59, 0.5)', 
                border: '1px solid rgba(255,255,255,0.05)', 
                padding: '2.5rem', 
                borderRadius: '24px',
                transition: 'transform 0.3s'
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-5px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <div style={{ width: '60px', height: '60px', backgroundColor: 'rgba(67, 56, 202, 0.2)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary-light)', marginBottom: '1.5rem' }}>
                <ShieldCheck size={30} />
              </div>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem', fontFamily: 'var(--font-heading)' }}>Relational Integrity</h3>
              <p style={{ color: '#94a3b8', lineHeight: 1.6 }}>Fully normalized SQL database using primary and foreign keys to dynamically track Customers and their respective Vehicles safely.</p>
            </div>

            {/* Feature 2 */}
            <div style={{ 
                backgroundColor: 'rgba(30, 41, 59, 0.5)', 
                border: '1px solid rgba(255,255,255,0.05)', 
                padding: '2.5rem', 
                borderRadius: '24px',
                transition: 'transform 0.3s'
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-5px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <div style={{ width: '60px', height: '60px', backgroundColor: 'rgba(16, 185, 129, 0.1)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#34d399', marginBottom: '1.5rem' }}>
                <Settings2 size={30} />
              </div>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem', fontFamily: 'var(--font-heading)' }}>Dynamic Scheduling</h3>
              <p style={{ color: '#94a3b8', lineHeight: 1.6 }}>Assign mechanics to incoming vehicle repairs instantly using React state management and live database dropdown queries.</p>
            </div>

            {/* Feature 3 */}
            <div style={{ 
                backgroundColor: 'rgba(30, 41, 59, 0.5)', 
                border: '1px solid rgba(255,255,255,0.05)', 
                padding: '2.5rem', 
                borderRadius: '24px',
                transition: 'transform 0.3s'
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-5px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <div style={{ width: '60px', height: '60px', backgroundColor: 'rgba(245, 158, 11, 0.1)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fbbf24', marginBottom: '1.5rem' }}>
                <Zap size={30} />
              </div>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem', fontFamily: 'var(--font-heading)' }}>Live Financials</h3>
              <p style={{ color: '#94a3b8', lineHeight: 1.6 }}>Generate final checkout bills with real-time Dashboard Revenue aggregations that track paid vs pending service statuses.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Login Modal */}
      {showLoginModal && (
        <div style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.8)',
            backdropFilter: 'blur(12px)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 100,
            padding: '1rem'
        }}>
            <div style={{
                backgroundColor: 'var(--bg-surface)',
                borderRadius: '24px',
                width: '100%',
                maxWidth: '400px',
                padding: '2.5rem',
                color: 'var(--text-dark)',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                position: 'relative'
            }}>
                <button 
                  onClick={() => setShowLoginModal(false)}
                  style={{
                      position: 'absolute',
                      top: '1.5rem',
                      right: '1.5rem',
                      background: 'none',
                      border: 'none',
                      fontSize: '1.5rem',
                      color: 'var(--text-muted)',
                      cursor: 'pointer'
                  }}
                >
                    &times;
                </button>

                <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.75rem', marginBottom: '0.5rem' }}>Administrator Login</h2>
                <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '0.9rem' }}>Secure access to the service dashboard.</p>

                {loginError && (
                    <div style={{ backgroundColor: '#fef2f2', color: '#b91c1c', padding: '0.75rem', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.85rem', fontWeight: 600 }}>
                        {loginError}
                    </div>
                )}

                <form onSubmit={handleLoginSubmit}>
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.9rem' }}>Email Address</label>
                        <input 
                            type="email" 
                            required 
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '0.875rem 1rem',
                                borderRadius: '12px',
                                border: '1.5px solid var(--border-color)',
                                backgroundColor: '#f8fafc',
                                outline: 'none',
                                fontSize: '1rem'
                            }}
                        />
                    </div>
                    <div style={{ marginBottom: '2rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.9rem' }}>Password</label>
                        <input 
                            type="password" 
                            required 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '0.875rem 1rem',
                                borderRadius: '12px',
                                border: '1.5px solid var(--border-color)',
                                backgroundColor: '#f8fafc',
                                outline: 'none',
                                fontSize: '1rem'
                            }}
                        />
                    </div>
                    <button 
                      type="submit" 
                      disabled={loading}
                      style={{
                          width: '100%',
                          padding: '1rem',
                          backgroundColor: 'var(--primary)',
                          color: 'white',
                          border: 'none',
                          borderRadius: '12px',
                          fontWeight: 700,
                          fontSize: '1rem',
                          cursor: loading ? 'not-allowed' : 'pointer',
                          opacity: loading ? 0.7 : 1,
                          transition: 'background-color 0.2s'
                      }}
                    >
                        {loading ? 'Authenticating...' : 'Sign In'}
                    </button>
                    <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        Ensure you register your email within Supabase Auth settings to enable login testing!
                    </p>
                </form>
            </div>
        </div>
      )}
    </div>
  );
};
export default Landing;
