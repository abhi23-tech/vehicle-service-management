import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Wrench, Edit2, Trash2 } from 'lucide-react';

const Mechanics = () => {
  const [mechanics, setMechanics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    specialization: '',
    phone_no: ''
  });

  useEffect(() => {
    fetchMechanics();
  }, []);

  const fetchMechanics = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from('mechanics').select('*').order('mech_id', { ascending: true });
      if (error) throw error;
      setMechanics(data || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch mechanics.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const openModal = (mech = null) => {
    if (mech) {
      setEditingId(mech.mech_id);
      setFormData({
        name: mech.name || '',
        specialization: mech.specialization || '',
        phone_no: mech.phone_no || ''
      });
    } else {
      setEditingId(null);
      setFormData({ name: '', specialization: '', phone_no: '' });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({ name: '', specialization: '', phone_no: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!formData.name) throw new Error('Mechanic name is required.');

      if (editingId) {
        const { error } = await supabase.from('mechanics').update(formData).eq('mech_id', editingId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('mechanics').insert([formData]);
        if (error) throw error;
      }

      closeModal();
      fetchMechanics();
    } catch (err) {
      setError(err.message || 'Failed to save mechanic.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this mechanic?")) return;
    try {
      const { error } = await supabase.from('mechanics').delete().eq('mech_id', id);
      if (error) throw error;
      fetchMechanics();
    } catch (err) {
      setError(err.message || 'Failed to delete mechanic.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Mechanics</h1>
        <button className="btn btn-primary" onClick={() => openModal()}>
          <Wrench size={16} /> Add Mechanic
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
                  <th>Name</th>
                  <th>Specialization</th>
                  <th>Phone No</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {mechanics.length === 0 ? (
                  <tr><td colSpan="5" style={{ textAlign: 'center', padding: 'var(--space-xl)' }}>No mechanics found.</td></tr>
                ) : (
                  mechanics.map(m => (
                     <tr key={m.mech_id}>
                       <td>{m.mech_id}</td>
                       <td style={{ fontWeight: 600 }}>{m.name}</td>
                       <td>{m.specialization}</td>
                       <td>{m.phone_no}</td>
                       <td style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                         <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem' }} onClick={() => openModal(m)} title="Edit">
                           <Edit2 size={16} color="var(--primary-color)" />
                         </button>
                         <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem' }} onClick={() => handleDelete(m.mech_id)} title="Delete">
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
              <h2>{editingId ? 'Edit Mechanic' : 'Add New Mechanic'}</h2>
              <button className="modal-close" type="button" onClick={closeModal}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input type="text" name="name" className="form-input" required value={formData.name} onChange={handleInputChange} />
                </div>
                <div className="form-group">
                  <label className="form-label">Specialization</label>
                  <input type="text" name="specialization" className="form-input" value={formData.specialization} onChange={handleInputChange} />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input type="text" name="phone_no" className="form-input" value={formData.phone_no} onChange={handleInputChange} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editingId ? 'Update Mechanic' : 'Save Mechanic'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Mechanics;
