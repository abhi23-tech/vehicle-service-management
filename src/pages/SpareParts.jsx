import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Edit2, Trash2 } from 'lucide-react';

const SpareParts = () => {
  const [parts, setParts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    part_name: '',
    price: '',
    stock: ''
  });

  useEffect(() => {
    fetchParts();
  }, []);

  const fetchParts = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from('spare_parts').select('*').order('part_id', { ascending: true });
      if (error) throw error;
      setParts(data || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch spare parts.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const openModal = (part = null) => {
    if (part) {
      setEditingId(part.part_id);
      setFormData({
        part_name: part.part_name || '',
        price: part.price || '',
        stock: part.stock || ''
      });
    } else {
      setEditingId(null);
      setFormData({ part_name: '', price: '', stock: '' });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({ part_name: '', price: '', stock: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!formData.part_name) throw new Error('Part name is required.');

      const mappedData = {
        ...formData,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock, 10)
      };

      if (editingId) {
        const { error } = await supabase.from('spare_parts').update(mappedData).eq('part_id', editingId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('spare_parts').insert([mappedData]);
        if (error) throw error;
      }

      closeModal();
      fetchParts();
    } catch (err) {
      setError(err.message || 'Failed to save spare part.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this spare part?")) return;
    try {
      const { error } = await supabase.from('spare_parts').delete().eq('part_id', id);
      if (error) throw error;
      fetchParts();
    } catch (err) {
      setError(err.message || 'Failed to delete spare part.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Spare Parts Inventory</h1>
        <button className="btn btn-primary" onClick={() => openModal()}>
          <Plus size={16} /> Add Part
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
                  <th>Part ID</th>
                  <th>Part Name</th>
                  <th>Price</th>
                  <th>Stock Available</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {parts.length === 0 ? (
                  <tr><td colSpan="5" style={{ textAlign: 'center', padding: 'var(--space-xl)' }}>No spare parts found.</td></tr>
                ) : (
                  parts.map(p => (
                     <tr key={p.part_id}>
                       <td>{p.part_id}</td>
                       <td style={{ fontWeight: 600 }}>{p.part_name}</td>
                       <td>₹{p.price}</td>
                       <td>{p.stock}</td>
                       <td style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                         <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem' }} onClick={() => openModal(p)} title="Edit">
                           <Edit2 size={16} color="var(--primary-color)" />
                         </button>
                         <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem' }} onClick={() => handleDelete(p.part_id)} title="Delete">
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
              <h2>{editingId ? 'Edit Spare Part' : 'Add Spare Part'}</h2>
              <button className="modal-close" type="button" onClick={closeModal}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Part Name</label>
                  <input type="text" name="part_name" className="form-input" required value={formData.part_name} onChange={handleInputChange} />
                </div>
                <div className="form-group">
                  <label className="form-label">Price (₹)</label>
                  <input type="number" step="0.01" name="price" className="form-input" required value={formData.price} onChange={handleInputChange} />
                </div>
                <div className="form-group">
                  <label className="form-label">Initial Stock</label>
                  <input type="number" name="stock" className="form-input" required value={formData.stock} onChange={handleInputChange} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editingId ? 'Update Part' : 'Save Part'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default SpareParts;
