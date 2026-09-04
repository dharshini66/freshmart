import React from 'react';
import { X, Printer, CheckCircle2 } from 'lucide-react';

export default function ReceiptModal({ order, onClose }) {
  if (!order) return null;

  const handlePrint = () => {
    window.print();
  };

  const items = order.items || [];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '420px', fontFamily: "'Courier New', Courier, monospace" }}
      >
        <div className="modal-header" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={22} color="#16a34a" />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Receipt Details</h3>
          </div>
          <button onClick={onClose} style={{ color: 'var(--text-muted)' }}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-body" id="printableReceipt" style={{ padding: '24px 28px', background: '#fff' }}>
          {/* Receipt Header */}
          <div style={{ textAlign: 'center', borderBottom: '1px dashed #cbd5e1', paddingBottom: '14px', marginBottom: '14px' }}>
            <div style={{ fontSize: '1.4rem', fontWeight: 'bold' }}>🛒 FRESHMART</div>
            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Smart Grocery Store & Supermarket</div>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>GSTIN: 33AAAAA0000A1Z5 | Phone: +91 98765 43210</div>
          </div>

          {/* Metadata */}
          <div style={{ fontSize: '0.8rem', lineHeight: '1.6', marginBottom: '14px', borderBottom: '1px dashed #cbd5e1', paddingBottom: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Bill No: <strong>{order.bill_number}</strong></span>
              <span>{new Date(order.created_at || Date.now()).toLocaleDateString()}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Customer: {order.customer_name}</span>
              <span>{new Date(order.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Cashier: {order.cashier_name || 'POS Counter'}</span>
              <span>Pay: {order.payment_method || 'Cash'}</span>
            </div>
          </div>

          {/* Item List */}
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem', marginBottom: '16px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #0f172a', textAlign: 'left' }}>
                <th style={{ paddingBottom: '4px' }}>ITEM</th>
                <th style={{ textAlign: 'center', paddingBottom: '4px' }}>QTY</th>
                <th style={{ textAlign: 'right', paddingBottom: '4px' }}>PRICE</th>
                <th style={{ textAlign: 'right', paddingBottom: '4px' }}>TOTAL</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => (
                <tr key={idx} style={{ borderBottom: '1px dotted #e2e8f0' }}>
                  <td style={{ padding: '6px 0' }}>{item.product_name || item.name}</td>
                  <td style={{ textAlign: 'center' }}>{item.quantity || item.qty}</td>
                  <td style={{ textAlign: 'right' }}>₹{(item.unit_price || item.price).toFixed(2)}</td>
                  <td style={{ textAlign: 'right' }}>₹{(item.total || (item.price * (item.quantity || item.qty))).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Total Breakdown */}
          <div style={{ borderTop: '1px dashed #cbd5e1', paddingTop: '10px', fontSize: '0.85rem', lineHeight: '1.8' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Subtotal:</span>
              <span>₹{parseFloat(order.subtotal).toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>GST (5%):</span>
              <span>₹{parseFloat(order.tax).toFixed(2)}</span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '1.1rem',
                fontWeight: 'bold',
                borderTop: '2px solid #0f172a',
                marginTop: '8px',
                paddingTop: '6px'
              }}
            >
              <span>GRAND TOTAL:</span>
              <span>₹{parseFloat(order.total).toFixed(2)}</span>
            </div>
          </div>

          <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.75rem', color: '#64748b' }}>
            *** Thank You for Shopping with Us! ***<br />
            Visit Again!
          </div>
        </div>

        <div className="modal-footer" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
          <button className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
          <button className="btn btn-primary" onClick={handlePrint}>
            <Printer size={18} />
            <span>Print Receipt</span>
          </button>
        </div>
      </div>
    </div>
  );
}
