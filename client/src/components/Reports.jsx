import React, { useState, useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import { IndianRupee, Receipt, Package, TrendingUp, Search, Eye } from 'lucide-react';
import { api } from '../api/api';

export default function Reports({ onViewReceipt }) {
  const [period, setPeriod] = useState('week');
  const [summary, setSummary] = useState(null);
  const [dailySales, setDailySales] = useState([]);
  const [categorySales, setCategorySales] = useState([]);
  const [orders, setOrders] = useState([]);
  const [searchTxn, setSearchTxn] = useState('');
  const [loading, setLoading] = useState(true);

  const salesChartRef = useRef(null);
  const categoryChartRef = useRef(null);
  const salesChartInstance = useRef(null);
  const categoryChartInstance = useRef(null);

  useEffect(() => {
    fetchReportData();
  }, [period]);

  const fetchReportData = async () => {
    setLoading(true);
    try {
      const [reportRes, ordersRes] = await Promise.all([
        api.getSalesReport(period),
        api.getOrders({ period })
      ]);

      if (reportRes.success) {
        setSummary(reportRes.summary);
        setDailySales(reportRes.dailySales || []);
        setCategorySales(reportRes.categorySales || []);
      }

      if (ordersRes.success) {
        setOrders(ordersRes.orders || []);
      }
    } catch (err) {
      console.error('Error fetching sales reports:', err);
    } finally {
      setLoading(false);
    }
  };

  // Render Charts when data changes
  useEffect(() => {
    if (salesChartRef.current && dailySales.length > 0) {
      if (salesChartInstance.current) salesChartInstance.current.destroy();

      salesChartInstance.current = new Chart(salesChartRef.current, {
        type: 'bar',
        data: {
          labels: dailySales.map((d) => d.day),
          datasets: [
            {
              label: 'Daily Revenue (₹)',
              data: dailySales.map((d) => d.revenue),
              backgroundColor: 'rgba(22, 163, 74, 0.85)',
              borderRadius: 6,
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: { callback: (val) => '₹' + val }
            }
          }
        }
      });
    }

    if (categoryChartRef.current && categorySales.length > 0) {
      if (categoryChartInstance.current) categoryChartInstance.current.destroy();

      categoryChartInstance.current = new Chart(categoryChartRef.current, {
        type: 'doughnut',
        data: {
          labels: categorySales.map((c) => c.category),
          datasets: [
            {
              data: categorySales.map((c) => c.revenue),
              backgroundColor: [
                '#16a34a',
                '#2563eb',
                '#f59e0b',
                '#8b5cf6',
                '#ec4899',
                '#06b6d4',
                '#eab308'
              ]
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'right' }
          }
        }
      });
    }

    return () => {
      if (salesChartInstance.current) salesChartInstance.current.destroy();
      if (categoryChartInstance.current) categoryChartInstance.current.destroy();
    };
  }, [dailySales, categorySales]);

  const filteredOrders = orders.filter((o) =>
    o.bill_number.toLowerCase().includes(searchTxn.toLowerCase()) ||
    o.customer_name.toLowerCase().includes(searchTxn.toLowerCase()) ||
    (o.cashier_name && o.cashier_name.toLowerCase().includes(searchTxn.toLowerCase()))
  );

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '32px 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>Reports & Sales Analytics</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Track store revenue, average bill values, and category trends
          </p>
        </div>

        {/* Period Filter */}
        <div style={{ display: 'flex', gap: '8px', background: 'white', padding: '4px', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
          {['today', 'week', 'month'].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              style={{
                padding: '6px 14px',
                borderRadius: '6px',
                fontSize: '0.85rem',
                fontWeight: 600,
                textTransform: 'capitalize',
                background: period === p ? 'var(--primary)' : 'transparent',
                color: period === p ? 'white' : 'var(--text-muted)',
                transition: 'all 0.15s ease'
              }}
            >
              {p === 'week' ? 'This Week' : p === 'month' ? 'This Month' : 'Today'}
            </button>
          ))}
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '20px',
          marginBottom: '32px'
        }}
      >
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
            <div style={{ background: '#dcfce7', color: '#15803d', padding: '10px', borderRadius: '10px' }}>
              <IndianRupee size={22} />
            </div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Revenue</span>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)' }}>
            ₹{summary?.totalRevenue ? summary.totalRevenue.toFixed(2) : '0.00'}
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
            <div style={{ background: '#dbeafe', color: '#1d4ed8', padding: '10px', borderRadius: '10px' }}>
              <Receipt size={22} />
            </div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Bills</span>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>{summary?.totalBills || 0}</div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
            <div style={{ background: '#fef3c7', color: '#b45309', padding: '10px', borderRadius: '10px' }}>
              <Package size={22} />
            </div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Items Sold</span>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>{summary?.itemsSold || 0}</div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
            <div style={{ background: '#ede9fe', color: '#6d28d9', padding: '10px', borderRadius: '10px' }}>
              <TrendingUp size={22} />
            </div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Avg Bill Value</span>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>
            ₹{summary?.avgBillValue ? summary.avgBillValue.toFixed(2) : '0.00'}
          </div>
        </div>
      </div>

      {/* Visual Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: '24px', marginBottom: '32px' }}>
        <div className="card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '16px' }}>Daily Sales (Last 7 Days)</h3>
          <div style={{ height: '260px' }}>
            <canvas ref={salesChartRef}></canvas>
          </div>
        </div>

        <div className="card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '16px' }}>Revenue by Category</h3>
          <div style={{ height: '260px' }}>
            <canvas ref={categoryChartRef}></canvas>
          </div>
        </div>
      </div>

      {/* Transaction History Table */}
      <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
        <div style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Transaction History</h3>
          <div style={{ position: 'relative', width: '280px' }}>
            <Search size={16} color="var(--text-light)" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              className="form-input"
              style={{ paddingLeft: '32px', paddingRight: '12px', height: '36px', fontSize: '0.85rem' }}
              placeholder="Search by bill #, customer..."
              value={searchTxn}
              onChange={(e) => setSearchTxn(e.target.value)}
            />
          </div>
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Bill #</th>
                <th>Date & Time</th>
                <th>Customer</th>
                <th>Payment</th>
                <th>Subtotal</th>
                <th>Tax (5%)</th>
                <th>Total</th>
                <th>Cashier</th>
                <th style={{ textAlign: 'right' }}>Receipt</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '36px', color: 'var(--text-muted)' }}>
                    No orders recorded for this period.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((o) => (
                  <tr key={o.id}>
                    <td style={{ fontWeight: 700 }}>{o.bill_number}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                      {new Date(o.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                    </td>
                    <td>{o.customer_name}</td>
                    <td>
                      <span className="badge badge-purple">{o.payment_method}</span>
                    </td>
                    <td>₹{parseFloat(o.subtotal).toFixed(2)}</td>
                    <td>₹{parseFloat(o.tax).toFixed(2)}</td>
                    <td style={{ fontWeight: 800, color: 'var(--primary)' }}>₹{parseFloat(o.total).toFixed(2)}</td>
                    <td>{o.cashier_name || 'Online'}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() => onViewReceipt(o)}
                        title="View & Print Bill"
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
    </div>
  );
}
