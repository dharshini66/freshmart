import React, { useState, useEffect } from 'react';
import { X, PackageCheck, Receipt, Clock } from 'lucide-react';
import { api } from '../api/api';

export default function MyOrdersModal({ isOpen, onClose, onViewReceipt }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      api.getMyOrders()
        .then((res) => {
          if (res.success) {
            setOrders(res.orders || []);
          }
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '640px' }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <PackageCheck size={22} color="#16a34a" />
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>My Order History</h3>
          </div>
          <button onClick={onClose} style={{ color: 'var(--text-muted)' }}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              Loading orders...
            </div>
          ) : orders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>📦</div>
              <h4 style={{ fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px' }}>
                No orders yet
              </h4>
              <p style={{ fontSize: '0.85rem' }}>
                When you purchase items from FreshMart, your receipts and order status will appear here.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {orders.map((ord) => (
                <div
                  key={ord.id}
                  style={{
                    padding: '16px',
                    borderRadius: 'var(--radius)',
                    border: '1px solid var(--border)',
                    background: '#f8fafc',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <span style={{ fontWeight: 800, fontSize: '0.95rem' }}>{ord.bill_number}</span>
                      <span className="badge badge-green">{ord.status}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Clock size={13} /> {new Date(ord.created_at).toLocaleDateString()}
                      </span>
                      <span>• {ord.items ? ord.items.length : 0} items</span>
                      <span>• {ord.payment_method}</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Total</div>
                      <div style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '1.05rem' }}>
                        ₹{parseFloat(ord.total).toFixed(2)}
                      </div>
                    </div>
                    <button
                      className="btn btn-outline btn-sm"
                      onClick={() => {
                        onClose();
                        onViewReceipt(ord);
                      }}
                      title="View Invoice"
                    >
                      <Receipt size={16} />
                      <span>Receipt</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
