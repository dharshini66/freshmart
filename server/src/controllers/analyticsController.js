const db = require('../db/db');

async function getDashboardStats(req, res) {
  try {
    const totalProductsRow = await db.get('SELECT COUNT(*) as count FROM products');
    const lowStockRow = await db.get('SELECT COUNT(*) as count FROM products WHERE quantity <= min_stock');
    const todaySalesRow = await db.get(`
      SELECT COALESCE(SUM(total), 0) as total, COUNT(*) as bills
      FROM orders
      WHERE date(created_at) = date('now')
    `);

    // Top 5 recent orders
    const recentOrders = await db.all(`
      SELECT o.id, o.bill_number, o.created_at, o.customer_name, o.cashier_name, o.total,
             COUNT(oi.id) as item_count
      FROM orders o
      LEFT JOIN order_items oi ON oi.order_id = o.id
      GROUP BY o.id
      ORDER BY o.created_at DESC
      LIMIT 5
    `);

    // Top 5 low stock products
    const lowStockItems = await db.all(`
      SELECT id, name, category, quantity, min_stock
      FROM products
      WHERE quantity <= min_stock
      ORDER BY quantity ASC
      LIMIT 5
    `);

    return res.json({
      success: true,
      stats: {
        totalProducts: totalProductsRow.count,
        todaySales: parseFloat(todaySalesRow.total.toFixed(2)),
        todayBills: todaySalesRow.bills,
        lowStockCount: lowStockRow.count,
      },
      recentOrders,
      lowStockItems
    });
  } catch (error) {
    console.error('Fetch dashboard stats error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch dashboard statistics.' });
  }
}

async function getSalesReport(req, res) {
  try {
    const { period = 'week' } = req.query;

    let timeFilter = "created_at >= datetime('now', '-7 days')";
    if (period === 'today') {
      timeFilter = "date(created_at) = date('now')";
    } else if (period === 'month') {
      timeFilter = "created_at >= datetime('now', '-30 days')";
    }

    // Summary metrics
    const summaryRow = await db.get(`
      SELECT COALESCE(SUM(total), 0) as total_revenue,
             COUNT(*) as total_bills,
             COALESCE(AVG(total), 0) as avg_bill_value
      FROM orders
      WHERE ${timeFilter}
    `);

    const itemsSoldRow = await db.get(`
      SELECT COALESCE(SUM(oi.quantity), 0) as total_items_sold
      FROM order_items oi
      INNER JOIN orders o ON oi.order_id = o.id
      WHERE ${timeFilter.replace(/created_at/g, 'o.created_at')}
    `);

    // Daily breakdown for last 7 days
    const dailySales = await db.all(`
      SELECT strftime('%Y-%m-%d', created_at) as day,
             COALESCE(SUM(total), 0) as revenue,
             COUNT(*) as bills
      FROM orders
      WHERE created_at >= datetime('now', '-7 days')
      GROUP BY day
      ORDER BY day ASC
    `);

    // Category breakdown
    const categorySales = await db.all(`
      SELECT p.category,
             COALESCE(SUM(oi.total), 0) as revenue,
             COALESCE(SUM(oi.quantity), 0) as units_sold
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      JOIN orders o ON oi.order_id = o.id
      WHERE ${timeFilter.replace(/created_at/g, 'o.created_at')}
      GROUP BY p.category
      ORDER BY revenue DESC
    `);

    return res.json({
      success: true,
      period,
      summary: {
        totalRevenue: parseFloat(summaryRow.total_revenue.toFixed(2)),
        totalBills: summaryRow.total_bills,
        avgBillValue: parseFloat(summaryRow.avg_bill_value.toFixed(2)),
        itemsSold: itemsSoldRow.total_items_sold
      },
      dailySales,
      categorySales
    });
  } catch (error) {
    console.error('Fetch sales report error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch sales reports.' });
  }
}

module.exports = {
  getDashboardStats,
  getSalesReport
};
