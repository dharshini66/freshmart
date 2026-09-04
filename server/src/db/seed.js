const bcrypt = require('bcryptjs');
const db = require('./db');
const { initSchema } = require('./schema');

const DEFAULT_USERS = [
  { id: 'U001', username: 'admin',    password: 'admin123', role: 'admin',    name: 'Store Manager',   email: 'admin@freshmart.com' },
  { id: 'U002', username: 'cashier1', password: 'cash123',  role: 'staff',    name: 'Raj Kumar',       email: 'raj@freshmart.com' },
  { id: 'U003', username: 'customer', password: 'cust123',  role: 'customer', name: 'Guest Customer',   email: 'customer@freshmart.com' },
];

const DEFAULT_SUPPLIERS = [
  { id: 'S001', name: 'Amul Dairy Co.',           contact: '+91 9876543210', email: 'amul@supplier.com',       address: 'Anand, Gujarat',        categories: 'Dairy' },
  { id: 'S002', name: 'Golden Grains Ltd.',        contact: '+91 9876543211', email: 'golden@supplier.com',     address: 'Pune, Maharashtra',     categories: 'Grains' },
  { id: 'S003', name: 'Fresh Bake Industries',     contact: '+91 9876543212', email: 'freshbake@supplier.com',  address: 'Mumbai, Maharashtra',   categories: 'Bakery' },
  { id: 'S004', name: 'Farm Fresh Produce',        contact: '+91 9876543213', email: 'farmfresh@supplier.com',  address: 'Nashik, Maharashtra',   categories: 'Fruits, Vegetables' },
  { id: 'S005', name: 'Snack World Distributors',  contact: '+91 9876543214', email: 'snackworld@supplier.com', address: 'Delhi, NCR',            categories: 'Snacks' },
  { id: 'S006', name: 'Beverage Hub Pvt. Ltd.',    contact: '+91 9876543215', email: 'bevhub@supplier.com',     address: 'Bengaluru, Karnataka',  categories: 'Beverages' },
];

