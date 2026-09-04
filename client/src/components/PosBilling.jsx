import React, { useState, useEffect } from 'react';
import { QrCode, Search, Plus, Minus, Trash2, Receipt, AlertCircle, ShoppingCart } from 'lucide-react';
import { api } from '../api/api';
import { useAuth } from '../context/AuthContext';

export default function PosBilling({ onBillGenerated }) {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [posCart, setPosCart] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const res = await api.getProducts({ stock: 'ok' });
      if (res.success) {
        setProducts(res.products);
      }
    } catch (err) {
      console.error('Error fetching billing products:', err);
    }
  };

  const handleBarcodeSubmit = (e) => {
    if (e) e.preventDefault();
    const code = barcodeInput.trim();
    if (!code) return;

    const matched = products.find((p) => p.barcode === code || p.id.toLowerCase() === code.toLowerCase());
    if (matched) {
      addToPosCart(matched);
      setBarcodeInput('');
      setErrorMsg('');
    } else {
      setErrorMsg(`No product found with barcode / ID "${code}"`);
    }
  };

  const addToPosCart = (product) => {
    if (product.quantity <= 0) {
      setErrorMsg(`"${product.name}" is out of stock!`);
      return;
    }

    setPosCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        if (existing.quantity >= product.quantity) {
          setErrorMsg(`Cannot add more "${product.name}". Max stock reached.`);
          return prev;
        }
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          quantity: 1,
          maxQuantity: product.quantity,
          category: product.category
        }
      ];
    });
  };

  const updatePosQty = (id, newQty) => {
    if (newQty <= 0) {
      removeFromPosCart(id);
      return;
    }
    setPosCart((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const clamped = Math.min(newQty, item.maxQuantity);
          return { ...item, quantity: clamped };
        }
        return item;
      })
    );
  };

  const removeFromPosCart = (id) => {
    setPosCart((prev) => prev.filter((item) => item.id !== id));
  };

  const clearPosCart = () => {
    setPosCart([]);
    setErrorMsg('');
  };

  // Calculations
  const subtotal = parseFloat(posCart.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2));
  const tax = parseFloat((subtotal * 0.05).toFixed(2));
  const total = parseFloat((subtotal + tax).toFixed(2));

  const handleGenerateBill = async () => {
    if (posCart.length === 0) {
      setErrorMsg('Cart is empty. Please add items to generate bill.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const orderPayload = {
        items: posCart.map((i) => ({ productId: i.id, quantity: i.quantity })),
        customerName: customerName.trim() || 'Walk-in Customer',
        paymentMethod
      };

      const res = await api.createOrder(orderPayload);
      if (res.success && res.order) {
        setPosCart([]);
        setCustomerName('');
        // Reload products to reflect decremented stock
        loadProducts();
        onBillGenerated(res.order);
      } else {
        setErrorMsg(res.message || 'Failed to generate bill.');
      }
    } catch (err) {
      setErrorMsg('Network error while generating bill.');
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase()) ||
    p.barcode.includes(search)
  );

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '32px 24px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>POS Billing Counter</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Fast barcode scanning, instant billing, and automated stock deduction
        </p>
      </div>

      {errorMsg && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: '#fee2e2',
            color: '#991b1b',
            padding: '12px 16px',
            borderRadius: 'var(--radius)',
            marginBottom: '20px'
          }}
        >
          <AlertCircle size={18} />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Grid Layout: Left Product Picker, Right Cart */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '24px' }}>
        {/* Left Side: Barcode Scanner & Quick Pick */}
        <div>
          {/* Barcode Scanner Box */}
          <div className="card" style={{ marginBottom: '20px', background: '#f8fafc', border: '2px dashed #cbd5e1' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '0.9rem', marginBottom: '8px' }}>
              <QrCode size={20} color="#16a34a" />
              <span>Barcode Scanner / Quick ID Input</span>
            </label>
            <form onSubmit={handleBarcodeSubmit} style={{ display: 'flex', gap: '10px' }}>
              <input
                type="text"
                className="form-input"
                placeholder="Scan or enter barcode (e.g. 8901234560001) or ID (P001)..."
                value={barcodeInput}
                onChange={(e) => setBarcodeInput(e.target.value)}
                style={{ flex: 1 }}
              />
              <button type="submit" className="btn btn-primary">
                Add to Bill
              </button>
            </form>
          </div>

          {/* Quick Product Pick Grid */}
          <div className="card">
            <div style={{ marginBottom: '16px' }}>
              <div style={{ position: 'relative' }}>
                <Search size={18} color="var(--text-light)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="text"
                  className="form-input"
                  style={{ paddingLeft: '38px' }}
                  placeholder="Filter products..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
                gap: '12px',
                maxHeight: '460px',
                overflowY: 'auto',
                padding: '4px'
              }}
            >
              {filteredProducts.map((p) => (
                <div
                  key={p.id}
                  onClick={() => addToPosCart(p)}
                  style={{
                    padding: '12px',
                    borderRadius: 'var(--radius)',
                    border: '1px solid var(--border)',
                    background: 'white',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between'
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#16a34a')}
                  onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--border)')}
                >
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '4px' }}>{p.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{p.category}</div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                    <span style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '0.95rem' }}>₹{p.price}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Stock: {p.quantity}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Bill & Cart Details */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '14px', marginBottom: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShoppingCart size={20} color="#16a34a" />
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Current Bill ({posCart.length})</h3>
            </div>
            {posCart.length > 0 && (
              <button
                onClick={clearPosCart}
                style={{ fontSize: '0.8rem', color: '#ef4444', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                <Trash2 size={14} /> Clear
              </button>
            )}
          </div>

          {/* Cart Item Rows */}
          <div style={{ flex: 1, overflowY: 'auto', minHeight: '260px', maxHeight: '340px', marginBottom: '16px' }}>
            {posCart.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 10px', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '10px' }}>🧾</div>
                <div style={{ fontWeight: 600 }}>Scan barcode or click items to add to bill</div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {posCart.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 12px',
                      background: '#f8fafc',
                      borderRadius: 'var(--radius)',
                      border: '1px solid var(--border)'
                    }}
                  >
                    <div style={{ flex: 1, minWidth: 0, marginRight: '10px' }}>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {item.name}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>₹{item.price} each</div>
                    </div>

                    {/* Stepper */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginRight: '10px' }}>
                      <button
                        onClick={() => updatePosQty(item.id, item.quantity - 1)}
                        style={{ padding: '2px', background: 'white', border: '1px solid var(--border)', borderRadius: '4px' }}
                      >
                        <Minus size={12} />
                      </button>
                      <span style={{ fontSize: '0.85rem', fontWeight: 700, minWidth: '16px', textAlign: 'center' }}>
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updatePosQty(item.id, item.quantity + 1)}
                        style={{ padding: '2px', background: 'white', border: '1px solid var(--border)', borderRadius: '4px' }}
                      >
                        <Plus size={12} />
                      </button>
                    </div>

                    <div style={{ fontWeight: 800, fontSize: '0.9rem', minWidth: '54px', textAlign: 'right' }}>
                      ₹{(item.price * item.quantity).toFixed(2)}
                    </div>

                    <button
                      onClick={() => removeFromPosCart(item.id)}
                      style={{ color: '#ef4444', padding: '4px', marginLeft: '6px' }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Customer & Payment Inputs */}
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '10px' }}>
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>Customer Name</label>
                <input
                  type="text"
                  className="form-input"
                  style={{ padding: '8px 10px', fontSize: '0.85rem' }}
                  placeholder="Walk-in Customer"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>Payment Method</label>
                <select
                  className="form-input"
                  style={{ padding: '8px 10px', fontSize: '0.85rem' }}
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  <option>Cash</option>
                  <option>UPI / QR</option>
                  <option>Card</option>
                </select>
              </div>
            </div>

            {/* Price Calculations */}
            <div style={{ background: '#f8fafc', padding: '12px 14px', borderRadius: 'var(--radius)', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', color: 'var(--text-muted)' }}>
                <span>Subtotal:</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', color: 'var(--text-muted)' }}>
                <span>GST (5%):</span>
                <span>₹{tax.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1.15rem', color: 'var(--text-main)', borderTop: '1px solid var(--border)', paddingTop: '6px', marginTop: '6px' }}>
                <span>Total Due:</span>
                <span style={{ color: 'var(--primary)' }}>₹{total.toFixed(2)}</span>
              </div>
            </div>

            <button
              className="btn btn-primary btn-full"
              style={{ padding: '12px', fontSize: '1rem' }}
              disabled={posCart.length === 0 || loading}
              onClick={handleGenerateBill}
            >
              <Receipt size={18} />
              <span>{loading ? 'Processing...' : 'Generate Bill & Receipt'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
