import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Edit2, Trash2 } from 'lucide-react';

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Modal & Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: '', phone_no: '', email: '', address: '' });

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from('customers').select('*').order('customer_id', { ascending: true });
      if (error) throw error;
      setCustomers(data || []);
    } catch (err) {
      setError('Failed to fetch customers.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const openModal = (customer = null) => {
    if (customer) {
      setEditingId(customer.customer_id);
      setFormData({ 
        name: customer.name || '', 
        phone_no: customer.phone_no || '', 
        email: customer.email || '', 
        address: customer.address || '' 
      });
    } else {
      setEditingId(null);
      setFormData({ name: '', phone_no: '', email: '', address: '' });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({ name: '', phone_no: '', email: '', address: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        // Update existing record
        const { error } = await supabase.from('customers').update(formData).eq('customer_id', editingId);
        if (error) throw error;
      } else {
        // Create new record
        const { error } = await supabase.from('customers').insert([formData]);
        if (error) throw error;
      }
      closeModal();
      fetchCustomers();
    } catch (err) {
      setError(err.message || 'Failed to save customer.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this customer? This will also delete any associated vehicles and records.")) return;
    
    try {
      const { error } = await supabase.from('customers').delete().eq('customer_id', id);
      if (error) throw error;
      fetchCustomers();
    } catch (err) {
      setError(err.message || 'Failed to delete customer.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Customers</h1>
        <button className="btn btn-primary" onClick={() => openModal()}>
          <Plus size={16} /> Add Customer
        </button>
      </div>

      {error && (
        <div className="alert alert-error">
          <span style={{ fontWeight: 'bold' }}>!</span> {error}
        </div>
      )}

      <div className="card">
        {loading ? (
          <div className="loader-container"><div className="spinner"></div></div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Phone No</th>
                  <th>Email</th>
                  <th>Address</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.length === 0 ? (
                  <tr><td colSpan="6" style={{ textAlign: 'center', padding: 'var(--space-xl)' }}>No customers found.</td></tr>
                ) : (
                  customers.map(c => (
                    <tr key={c.customer_id}>
                      <td>{c.customer_id}</td>
                      <td style={{ fontWeight: 600 }}>{c.name}</td>
                      <td>{c.phone_no}</td>
                      <td>{c.email}</td>
                      <td>{c.address}</td>
                      <td style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                        <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem' }} onClick={() => openModal(c)} title="Edit">
                          <Edit2 size={16} color="var(--primary-color)" />
                        </button>
                        <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem' }} onClick={() => handleDelete(c.customer_id)} title="Delete">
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
              <h2>{editingId ? 'Edit Customer' : 'Add New Customer'}</h2>
              <button type="button" className="modal-close" onClick={closeModal}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input type="text" name="name" className="form-input" required value={formData.name} onChange={handleInputChange} />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input type="text" name="phone_no" className="form-input" value={formData.phone_no} onChange={handleInputChange} />
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input type="email" name="email" className="form-input" value={formData.email} onChange={handleInputChange} />
                </div>
                <div className="form-group">
                  <label className="form-label">Address</label>
                  <textarea name="address" className="form-input" rows="3" value={formData.address} onChange={handleInputChange}></textarea>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editingId ? 'Update Customer' : 'Save Customer'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Customers;
