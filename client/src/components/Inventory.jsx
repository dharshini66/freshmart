import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, X, AlertTriangle } from 'lucide-react';
import { api } from '../api/api';
import { useAuth } from '../context/AuthContext';

export default function Inventory() {
  const { isAdmin } = useAuth();
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [stockFilter, setStockFilter] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('Dairy');
  const [formPrice, setFormPrice] = useState('');
  const [formQuantity, setFormQuantity] = useState('');
  const [formMinStock, setFormMinStock] = useState('5');
  const [formBarcode, setFormBarcode] = useState('');
  const [formSupplierId, setFormSupplierId] = useState('');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [modalError, setModalError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, [search, category, stockFilter]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [prodRes, supRes] = await Promise.all([
        api.getProducts({ search, category, stock: stockFilter }),
        api.getSuppliers()
      ]);
      if (prodRes.success) setProducts(prodRes.products);
      if (supRes.success) setSuppliers(supRes.suppliers || []);
    } catch (err) {
      console.error('Error fetching inventory:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditProduct(null);
    setFormName('');
    setFormCategory('Dairy');
    setFormPrice('');
    setFormQuantity('20');
    setFormMinStock('5');
    setFormBarcode('');
    setFormSupplierId(suppliers.length > 0 ? suppliers[0].id : '');
    setFormImageUrl('');
    setModalError('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p) => {
    setEditProduct(p);
    setFormName(p.name);
    setFormCategory(p.category);
    setFormPrice(p.price);
    setFormQuantity(p.quantity);
    setFormMinStock(p.min_stock);
    setFormBarcode(p.barcode || '');
    setFormSupplierId(p.supplier_id || '');
    setFormImageUrl(p.image_url || '');
    setModalError('');
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formName || !formPrice) {
      setModalError('Product name and price are required.');
      return;
    }

    setSaving(true);
    setModalError('');

    try {
      const payload = {
        name: formName,
        category: formCategory,
        price: parseFloat(formPrice),
        quantity: parseInt(formQuantity || 0, 10),
        minStock: parseInt(formMinStock || 5, 10),
        barcode: formBarcode,
        supplierId: formSupplierId || null,
        imageUrl: formImageUrl || null
      };

      let res;
      if (editProduct) {
        res = await api.updateProduct(editProduct.id, payload);
      } else {
        res = await api.createProduct(payload);
      }

      if (res.success) {
        setIsModalOpen(false);
        fetchData();
      } else {
        setModalError(res.message || 'Failed to save product.');
      }
    } catch (err) {
      setModalError('Network error saving product.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;
    try {
      const res = await api.deleteProduct(id);
      if (res.success) {
        fetchData();
      } else {
        alert(res.message || 'Failed to delete product.');
      }
    } catch (err) {
      alert('Error deleting product.');
    }
  };

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '32px 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>Inventory Management</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Monitor stock thresholds, manage prices, and configure suppliers
          </p>
        </div>

        <button className="btn btn-primary" onClick={handleOpenAdd}>
          <Plus size={18} />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Filter & Search Controls */}
      <div className="card" style={{ padding: '16px 20px', marginBottom: '24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
          <div style={{ position: 'relative' }}>
            <Search size={18} color="var(--text-light)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              className="form-input"
              style={{ paddingLeft: '38px' }}
              placeholder="Search by name, barcode..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select className="form-input" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All Categories</option>
            <option>Dairy</option>
            <option>Fruits</option>
            <option>Vegetables</option>
            <option>Grains</option>
            <option>Bakery</option>
            <option>Snacks</option>
            <option>Beverages</option>
          </select>

          <select className="form-input" value={stockFilter} onChange={(e) => setStockFilter(e.target.value)}>
            <option value="">All Stock Levels</option>
            <option value="low">Low Stock Alerts Only</option>
            <option value="ok">In Stock Only</option>
            <option value="out">Out of Stock Only</option>
          </select>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>ID</th>
                <th>Barcode</th>
                <th>Category</th>
                <th>Price</th>
                <th>Current Stock</th>
                <th>Min Alert</th>
                <th>Supplier</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                    Loading product inventory...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                    No products found matching filters.
                  </td>
                </tr>
              ) : (
                products.map((p) => {
                  const isLow = p.quantity <= p.min_stock;
                  return (
                    <tr key={p.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <img
                            src={p.image_url || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=80'}
                            alt={p.name}
                            style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover' }}
                          />
                          <span style={{ fontWeight: 700 }}>{p.name}</span>
                        </div>
                      </td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{p.id}</td>
                      <td style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>{p.barcode}</td>
                      <td>
                        <span className="badge badge-blue">{p.category}</span>
                      </td>
                      <td style={{ fontWeight: 700 }}>₹{p.price.toFixed(2)}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontWeight: 800, fontSize: '0.95rem' }}>{p.quantity}</span>
                          {p.quantity === 0 ? (
                            <span className="badge badge-red">Out</span>
                          ) : isLow ? (
                            <span className="badge badge-amber">Low</span>
                          ) : (
                            <span className="badge badge-green">OK</span>
                          )}
                        </div>
                      </td>
                      <td style={{ color: 'var(--text-muted)' }}>{p.min_stock}</td>
                      <td>{p.supplier_name || 'Direct / Farm'}</td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '8px' }}>
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleOpenEdit(p)}
                            title="Edit"
                          >
                            <Edit2 size={15} />
                          </button>
                          {isAdmin && (
                            <button
                              className="btn btn-secondary btn-sm"
                              style={{ color: '#ef4444' }}
                              onClick={() => handleDelete(p.id, p.name)}
                              title="Delete"
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                {editProduct ? `Edit Product (${editProduct.id})` : 'Add New Product'}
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
                  <label>Product Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Aashirvaad Atta (5kg)"
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div className="form-group">
                    <label>Category *</label>
                    <select
                      className="form-input"
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value)}
                    >
                      <option>Dairy</option>
                      <option>Fruits</option>
                      <option>Vegetables</option>
                      <option>Grains</option>
                      <option>Bakery</option>
                      <option>Snacks</option>
                      <option>Beverages</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Price (₹) *</label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-input"
                      value={formPrice}
                      onChange={(e) => setFormPrice(e.target.value)}
                      placeholder="0.00"
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div className="form-group">
                    <label>Current Stock Quantity</label>
                    <input
                      type="number"
                      className="form-input"
                      value={formQuantity}
                      onChange={(e) => setFormQuantity(e.target.value)}
                      placeholder="0"
                      min="0"
                    />
                  </div>

                  <div className="form-group">
                    <label>Min Stock Alert Level</label>
                    <input
                      type="number"
                      className="form-input"
                      value={formMinStock}
                      onChange={(e) => setFormMinStock(e.target.value)}
                      placeholder="5"
                      min="0"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Barcode</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formBarcode}
                    onChange={(e) => setFormBarcode(e.target.value)}
                    placeholder="Auto-generated if left blank"
                  />
                </div>

                <div className="form-group">
                  <label>Supplier</label>
                  <select
                    className="form-input"
                    value={formSupplierId}
                    onChange={(e) => setFormSupplierId(e.target.value)}
                  >
                    <option value="">No Supplier / Farm Direct</option>
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.categories})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Image URL</label>
                  <input
                    type="url"
                    className="form-input"
                    value={formImageUrl}
                    onChange={(e) => setFormImageUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
