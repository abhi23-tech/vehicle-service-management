import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { FileText, Edit2, Trash2 } from 'lucide-react';

const Billing = () => {
  const [bills, setBills] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    service_id: '',
    amount: '',
    status: 'Pending',
    payment_mode: 'Cash',
    payment_date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    fetchBills();
    fetchServicesForDropdown();
  }, []);

  const fetchBills = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from('bills').select('*').order('bill_id', { ascending: true });
      if (error) throw error;
      setBills(data || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch bills.');
    } finally {
      setLoading(false);
    }
  };

  const fetchServicesForDropdown = async () => {
    try {
      const { data, error } = await supabase
        .from('service_records')
        .select(`service_id, service_date, cost, vehicles(reg_no)`);
      if (error) throw error;
      setServices(data || []);
    } catch (err) {
      console.error('Failed to load services for dropdown', err);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const openModal = (bill = null) => {
    if (bill) {
      setEditingId(bill.bill_id);
      setFormData({
        service_id: bill.service_id || '',
        amount: bill.amount || '',
        status: bill.status || 'Pending',
        payment_mode: bill.payment_mode || 'Cash',
        payment_date: bill.payment_date || ''
      });
    } else {
      setEditingId(null);
      setFormData({ service_id: '', amount: '', status: 'Pending', payment_mode: 'Cash', payment_date: new Date().toISOString().split('T')[0] });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({ service_id: '', amount: '', status: 'Pending', payment_mode: 'Cash', payment_date: new Date().toISOString().split('T')[0] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!formData.service_id) throw new Error('Service ID must be selected.');

      const mappedData = {
        ...formData,
        service_id: parseInt(formData.service_id, 10),
        amount: parseFloat(formData.amount)
      };

      if (editingId) {
        const { error } = await supabase.from('bills').update(mappedData).eq('bill_id', editingId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('bills').insert([mappedData]);
        if (error) throw error;
      }

      closeModal();
      fetchBills();
    } catch (err) {
      setError(err.message || 'Failed to generic bill logic.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this bill?")) return;
    try {
      const { error } = await supabase.from('bills').delete().eq('bill_id', id);
      if (error) throw error;
      fetchBills();
    } catch (err) {
      setError(err.message || 'Failed to delete bill.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Billing & Payments</h1>
        <button className="btn btn-primary" onClick={() => openModal()}>
          <FileText size={16} /> Generate Bill
        </button>
      </div>

      {error && <div className="alert alert-error">! {error}</div>}

      <div className="card">
        {loading ? (
           <div className="loader-container"><div className="spinner"></div></div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Bill ID</th>
                  <th>Service ID</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Payment Mode</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bills.length === 0 ? (
                  <tr><td colSpan="7" style={{ textAlign: 'center', padding: 'var(--space-xl)' }}>No billing records found.</td></tr>
                ) : (
                  bills.map(b => (
                     <tr key={b.bill_id}>
                       <td>{b.bill_id}</td>
                       <td>#{b.service_id}</td>
                       <td>₹{b.amount}</td>
                       <td>
                         <span style={{ 
                            color: b.status === 'Paid' ? '#10b981' : '#f59e0b', 
                            fontWeight: 600 
                         }}>
                            {b.status}
                         </span>
                       </td>
                       <td>{b.payment_mode}</td>
                       <td>{b.payment_date}</td>
                       <td style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                         <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem' }} onClick={() => openModal(b)} title="Edit">
                           <Edit2 size={16} color="var(--primary-color)" />
                         </button>
                         <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem' }} onClick={() => handleDelete(b.bill_id)} title="Delete">
                           <Trash2 size={16} color="var(--error-color)" />
                         </button>
                       </td>
                     </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{editingId ? 'Edit Bill' : 'Generate New Bill'}</h2>
              <button className="modal-close" type="button" onClick={closeModal}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Completed Service</label>
                  <select name="service_id" className="form-input" required value={formData.service_id} onChange={handleInputChange}>
                     <option value="">-- Select Service --</option>
                     {services.map(s => (
                       <option key={s.service_id} value={s.service_id}>
                         #{s.service_id} - {s.vehicles?.reg_no} (₹{s.cost})
                       </option>
                     ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Bill Amount (₹)</label>
                  <input type="number" step="0.01" name="amount" className="form-input" required value={formData.amount} onChange={handleInputChange} />
                </div>
                <div className="form-group">
                  <label className="form-label">Payment Status</label>
                  <select name="status" className="form-input" required value={formData.status} onChange={handleInputChange}>
                     <option value="Pending">Pending</option>
                     <option value="Paid">Paid</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Payment Mode</label>
                  <select name="payment_mode" className="form-input" required value={formData.payment_mode} onChange={handleInputChange}>
                     <option value="Cash">Cash</option>
                     <option value="Card">Card</option>
                     <option value="Online">Online Transfer</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Payment/Issue Date</label>
                  <input type="date" name="payment_date" className="form-input" required value={formData.payment_date} onChange={handleInputChange} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editingId ? 'Update Bill' : 'Generate Bill'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Billing;
