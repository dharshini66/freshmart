import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, X, Phone, Mail, MapPin } from 'lucide-react';
import { api } from '../api/api';
import { useAuth } from '../context/AuthContext';

export default function Suppliers() {
  const { isAdmin } = useAuth();
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editSupplier, setEditSupplier] = useState(null);
  const [formName, setFormName] = useState('');
  const [formContact, setFormContact] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formCategories, setFormCategories] = useState('');
  const [modalError, setModalError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const fetchSuppliers = async () => {
    setLoading(true);
    try {
      const res = await api.getSuppliers();
      if (res.success) {
        setSuppliers(res.suppliers || []);
      }
    } catch (err) {
      console.error('Error fetching suppliers:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditSupplier(null);
    setFormName('');
    setFormContact('');
    setFormEmail('');
    setFormAddress('');
    setFormCategories('');
    setModalError('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (s) => {
    setEditSupplier(s);
    setFormName(s.name);
    setFormContact(s.contact);
    setFormEmail(s.email || '');
    setFormAddress(s.address || '');
    setFormCategories(s.categories || '');
    setModalError('');
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formName || !formContact) {
      setModalError('Supplier name and contact phone number are required.');
      return;
    }

    setSaving(true);
    setModalError('');

    try {
      const payload = {
        name: formName,
        contact: formContact,
        email: formEmail,
        address: formAddress,
        categories: formCategories
      };

      let res;
      if (editSupplier) {
        res = await api.updateSupplier(editSupplier.id, payload);
      } else {
        res = await api.createSupplier(payload);
      }

      if (res.success) {
        setIsModalOpen(false);
        fetchSuppliers();
      } else {
        setModalError(res.message || 'Failed to save supplier.');
      }
    } catch (err) {
      setModalError('Network error saving supplier.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete supplier "${name}"?`)) return;
    try {
      const res = await api.deleteSupplier(id);
      if (res.success) {
        fetchSuppliers();
      } else {
        alert(res.message || 'Failed to delete supplier.');
      }
    } catch (err) {
      alert('Error deleting supplier.');
    }
  };

  const filteredSuppliers = suppliers.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    (s.categories && s.categories.toLowerCase().includes(search.toLowerCase())) ||
    (s.address && s.address.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '32px 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>Supplier Management</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Maintain relationships with wholesale farmers, distributors, and manufacturers
          </p>
        </div>

        {isAdmin && (
          <button className="btn btn-primary" onClick={handleOpenAdd}>
            <Plus size={18} />
            <span>Add Supplier</span>
          </button>
        )}
      </div>

      {/* Search Filter */}
      <div className="card" style={{ padding: '14px 20px', marginBottom: '24px' }}>
        <div style={{ position: 'relative', maxWidth: '360px' }}>
          <Search size={18} color="var(--text-light)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: '38px' }}
            placeholder="Search suppliers by name, category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Suppliers Table */}
      <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Supplier Company</th>
                <th>Contact</th>
                <th>Email</th>
                <th>Location / Address</th>
                <th>Supplied Categories</th>
                <th>Supplied Items</th>
                {isAdmin && <th style={{ textAlign: 'right' }}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                    Loading suppliers directory...
                  </td>
                </tr>
              ) : filteredSuppliers.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                    No suppliers found.
                  </td>
                </tr>
              ) : (
                filteredSuppliers.map((s) => (
                  <tr key={s.id}>
                    <td style={{ color: 'var(--text-muted)', fontWeight: 600 }}>{s.id}</td>
                    <td style={{ fontWeight: 700, fontSize: '0.95rem' }}>{s.name}</td>
                    <td>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}>
                        <Phone size={14} color="var(--primary)" />
                        <span>{s.contact}</span>
                      </span>
                    </td>
                    <td>
                      {s.email ? (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                          <Mail size={14} />
                          <span>{s.email}</span>
                        </span>
                      ) : (
                        <span style={{ color: 'var(--text-light)' }}>—</span>
                      )}
                    </td>
                    <td>
                      {s.address ? (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}>
                          <MapPin size={14} color="#f59e0b" />
                          <span>{s.address}</span>
                        </span>
                      ) : (
                        <span style={{ color: 'var(--text-light)' }}>—</span>
                      )}
                    </td>
                    <td>
                      <span className="badge badge-amber">{s.categories || 'General'}</span>
                    </td>
                    <td style={{ fontWeight: 700 }}>{s.total_supplied_products || 0} products</td>
                    {isAdmin && (
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '8px' }}>
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleOpenEdit(s)}
                            title="Edit Supplier"
                          >
                            <Edit2 size={15} />
                          </button>
                          <button
                            className="btn btn-secondary btn-sm"
                            style={{ color: '#ef4444' }}
                            onClick={() => handleDelete(s.id, s.name)}
                            title="Delete Supplier"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Supplier Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                {editSupplier ? `Edit Supplier (${editSupplier.id})` : 'Add New Supplier'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} style={{ color: 'var(--text-muted)' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="modal-body">
                {modalError && (
                  <div style={{ background: '#fee2e2', color: '#991b1b', padding: '10px 14px', borderRadius: 'var(--radius)', fontSize: '0.85rem', marginBottom: '16px' }}>
                    {modalError}
                  </div>
                )}

                <div className="form-group">
                  <label>Supplier Company Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Amul Dairy Co."
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Contact Phone Number *</label>
                  <input
                    type="tel"
                    className="form-input"
                    value={formContact}
                    onChange={(e) => setFormContact(e.target.value)}
                    placeholder="+91 9876543210"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    className="form-input"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="contact@supplier.com"
                  />
                </div>

                <div className="form-group">
                  <label>City / Location Address</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formAddress}
                    onChange={(e) => setFormAddress(e.target.value)}
                    placeholder="Anand, Gujarat"
                  />
                </div>

                <div className="form-group">
                  <label>Product Categories Supplied</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formCategories}
                    onChange={(e) => setFormCategories(e.target.value)}
                    placeholder="e.g. Dairy, Fruits, Vegetables"
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Supplier'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
