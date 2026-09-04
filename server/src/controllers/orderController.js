const db = require('../db/db');

async function createOrder(req, res) {
  try {
    const { items, customerName = 'Walk-in Customer', paymentMethod = 'Cash', customerId } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Order must contain at least one item.' });
    }

    // Determine customer info
    const resolvedCustomerId = req.user ? req.user.id : (customerId || null);
    const resolvedCustomerName = req.user && req.user.role === 'customer' ? req.user.name : customerName;
    const resolvedCashierName = req.user && req.user.role !== 'customer' ? req.user.name : 'Online Checkout';
    const resolvedCashierId = req.user && req.user.role !== 'customer' ? req.user.id : null;

    // Validate product existence and stock availability
    const validatedItems = [];
    let subtotal = 0;

    for (const item of items) {
      const pid = item.productId || item.id;
      const qty = parseInt(item.quantity || item.qty, 10);

      if (!pid || !qty || qty <= 0) {
        return res.status(400).json({ success: false, message: 'Each item must have a valid productId and quantity > 0.' });
      }

      const product = await db.get('SELECT * FROM products WHERE id = ?', [pid]);
      if (!product) {
        return res.status(400).json({ success: false, message: `Product with ID "${pid}" was not found.` });
      }

      if (product.quantity < qty) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for "${product.name}". Available: ${product.quantity}, requested: ${qty}.`
        });
      }

      const itemTotal = parseFloat((product.price * qty).toFixed(2));
      subtotal += itemTotal;

      validatedItems.push({
        productId: product.id,
        productName: product.name,
        unitPrice: product.price,
        quantity: qty,
        total: itemTotal,
        currentStock: product.quantity
      });
    }

    // 5% GST tax calculation
    const tax = parseFloat((subtotal * 0.05).toFixed(2));
    const total = parseFloat((subtotal + tax).toFixed(2));

    // Generate unique order ID and bill number
    const countRow = await db.get('SELECT COUNT(*) as count FROM orders');
    const nextBillIndex = (countRow ? countRow.count : 0) + 1;
    const orderId = 'ORD-' + Date.now().toString().slice(-6) + '-' + String(nextBillIndex).padStart(3, '0');
    const billNumber = 'BILL-' + String(nextBillIndex).padStart(4, '0');

    // Execute atomic transaction
    await db.exec('BEGIN TRANSACTION');
    try {
      // 1. Insert order
      await db.run(
        `INSERT INTO orders (id, bill_number, customer_id, customer_name, cashier_id, cashier_name, subtotal, tax, total, payment_method, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [orderId, billNumber, resolvedCustomerId, resolvedCustomerName, resolvedCashierId, resolvedCashierName, subtotal, tax, total, paymentMethod, 'Completed']
      );

      // 2. Insert items and decrement product inventory
      for (const item of validatedItems) {
        await db.run(
          `INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity, total)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [orderId, item.productId, item.productName, item.unitPrice, item.quantity, item.total]
        );

        await db.run(
          `UPDATE products SET quantity = quantity - ? WHERE id = ?`,
          [item.quantity, item.productId]
        );
      }

      await db.exec('COMMIT');
    } catch (txError) {
      await db.exec('ROLLBACK');
      throw txError;
    }

    // Fetch created order with items
    const createdOrder = await db.get('SELECT * FROM orders WHERE id = ?', [orderId]);
    const createdItems = await db.all('SELECT * FROM order_items WHERE order_id = ?', [orderId]);

    return res.status(201).json({
      success: true,
      message: 'Order created successfully.',
      order: {
        ...createdOrder,
        items: createdItems
      }
    });
  } catch (error) {
    console.error('Create order error:', error);
    return res.status(500).json({ success: false, message: 'Failed to process order: ' + error.message });
  }
}

async function getAllOrders(req, res) {
  try {
    const { period, search, limit = 50, offset = 0 } = req.query;

    let sql = 'SELECT * FROM orders WHERE 1=1';
    const params = [];

    if (search) {
      sql += ' AND (bill_number LIKE ? OR customer_name LIKE ? OR cashier_name LIKE ?)';
      const term = `%${search}%`;
      params.push(term, term, term);
    }

    if (period === 'today') {
      sql += " AND date(created_at) = date('now')";
    } else if (period === 'week') {
      sql += " AND created_at >= datetime('now', '-7 days')";
    } else if (period === 'month') {
      sql += " AND created_at >= datetime('now', '-30 days')";
    }

    sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit, 10), parseInt(offset, 10));

    const orders = await db.all(sql, params);

    // Fetch items for each order
    const ordersWithItems = await Promise.all(
      orders.map(async (order) => {
        const items = await db.all('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
        return { ...order, items };
      })
    );

    return res.json({ success: true, count: ordersWithItems.length, orders: ordersWithItems });
  } catch (error) {
    console.error('Fetch orders error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch orders.' });
  }
}

async function getOrderById(req, res) {
  try {
    const { id } = req.params;
    const order = await db.get('SELECT * FROM orders WHERE id = ? OR bill_number = ?', [id, id]);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    const items = await db.all('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
    return res.json({ success: true, order: { ...order, items } });
  } catch (error) {
    console.error('Fetch order by id error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch order details.' });
  }
}

async function getMyOrders(req, res) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }

    const orders = await db.all(
      'SELECT * FROM orders WHERE customer_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );

    const ordersWithItems = await Promise.all(
      orders.map(async (order) => {
        const items = await db.all('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
        return { ...order, items };
      })
    );

    return res.json({ success: true, count: ordersWithItems.length, orders: ordersWithItems });
  } catch (error) {
    console.error('Fetch my orders error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch customer orders.' });
  }
}

module.exports = {
  createOrder,
  getAllOrders,
  getOrderById,
  getMyOrders
};