const DEFAULT_PRODUCTS = [
  { id: 'P001', barcode: '8901234560001', name: 'Fresh Milk (1L)',          category: 'Dairy',      price: 65,  quantity: 48, minStock: 10, supplier: 'S001', image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=500&auto=format&fit=crop&q=80' },
  { id: 'P002', barcode: '8901234560002', name: 'Amul Butter (100g)',       category: 'Dairy',      price: 55,  quantity: 30, minStock: 8,  supplier: 'S001', image: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=500&auto=format&fit=crop&q=80' },
  { id: 'P003', barcode: '8901234560003', name: 'Basmati Rice (5kg)',       category: 'Grains',     price: 380, quantity: 25, minStock: 5,  supplier: 'S002', image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500&auto=format&fit=crop&q=80' },
  { id: 'P004', barcode: '8901234560004', name: 'Whole Wheat Bread',        category: 'Bakery',     price: 45,  quantity: 20, minStock: 5,  supplier: 'S003', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500&auto=format&fit=crop&q=80' },
  { id: 'P005', barcode: '8901234560005', name: 'Red Apples (1kg)',         category: 'Fruits',     price: 180, quantity: 35, minStock: 10, supplier: 'S004', image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=500&auto=format&fit=crop&q=80' },
  { id: 'P006', barcode: '8901234560006', name: 'Bananas (dozen)',          category: 'Fruits',     price: 60,  quantity: 40, minStock: 10, supplier: 'S004', image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=500&auto=format&fit=crop&q=80' },
  { id: 'P007', barcode: '8901234560007', name: 'Tomatoes (1kg)',           category: 'Vegetables', price: 50,  quantity: 5,  minStock: 8,  supplier: 'S004', image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=500&auto=format&fit=crop&q=80' },
  { id: 'P008', barcode: '8901234560008', name: 'Onions (1kg)',             category: 'Vegetables', price: 40,  quantity: 3,  minStock: 10, supplier: 'S004', image: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=500&auto=format&fit=crop&q=80' },
  { id: 'P009', barcode: '8901234560009', name: 'Lays Classic Chips',       category: 'Snacks',     price: 30,  quantity: 60, minStock: 15, supplier: 'S005', image: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=500&auto=format&fit=crop&q=80' },
  { id: 'P010', barcode: '8901234560010', name: 'Coca Cola (2L)',           category: 'Beverages',  price: 95,  quantity: 45, minStock: 12, supplier: 'S006', image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=500&auto=format&fit=crop&q=80' },
  { id: 'P011', barcode: '8901234560011', name: 'Tropicana Orange Juice',   category: 'Beverages',  price: 120, quantity: 28, minStock: 8,  supplier: 'S006', image: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?w=500&auto=format&fit=crop&q=80' },
  { id: 'P012', barcode: '8901234560012', name: 'Paneer (200g)',            category: 'Dairy',      price: 80,  quantity: 15, minStock: 5,  supplier: 'S001', image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=500&auto=format&fit=crop&q=80' },
  { id: 'P013', barcode: '8901234560013', name: 'Aashirvaad Atta (5kg)',    category: 'Grains',     price: 260, quantity: 18, minStock: 5,  supplier: 'S002', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500&auto=format&fit=crop&q=80' },
  { id: 'P014', barcode: '8901234560014', name: 'Maggi Noodles (6-pack)',   category: 'Snacks',     price: 90,  quantity: 42, minStock: 10, supplier: 'S005', image: 'https://images.unsplash.com/photo-1612927601601-6638404737ce?w=500&auto=format&fit=crop&q=80' },
  { id: 'P015', barcode: '8901234560015', name: 'Eggs (dozen)',             category: 'Dairy',      price: 90,  quantity: 2,  minStock: 5,  supplier: 'S001', image: 'https://images.unsplash.com/photo-1516467508483-a7212febe31a?w=500&auto=format&fit=crop&q=80' },
  { id: 'P016', barcode: '8901234560016', name: 'Spinach (bunch)',          category: 'Vegetables', price: 30,  quantity: 20, minStock: 5,  supplier: 'S004', image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=500&auto=format&fit=crop&q=80' },
  { id: 'P017', barcode: '8901234560017', name: 'Cheddar Cheese (200g)',    category: 'Dairy',      price: 150, quantity: 12, minStock: 5,  supplier: 'S001', image: 'https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?w=500&auto=format&fit=crop&q=80' },
  { id: 'P018', barcode: '8901234560018', name: 'Parle-G Biscuits',         category: 'Snacks',     price: 10,  quantity: 100,minStock: 20, supplier: 'S005', image: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=500&auto=format&fit=crop&q=80' },
  { id: 'P019', barcode: '8901234560019', name: 'Green Tea (25 bags)',      category: 'Beverages',  price: 130, quantity: 22, minStock: 6,  supplier: 'S006', image: 'https://images.unsplash.com/photo-1597481499750-3e6b22637e12?w=500&auto=format&fit=crop&q=80' },
  { id: 'P020', barcode: '8901234560020', name: 'Potato Chips (Large)',     category: 'Snacks',     price: 50,  quantity: 55, minStock: 15, supplier: 'S005', image: 'https://images.unsplash.com/photo-1527842891421-42eec6e703ea?w=500&auto=format&fit=crop&q=80' },
];

async function seed() {
  console.log('Starting FreshMart database seed...');
  await initSchema();

  // 1. Seed Users
  for (const user of DEFAULT_USERS) {
    const existing = await db.get('SELECT id FROM users WHERE username = ?', [user.username]);
    if (!existing) {
      const passwordHash = await bcrypt.hash(user.password, 10);
      await db.run(
        'INSERT INTO users (id, username, email, password_hash, role, name) VALUES (?, ?, ?, ?, ?, ?)',
        [user.id, user.username, user.email, passwordHash, user.role, user.name]
      );
    }
  }
  console.log('✓ Users seeded (admin, cashier1, customer).');

  // 2. Seed Suppliers
  for (const s of DEFAULT_SUPPLIERS) {
    const existing = await db.get('SELECT id FROM suppliers WHERE id = ?', [s.id]);
    if (!existing) {
      await db.run(
        'INSERT INTO suppliers (id, name, contact, email, address, categories) VALUES (?, ?, ?, ?, ?, ?)',
        [s.id, s.name, s.contact, s.email, s.address, s.categories]
      );
    }
  }
  console.log('✓ Suppliers seeded.');

  // 3. Seed Products
  for (const p of DEFAULT_PRODUCTS) {
    const existing = await db.get('SELECT id FROM products WHERE id = ?', [p.id]);
    if (!existing) {
      await db.run(
        'INSERT INTO products (id, barcode, name, category, price, quantity, min_stock, supplier_id, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [p.id, p.barcode, p.name, p.category, p.price, p.quantity, p.minStock, p.supplier, p.image]
      );
    }
  }
  console.log('✓ Products seeded.');

  // 4. Seed Historical Orders (past 7 days) if none exist
  const existingOrdersCount = await db.get('SELECT COUNT(*) as count FROM orders');
  if (existingOrdersCount.count === 0) {
    const cashiers = ['Raj Kumar', 'Store Manager'];
    const now = Date.now();
    const dayMs = 86400000;
    let orderNum = 1;

    for (let d = 6; d >= 0; d--) {
      const billsCount = Math.floor(Math.random() * 4) + 3; // 3-6 bills per day
      for (let b = 0; b < billsCount; b++) {
        const orderId = `ORD-${Date.now().toString().slice(-6)}-${String(orderNum).padStart(3, '0')}`;
        const billNumber = `BILL-${String(orderNum).padStart(4, '0')}`;
        const orderDate = new Date(now - d * dayMs - Math.random() * (dayMs * 0.75)).toISOString();

        // Pick 1-4 random products
        const itemCount = Math.floor(Math.random() * 3) + 1;
        const items = [];
        let subtotal = 0;

        for (let i = 0; i < itemCount; i++) {
          const p = DEFAULT_PRODUCTS[Math.floor(Math.random() * DEFAULT_PRODUCTS.length)];
          const qty = Math.floor(Math.random() * 2) + 1;
          const itemTotal = p.price * qty;
          subtotal += itemTotal;
          items.push({ productId: p.id, productName: p.name, unitPrice: p.price, qty, total: itemTotal });
        }

        const tax = parseFloat((subtotal * 0.05).toFixed(2));
        const total = parseFloat((subtotal + tax).toFixed(2));
        const cashier = cashiers[Math.floor(Math.random() * cashiers.length)];

        await db.run(
          `INSERT INTO orders (id, bill_number, customer_id, customer_name, cashier_name, subtotal, tax, total, payment_method, status, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [orderId, billNumber, 'U003', 'Guest Customer', cashier, subtotal, tax, total, 'UPI / Card', 'Completed', orderDate]
        );

        for (const item of items) {
          await db.run(
            `INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity, total)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [orderId, item.productId, item.productName, item.unitPrice, item.qty, item.total]
          );
        }

        orderNum++;
      }
    }
    console.log(`✓ Seeded ${orderNum - 1} historical orders across the last 7 days.`);
  }

  console.log('Database seeding complete!');
}

if (require.main === module) {
  seed().then(() => process.exit(0)).catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  });
}

module.exports = { seed };
