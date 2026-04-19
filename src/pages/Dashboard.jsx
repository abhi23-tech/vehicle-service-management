import React, { useState, useEffect } from 'react';
import { Users, Car, Wrench, FileText } from 'lucide-react';
import { supabase } from '../lib/supabase';

const Card = ({ title, value, icon: Icon, color }) => (
  <div
    className="card"
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: '1.5rem' // FIXED spacing
    }}
  >
    <div
      style={{
        backgroundColor: color,
        color: 'white',
        padding: '1rem',
        borderRadius: 'var(--radius-md)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <Icon size={24} />
    </div>

    <div style={{ marginLeft: '0.5rem' }}> {/* small push from icon */}
      <div
        style={{
          color: 'var(--text-muted)',
          fontSize: '0.875rem',
          fontWeight: '500'
        }}
      >
        {title}
      </div>

      <div
        style={{
          fontSize: '2rem',
          fontWeight: '700',
          marginTop: '4px'
        }}
      >
        {value}
      </div>
    </div>
  </div>
);

const Dashboard = () => {
  const [stats, setStats] = useState({
    customers: 0,
    vehicles: 0,
    mechanics: 0,
    revenue: 0
  });
  const [recentServices, setRecentServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Fetch counts using Supabase exact head count
      const { count: cCount } = await supabase.from('customers').select('*', { count: 'exact', head: true });
      const { count: vCount } = await supabase.from('vehicles').select('*', { count: 'exact', head: true });
      const { count: mCount } = await supabase.from('mechanics').select('*', { count: 'exact', head: true });
      
      // 2. Fetch revenue (Sum of all paid bills)
      const { data: billsData } = await supabase.from('bills').select('amount').eq('status', 'Paid');
      const totalRev = billsData?.reduce((acc, curr) => acc + Number(curr.amount), 0) || 0;

      setStats({
        customers: cCount || 0,
        vehicles: vCount || 0,
        mechanics: mCount || 0,
        revenue: totalRev
      });

      // 3. Fetch recent service records
      const { data: servicesData } = await supabase
        .from('service_records')
        .select(`
          service_id, 
          service_date, 
          vehicles (reg_no), 
          mechanics (name)
        `)
        .order('service_date', { ascending: false })
        .limit(5);

      setRecentServices(servicesData || []);
    } catch (err) {
      console.error("Failed to load dashboard data", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loader-container"><div className="spinner"></div></div>;
  }

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard Overview</h1>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 'var(--space-lg)', marginBottom: 'var(--space-xl)' }}>
        <Card title="Total Customers" value={stats.customers} icon={Users} color="#3b82f6" />
        <Card title="Vehicles Registered" value={stats.vehicles} icon={Car} color="#8b5cf6" />
        <Card title="Active Mechanics" value={stats.mechanics} icon={Wrench} color="#10b981" />
        <Card title="Revenue (Paid)" value={`₹${stats.revenue.toLocaleString()}`} icon={FileText} color="#f59e0b" />
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: 'var(--space-md)' }}>Recent Service Activities</h2>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Service ID</th>
                <th>Date</th>
                <th>Vehicle Reg</th>
                <th>Mechanic</th>
              </tr>
            </thead>
            <tbody>
              {recentServices.length === 0 ? (
                <tr><td colSpan="4" style={{ textAlign: 'center', padding: 'var(--space-xl)' }}>No recent services.</td></tr>
              ) : (
                recentServices.map(s => (
                  <tr key={s.service_id}>
                    <td>#{s.service_id}</td>
                    <td>{s.service_date}</td>
                    <td style={{ fontWeight: 600 }}>{s.vehicles?.reg_no || 'Unknown'}</td>
                    <td>{s.mechanics?.name || 'Unknown'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
