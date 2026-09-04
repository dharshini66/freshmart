import React, { useState, useEffect } from 'react';
import { Package, IndianRupee, AlertTriangle, Receipt, ArrowUpRight, Eye, Plus, ShoppingCart } from 'lucide-react';
import { api } from '../api/api';

export default function Dashboard({ onNavigate, onViewReceipt }) {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [lowStockItems, setLowStockItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const res = await api.getDashboard();
      if (res.success) {
        setStats(res.stats);
        setRecentOrders(res.recentOrders || []);
        setLowStockItems(res.lowStockItems || []);
      }
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '40px 24px', textAlign: 'center', color: 'var(--text-muted)' }}>
        Loading dashboard metrics...
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '32px 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>Store Overview</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Real-time grocery store analytics and POS operations</p>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn btn-secondary" onClick={() => onNavigate('inventory')}>
            <Package size={16} />
            <span>Manage Stock</span>
          </button>
          <button className="btn btn-primary" onClick={() => onNavigate('billing')}>
            <ShoppingCart size={16} />
            <span>Open POS Counter</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '20px',
          marginBottom: '32px'
        }}
      >
        {/* Total Products */}
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ background: '#dbeafe', color: '#1d4ed8', padding: '14px', borderRadius: '14px' }}>
            <Package size={26} />
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Products</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>{stats?.totalProducts || 0}</div>
          </div>
        </div>

        {/* Today's Sales */}
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ background: '#dcfce7', color: '#15803d', padding: '14px', borderRadius: '14px' }}>
            <IndianRupee size={26} />
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Today's Revenue</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)' }}>
              ₹{parseFloat(stats?.todaySales || 0).toFixed(2)}
            </div>
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ background: '#fef3c7', color: '#b45309', padding: '14px', borderRadius: '14px' }}>
            <AlertTriangle size={26} />
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Low Stock Alerts</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: stats?.lowStockCount > 0 ? '#ea580c' : 'var(--text-main)' }}>
              {stats?.lowStockCount || 0}
            </div>
          </div>
        </div>

        {/* Total Bills Today */}
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ background: '#ede9fe', color: '#6d28d9', padding: '14px', borderRadius: '14px' }}>
            <Receipt size={26} />
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Bills Today</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>{stats?.todayBills || 0}</div>
          </div>
        </div>
      </div>

      {/* Main Bottom Section: Recent Orders & Low Stock List */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        {/* Recent Transactions */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Recent Transactions</h3>
            <button
              onClick={() => onNavigate('reports')}
              style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              <span>View Full History</span>
              <ArrowUpRight size={16} />
            </button>
          </div>

          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Bill #</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Cashier</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                      No transactions recorded yet.
                    </td>
                  </tr>
                ) : (
                  recentOrders.map((ord) => (
                    <tr key={ord.id}>
                      <td style={{ fontWeight: 700 }}>{ord.bill_number}</td>
                      <td>{ord.customer_name}</td>
                      <td>{ord.item_count} items</td>
                      <td style={{ fontWeight: 800, color: 'var(--primary)' }}>₹{parseFloat(ord.total).toFixed(2)}</td>
                      <td>{ord.cashier_name || 'Counter'}</td>
                      <td>
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={() => onViewReceipt(ord)}
                          title="View Receipt"
                        >
                          <Eye size={14} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Alerts Widget */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertTriangle size={18} color="#ea580c" />
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Stock Warnings</h3>
            </div>
            <button
              onClick={() => onNavigate('inventory')}
              style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 700 }}
            >
              Manage
            </button>
          </div>

          {lowStockItems.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '30px 10px', color: '#16a34a', fontSize: '0.9rem', fontWeight: 600 }}>
              ✓ All products are well stocked!
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {lowStockItems.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius)',
                    background: '#fffbeb',
                    border: '1px solid #fde68a'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{item.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.category}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span className="badge badge-red">
                      {item.quantity} left
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
