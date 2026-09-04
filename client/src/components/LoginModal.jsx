import React, { useState } from 'react';
import { X, Lock, User, Mail, ShieldAlert, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginModal({ isOpen, onClose }) {
  const { login, register } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isRegister) {
        if (!name || !username || !password) {
          setError('Please fill in all required fields.');
          setLoading(false);
          return;
        }
        const res = await register({ name, username, email, password });
        if (!res.success) {
          setError(res.message);
        } else {
          onClose();
        }
      } else {
        if (!username || !password) {
          setError('Please enter username and password.');
          setLoading(false);
          return;
        }
        const res = await login(username, password);
        if (!res.success) {
          setError(res.message);
        } else {
          onClose();
        }
      }
    } catch (err) {
      setError('Connection error. Is the backend server running?');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoFill = (u, p) => {
    setIsRegister(false);
    setUsername(u);
    setPassword(p);
    setError('');
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '440px' }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ background: '#dcfce7', padding: '8px', borderRadius: '10px' }}>
              <Lock size={20} color="#16a34a" />
            </div>
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                {isRegister ? 'Create Account' : 'Welcome Back'}
              </h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {isRegister ? 'Join FreshMart for quick online checkout' : 'Sign in to access your account'}
              </p>
            </div>
          </div>
          <button onClick={onClose} style={{ color: 'var(--text-muted)', padding: '4px' }}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: '#fee2e2',
                  color: '#991b1b',
                  padding: '10px 14px',
                  borderRadius: 'var(--radius)',
                  fontSize: '0.85rem',
                  marginBottom: '16px'
                }}
              >
                <ShieldAlert size={18} />
                <span>{error}</span>
              </div>
            )}

            {isRegister && (
              <>
                <div className="form-group">
                  <label>Full Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    className="form-input"
                    placeholder="john@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </>
            )}

            <div className="form-group">
              <label>Username *</label>
              <input
                type="text"
                className="form-input"
                placeholder="Enter username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Password *</label>
              <input
                type="password"
                className="form-input"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {/* Quick Demo Credentials Autofill */}
            {!isRegister && (
              <div style={{ marginTop: '16px', background: '#f8fafc', padding: '12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px' }}>
                  <Sparkles size={14} color="#f59e0b" />
                  <span>DEMO TEST ACCOUNTS (CLICK TO AUTOFILL)</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ fontSize: '0.75rem', padding: '6px 4px' }}
                    onClick={() => handleDemoFill('admin', 'admin123')}
                  >
                    👑 Admin
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ fontSize: '0.75rem', padding: '6px 4px' }}
                    onClick={() => handleDemoFill('cashier1', 'cash123')}
                  >
                    🧾 Cashier
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ fontSize: '0.75rem', padding: '6px 4px' }}
                    onClick={() => handleDemoFill('customer', 'cust123')}
                  >
                    🛒 Customer
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="modal-footer" style={{ flexDirection: 'column', gap: '10px' }}>
            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? 'Processing...' : isRegister ? 'Create Account' : 'Sign In'}
            </button>

            <div style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              {isRegister ? (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => { setIsRegister(false); setError(''); }}
                    style={{ color: 'var(--primary)', fontWeight: 700 }}
                  >
                    Sign In
                  </button>
                </>
              ) : (
                <>
                  Don't have an account?{' '}
                  <button
                    type="button"
                    onClick={() => { setIsRegister(true); setError(''); }}
                    style={{ color: 'var(--primary)', fontWeight: 700 }}
                  >
                    Register
                  </button>
                </>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
