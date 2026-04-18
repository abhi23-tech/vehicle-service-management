import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Blocks, Edit2, Trash2 } from 'lucide-react';

const Services = () => {
  const [services, setServices] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [mechanics, setMechanics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    service_date: new Date().toISOString().split('T')[0],
    cost: '',
    vehicle_id: '',
    mech_id: ''
  });

  useEffect(() => {
    fetchServices();
    fetchDropdownData();
  }, []);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('service_records')
        .select(`
          service_id, 
          service_date, 
          cost, 
          vehicle_id,
          mech_id,
          vehicles (reg_no), 
          mechanics (name)
        `)
        .order('service_id', { ascending: true });
      if (error) throw error;
      setServices(data || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch services.');
    } finally {
      setLoading(false);
    }
  };

  const fetchDropdownData = async () => {
    try {
      const [vehRes, mechRes] = await Promise.all([
        supabase.from('vehicles').select('vehicle_id, reg_no'),
        supabase.from('mechanics').select('mech_id, name')
      ]);
      setVehicles(vehRes.data || []);
      setMechanics(mechRes.data || []);
    } catch (err) {
      console.error('Failed to load dropdowns', err);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const openModal = (service = null) => {
    if (service) {
      setEditingId(service.service_id);
      setFormData({
        service_date: service.service_date || '',
        cost: service.cost || '',
        vehicle_id: service.vehicle_id || '',
        mech_id: service.mech_id || ''
      });
    } else {
      setEditingId(null);
      setFormData({ service_date: new Date().toISOString().split('T')[0], cost: '', vehicle_id: '', mech_id: '' });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({ service_date: new Date().toISOString().split('T')[0], cost: '', vehicle_id: '', mech_id: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!formData.vehicle_id || !formData.mech_id) {
        throw new Error('Vehicle and Mechanic must be selected.');
      }

      const mappedData = {
        ...formData,
        cost: parseFloat(formData.cost),
        vehicle_id: parseInt(formData.vehicle_id, 10),
        mech_id: parseInt(formData.mech_id, 10)
      };

      if (editingId) {
        const { error } = await supabase.from('service_records').update(mappedData).eq('service_id', editingId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('service_records').insert([mappedData]);
        if (error) throw error;
      }

      closeModal();
      fetchServices();
    } catch (err) {
      setError(err.message || 'Failed to schedule service.');
    }
  };
  
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this service record? Any associated bills will also be deleted.")) return;
    try {
      const { error } = await supabase.from('service_records').delete().eq('service_id', id);
      if (error) throw error;
      fetchServices();
    } catch (err) {
      setError(err.message || 'Failed to delete service.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Service Records</h1>
        <button className="btn btn-primary" onClick={() => openModal()}>
          <Blocks size={16} /> New Service Record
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
                  <th>Service ID</th>
                  <th>Date</th>
                  <th>Vehicle Reg</th>
                  <th>Mechanic</th>
                  <th>Total Cost</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {services.length === 0 ? (
                  <tr><td colSpan="6" style={{ textAlign: 'center', padding: 'var(--space-xl)' }}>No service records found.</td></tr>
                ) : (
                  services.map(s => (
                     <tr key={s.service_id}>
                       <td>{s.service_id}</td>
                       <td>{s.service_date}</td>
                       <td style={{ fontWeight: 600 }}>{s.vehicles?.reg_no || 'Unknown'}</td>
                       <td>{s.mechanics?.name || 'Unknown'}</td>
                       <td>₹{s.cost}</td>
                       <td style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                         <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem' }} onClick={() => openModal(s)} title="Edit">
                           <Edit2 size={16} color="var(--primary-color)" />
                         </button>
                         <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem' }} onClick={() => handleDelete(s.service_id)} title="Delete">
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
              <h2>{editingId ? 'Edit Service Record' : 'Schedule New Service'}</h2>
              <button className="modal-close" type="button" onClick={closeModal}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Service Date</label>
                  <input type="date" name="service_date" className="form-input" required value={formData.service_date} onChange={handleInputChange} />
                </div>
                <div className="form-group">
                  <label className="form-label">Vehicle</label>
                  <select name="vehicle_id" className="form-input" required value={formData.vehicle_id} onChange={handleInputChange}>
                     <option value="">-- Select Vehicle --</option>
                     {vehicles.map(v => (
                       <option key={v.vehicle_id} value={v.vehicle_id}>{v.reg_no}</option>
                     ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Assigned Mechanic</label>
                  <select name="mech_id" className="form-input" required value={formData.mech_id} onChange={handleInputChange}>
                     <option value="">-- Select Mechanic --</option>
                     {mechanics.map(m => (
                       <option key={m.mech_id} value={m.mech_id}>{m.name}</option>
                     ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Estimated/Total Cost (₹)</label>
                  <input type="number" step="0.01" name="cost" className="form-input" required value={formData.cost} onChange={handleInputChange} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editingId ? 'Update Record' : 'Save Record'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Services;
