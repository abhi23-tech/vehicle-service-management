import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Edit2, Trash2 } from 'lucide-react';

const Vehicles = () => {
  const [vehicles, setVehicles] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    reg_no: '',
    model: '',
    brand: '',
    year: '',
    customer_id: ''
  });

  useEffect(() => {
    fetchVehicles();
    fetchCustomers();
  }, []);

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from('vehicles').select('*, customers(name)').order('vehicle_id', { ascending: true });
      if (error) throw error;
      setVehicles(data || []);
    } catch (err) {
      setError('Failed to fetch vehicles.');
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomers = async () => {
    try {
      const { data, error } = await supabase.from('customers').select('customer_id, name');
      if (error) throw error;
      setCustomers(data || []);
    } catch (err) {
      console.error('Failed to fetch customers lists for dropdown.');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const openModal = (vehicle = null) => {
    if (vehicle) {
      setEditingId(vehicle.vehicle_id);
      setFormData({
        reg_no: vehicle.reg_no || '',
        model: vehicle.model || '',
        brand: vehicle.brand || '',
        year: vehicle.year || '',
        customer_id: vehicle.customer_id || ''
      });
    } else {
      setEditingId(null);
      setFormData({ reg_no: '', model: '', brand: '', year: '', customer_id: '' });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({ reg_no: '', model: '', brand: '', year: '', customer_id: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!formData.customer_id) throw new Error('Please select an owner.');

      const mappedData = {
        ...formData,
        year: formData.year ? parseInt(formData.year, 10) : null,
        customer_id: parseInt(formData.customer_id, 10)
      };

      if (editingId) {
        const { error } = await supabase.from('vehicles').update(mappedData).eq('vehicle_id', editingId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('vehicles').insert([mappedData]);
        if (error) throw error;
      }

      closeModal();
      fetchVehicles();
    } catch (err) {
      setError(err.message || 'Failed to save vehicle.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this vehicle? Service records linked will also be deleted.")) return;
    try {
      const { error } = await supabase.from('vehicles').delete().eq('vehicle_id', id);
      if (error) throw error;
      fetchVehicles();
    } catch (err) {
      setError(err.message || 'Failed to delete vehicle.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Vehicles</h1>
        <button className="btn btn-primary" onClick={() => openModal()}>
          <Plus size={16} /> Register Vehicle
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
                  <th>ID</th>
                  <th>Reg No</th>
                  <th>Brand & Model</th>
                  <th>Year</th>
                  <th>Owner</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {vehicles.length === 0 ? (
                  <tr><td colSpan="6" style={{ textAlign: 'center', padding: 'var(--space-xl)' }}>No vehicles found.</td></tr>
                ) : (
                  vehicles.map(v => (
                    <tr key={v.vehicle_id}>
                      <td>{v.vehicle_id}</td>
                      <td style={{ fontWeight: 600 }}>{v.reg_no}</td>
                      <td>{v.brand} {v.model}</td>
                      <td>{v.year}</td>
                      <td>{v.customers?.name || 'Unknown'}</td>
                      <td style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                        <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem' }} onClick={() => openModal(v)} title="Edit">
                          <Edit2 size={16} color="var(--primary-color)" />
                        </button>
                        <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem' }} onClick={() => handleDelete(v.vehicle_id)} title="Delete">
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
              <h2>{editingId ? 'Edit Vehicle' : 'Register New Vehicle'}</h2>
              <button className="modal-close" type="button" onClick={closeModal}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Registration Number</label>
                  <input type="text" name="reg_no" className="form-input" required value={formData.reg_no} onChange={handleInputChange} />
                </div>
                <div className="form-group">
                  <label className="form-label">Brand</label>
                  <input type="text" name="brand" className="form-input" value={formData.brand} onChange={handleInputChange} />
                </div>
                <div className="form-group">
                  <label className="form-label">Model</label>
                  <input type="text" name="model" className="form-input" value={formData.model} onChange={handleInputChange} />
                </div>
                <div className="form-group">
                  <label className="form-label">Year</label>
                  <input type="number" name="year" className="form-input" value={formData.year} onChange={handleInputChange} />
                </div>
                <div className="form-group">
                  <label className="form-label">Owner (Customer)</label>
                  <select name="customer_id" className="form-input" required value={formData.customer_id} onChange={handleInputChange}>
                     <option value="">-- Select Customer --</option>
                     {customers.map(c => (
                       <option key={c.customer_id} value={c.customer_id}>{c.name}</option>
                     ))}
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editingId ? 'Update Vehicle' : 'Save Vehicle'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Vehicles;
