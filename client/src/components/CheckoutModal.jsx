import React, { useState } from 'react';
import { X, CheckCircle, CreditCard, Banknote, QrCode } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { api } from '../api/api';

export default function CheckoutModal({ isOpen, onClose, onOrderSuccess }) {
  const { user } = useAuth();
  const { cart, total, subtotal, tax, clearCart } = useCart();

  const [customerName, setCustomerName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!customerName) {
      setError('Please provide your name.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const orderPayload = {
        items: cart.map((item) => ({
          productId: item.id,
          quantity: item.quantity
        })),
        customerName,
        paymentMethod: paymentMethod === 'UPI' ? 'UPI / Online' : paymentMethod === 'Card' ? 'Card Payment' : 'Cash on Delivery',
        customerId: user?.id || null
      };

      const res = await api.createOrder(orderPayload);
      if (res.success && res.order) {
        clearCart();
        onClose();
        onOrderSuccess(res.order);
      } else {
        setError(res.message || 'Failed to place order.');
      }
    } catch (err) {
      setError('Network error while placing order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle size={22} color="#16a34a" />
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Complete Your Order</h3>
          </div>
          <button onClick={onClose} style={{ color: 'var(--text-muted)' }}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handlePlaceOrder}>
          <div className="modal-body">
            {error && (
              <div style={{ background: '#fee2e2', color: '#991b1b', padding: '10px 14px', borderRadius: 'var(--radius)', fontSize: '0.85rem', marginBottom: '16px' }}>
                {error}
              </div>
            )}

            <div className="form-group">
              <label>Customer Name *</label>
              <input
                type="text"
                className="form-input"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Enter your full name"
                required
              />
            </div>

            <div className="form-group">
              <label>Phone Number</label>
              <input
                type="tel"
                className="form-input"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 9876543210"
              />
            </div>

            <div className="form-group">
              <label>Delivery Address</label>
              <textarea
                className="form-input"
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Apartment, Street, City, PIN"
              />
            </div>

            <div className="form-group">
              <label>Payment Method</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('UPI')}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '12px 8px',
                    borderRadius: 'var(--radius)',
                    border: paymentMethod === 'UPI' ? '2px solid #16a34a' : '1px solid var(--border)',
                    background: paymentMethod === 'UPI' ? '#f0fdf4' : 'white',
                    color: paymentMethod === 'UPI' ? '#16a34a' : 'var(--text-main)',
                    fontWeight: 600,
                    fontSize: '0.8rem'
                  }}
                >
                  <QrCode size={20} />
                  <span>UPI / QR</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('Card')}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '12px 8px',
                    borderRadius: 'var(--radius)',
                    border: paymentMethod === 'Card' ? '2px solid #16a34a' : '1px solid var(--border)',
                    background: paymentMethod === 'Card' ? '#f0fdf4' : 'white',
                    color: paymentMethod === 'Card' ? '#16a34a' : 'var(--text-main)',
                    fontWeight: 600,
                    fontSize: '0.8rem'
                  }}
                >
                  <CreditCard size={20} />
                  <span>Cards</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('COD')}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '12px 8px',
                    borderRadius: 'var(--radius)',
                    border: paymentMethod === 'COD' ? '2px solid #16a34a' : '1px solid var(--border)',
                    background: paymentMethod === 'COD' ? '#f0fdf4' : 'white',
                    color: paymentMethod === 'COD' ? '#16a34a' : 'var(--text-main)',
                    fontWeight: 600,
                    fontSize: '0.8rem'
                  }}
                >
                  <Banknote size={20} />
                  <span>Cash (COD)</span>
                </button>
              </div>
            </div>

            {/* Order summary small box */}
            <div style={{ background: '#f8fafc', padding: '12px 16px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Items ({cart.length}):</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ color: 'var(--text-muted)' }}>GST (5%):</span>
                <span>₹{tax.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1rem', borderTop: '1px solid var(--border)', paddingTop: '6px', marginTop: '6px' }}>
                <span>Total Amount:</span>
                <span style={{ color: 'var(--primary)' }}>₹{total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Confirming...' : `Pay ₹${total.toFixed(2)} & Order`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
