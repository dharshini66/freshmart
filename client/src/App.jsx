import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Storefront from './components/Storefront';
import Dashboard from './components/Dashboard';
import Inventory from './components/Inventory';
import PosBilling from './components/PosBilling';
import Reports from './components/Reports';
import Suppliers from './components/Suppliers';
import LoginModal from './components/LoginModal';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import ReceiptModal from './components/ReceiptModal';
import MyOrdersModal from './components/MyOrdersModal';
import { useAuth } from './context/AuthContext';

export default function App() {
  const { user, isAdmin, isStaff } = useAuth();
  const [currentTab, setCurrentTab] = useState('storefront');

  // Modals state
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);
  const [activeReceiptOrder, setActiveReceiptOrder] = useState(null);

  const handleCheckoutTrigger = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const handleOrderSuccess = (order) => {
    setIsCheckoutOpen(false);
    setActiveReceiptOrder(order);
  };

  const handleBillGenerated = (order) => {
    setActiveReceiptOrder(order);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Top Navbar */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        onOpenLogin={() => setIsLoginOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenOrders={() => setIsOrdersOpen(true)}
      />

      {/* Main View Router */}
      <main style={{ flex: 1 }}>
        {currentTab === 'storefront' && <Storefront />}

        {currentTab === 'billing' && isStaff && (
          <PosBilling onBillGenerated={handleBillGenerated} />
        )}

        {currentTab === 'inventory' && isStaff && <Inventory />}

        {currentTab === 'dashboard' && isStaff && (
          <Dashboard
            onNavigate={(tab) => setCurrentTab(tab)}
            onViewReceipt={(ord) => setActiveReceiptOrder(ord)}
          />
        )}

        {currentTab === 'reports' && isAdmin && (
          <Reports onViewReceipt={(ord) => setActiveReceiptOrder(ord)} />
        )}

        {currentTab === 'suppliers' && isAdmin && <Suppliers />}
      </main>

      {/* Footer */}
      <footer
        style={{
          borderTop: '1px solid var(--border)',
          background: 'white',
          padding: '24px',
          textAlign: 'center',
          fontSize: '0.85rem',
          color: 'var(--text-muted)'
        }}
      >
        <div style={{ fontWeight: 600, color: 'var(--text-main)', marginBottom: '4px' }}>
          FreshMart — Smart Grocery Store & POS Management System
        </div>
        <div>Full-Stack Application with Node.js, Express, SQLite REST Backend & React Frontend</div>
      </footer>

      {/* Modals & Overlays */}
      <LoginModal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onCheckout={handleCheckoutTrigger}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onOrderSuccess={handleOrderSuccess}
      />

      <MyOrdersModal
        isOpen={isOrdersOpen}
        onClose={() => setIsOrdersOpen(false)}
        onViewReceipt={(ord) => setActiveReceiptOrder(ord)}
      />

      <ReceiptModal
        order={activeReceiptOrder}
        onClose={() => setActiveReceiptOrder(null)}
      />
    </div>
  );
}
