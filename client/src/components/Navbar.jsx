import React from 'react';
import { ShoppingCart, User, LogOut, Store, LayoutDashboard, Boxes, Receipt, BarChart3, Truck, PackageCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar({ currentTab, setCurrentTab, onOpenLogin, onOpenCart, onOpenOrders }) {
  const { user, logout, isAuthenticated, isAdmin, isStaff } = useAuth();
  const { cartCount } = useCart();

  return (
    <header className="navbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
        <a href="#" onClick={(e) => { e.preventDefault(); setCurrentTab('storefront'); }} className="nav-brand">
          <div className="brand-badge">🛒</div>
          <span>FreshMart</span>
        </a>

        {/* Navigation Tabs */}
        <nav className="nav-links">
          <button
            className={`nav-link ${currentTab === 'storefront' ? 'active' : ''}`}
            onClick={() => setCurrentTab('storefront')}
          >
            <Store size={18} />
            <span>Storefront</span>
          </button>

          {isStaff && (
            <>
              <button
                className={`nav-link ${currentTab === 'billing' ? 'active' : ''}`}
                onClick={() => setCurrentTab('billing')}
              >
                <Receipt size={18} />
                <span>POS Billing</span>
              </button>

              <button
                className={`nav-link ${currentTab === 'inventory' ? 'active' : ''}`}
                onClick={() => setCurrentTab('inventory')}
              >
                <Boxes size={18} />
                <span>Inventory</span>
              </button>

              <button
                className={`nav-link ${currentTab === 'dashboard' ? 'active' : ''}`}
                onClick={() => setCurrentTab('dashboard')}
              >
                <LayoutDashboard size={18} />
                <span>Dashboard</span>
              </button>
            </>
          )}

          {isAdmin && (
            <>
              <button
                className={`nav-link ${currentTab === 'reports' ? 'active' : ''}`}
                onClick={() => setCurrentTab('reports')}
              >
                <BarChart3 size={18} />
                <span>Reports</span>
              </button>

              <button
                className={`nav-link ${currentTab === 'suppliers' ? 'active' : ''}`}
                onClick={() => setCurrentTab('suppliers')}
              >
                <Truck size={18} />
                <span>Suppliers</span>
              </button>
            </>
          )}
        </nav>
      </div>

      {/* Right Actions */}
      <div className="nav-actions">
        {/* Cart Button */}
        <button
          className="btn btn-outline"
          onClick={onOpenCart}
          style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px' }}
        >
          <ShoppingCart size={20} color="#16a34a" />
          <span style={{ fontWeight: 600 }}>Cart</span>
          {cartCount > 0 && (
            <span
              style={{
                background: '#16a34a',
                color: 'white',
                borderRadius: '999px',
                padding: '2px 7px',
                fontSize: '0.75rem',
                fontWeight: 700
              }}
            >
              {cartCount}
            </span>
          )}
        </button>

        {/* User Account / Login */}
        {isAuthenticated ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {user.role === 'customer' && (
              <button
                className="btn btn-secondary btn-sm"
                onClick={onOpenOrders}
                title="View My Orders"
              >
                <PackageCheck size={16} />
                <span>My Orders</span>
              </button>
            )}

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 14px',
                background: '#f1f5f9',
                borderRadius: '999px',
                border: '1px solid var(--border)'
              }}
            >
              <div
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  background: user.role === 'admin' ? '#2563eb' : user.role === 'staff' ? '#f59e0b' : '#16a34a',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '0.8rem'
                }}
              >
                {user.name ? user.name[0].toUpperCase() : 'U'}
              </div>
              <div style={{ lineHeight: 1.1 }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>{user.name}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                  {user.role}
                </div>
              </div>
            </div>

            <button
              className="btn btn-secondary btn-sm"
              onClick={logout}
              title="Logout"
              style={{ padding: '8px', color: '#ef4444' }}
            >
              <LogOut size={18} />
            </button>
          </div>
        ) : (
          <button className="btn btn-primary" onClick={onOpenLogin}>
            <User size={18} />
            <span>Sign In</span>
          </button>
        )}
      </div>
    </header>
  );
}
