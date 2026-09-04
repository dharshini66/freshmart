const db = require('../db/db');

async function getAllProducts(req, res) {
  try {
    const { search, category, stock, sortBy = 'name', sortOrder = 'ASC' } = req.query;

    let sql = `
      SELECT p.*, s.name as supplier_name
      FROM products p
      LEFT JOIN suppliers s ON p.supplier_id = s.id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      sql += ` AND (p.name LIKE ? OR p.barcode LIKE ? OR p.category LIKE ? OR p.id LIKE ?)`;
      const term = `%${search}%`;
      params.push(term, term, term, term);
    }

    if (category && category !== 'All' && category !== 'All Categories') {
      sql += ` AND p.category = ?`;
      params.push(category);
    }

    if (stock === 'low') {
      sql += ` AND p.quantity <= p.min_stock AND p.quantity > 0`;
    } else if (stock === 'out') {
      sql += ` AND p.quantity = 0`;
    } else if (stock === 'ok') {
      sql += ` AND p.quantity > p.min_stock`;
    }

    // Sanitize sort column
    const validSortCols = ['name', 'price', 'quantity', 'category', 'id', 'created_at'];
    const safeSort = validSortCols.includes(sortBy) ? sortBy : 'name';
    const safeOrder = sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    sql += ` ORDER BY p.${safeSort} ${safeOrder}`;

    const products = await db.all(sql, params);
    return res.json({ success: true, count: products.length, products });
  } catch (error) {
    console.error('Fetch products error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch products.' });
  }
}

async function getProductById(req, res) {
  try {
    const { id } = req.params;
    const product = await db.get(
      `SELECT p.*, s.name as supplier_name, s.contact as supplier_contact
       FROM products p
       LEFT JOIN suppliers s ON p.supplier_id = s.id
       WHERE p.id = ? OR p.barcode = ?`,
      [id, id]
    );

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    return res.json({ success: true, product });
  } catch (error) {
    console.error('Fetch product by id error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch product.' });
  }
}

async function createProduct(req, res) {
  try {
    const { name, category, price, quantity = 0, minStock = 5, barcode, supplierId, imageUrl } = req.body;

    if (!name || !category || price === undefined) {
      return res.status(400).json({ success: false, message: 'Name, category, and price are required.' });
    }

    // Find highest product ID
    const maxRow = await db.get(`SELECT id FROM products ORDER BY id DESC LIMIT 1`);
    let nextNum = 1;
    if (maxRow && maxRow.id && maxRow.id.startsWith('P')) {
      nextNum = parseInt(maxRow.id.replace('P', ''), 10) + 1;
    }
    const newId = 'P' + String(nextNum).padStart(3, '0');

    // Auto-generate barcode if blank
    const finalBarcode = barcode || ('89012345' + String(Math.floor(Math.random() * 99999)).padStart(5, '0'));

    await db.run(
      `INSERT INTO products (id, barcode, name, category, price, quantity, min_stock, supplier_id, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [newId, finalBarcode, name, category, parseFloat(price), parseInt(quantity, 10), parseInt(minStock, 10), supplierId || null, imageUrl || null]
    );

    const created = await db.get('SELECT * FROM products WHERE id = ?', [newId]);
    return res.status(201).json({ success: true, message: 'Product created successfully.', product: created });
  } catch (error) {
    console.error('Create product error:', error);
    return res.status(500).json({ success: false, message: 'Failed to create product: ' + error.message });
  }
}

async function updateProduct(req, res) {
  try {
    const { id } = req.params;
    const { name, category, price, quantity, minStock, barcode, supplierId, imageUrl } = req.body;

    const existing = await db.get('SELECT * FROM products WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    await db.run(
      `UPDATE products
       SET name = COALESCE(?, name),
           category = COALESCE(?, category),
           price = COALESCE(?, price),
           quantity = COALESCE(?, quantity),
           min_stock = COALESCE(?, min_stock),
           barcode = COALESCE(?, barcode),
           supplier_id = COALESCE(?, supplier_id),
           image_url = COALESCE(?, image_url),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [
        name,
        category,
        price !== undefined ? parseFloat(price) : null,
        quantity !== undefined ? parseInt(quantity, 10) : null,
        minStock !== undefined ? parseInt(minStock, 10) : null,
        barcode,
        supplierId,
        imageUrl,
        id
      ]
    );

    const updated = await db.get('SELECT * FROM products WHERE id = ?', [id]);
    return res.json({ success: true, message: 'Product updated successfully.', product: updated });
  } catch (error) {
    console.error('Update product error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update product.' });
  }
}

async function deleteProduct(req, res) {
  try {
    const { id } = req.params;
    const result = await db.run('DELETE FROM products WHERE id = ?', [id]);

    if (result.changes === 0) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    return res.json({ success: true, message: 'Product deleted successfully.' });
  } catch (error) {
    console.error('Delete product error:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete product.' });
  }
}

async function getLowStock(req, res) {
  try {
    const products = await db.all(
      `SELECT p.*, s.name as supplier_name, s.contact as supplier_contact
       FROM products p
       LEFT JOIN suppliers s ON p.supplier_id = s.id
       WHERE p.quantity <= p.min_stock
       ORDER BY p.quantity ASC`
    );
    return res.json({ success: true, count: products.length, products });
  } catch (error) {
    console.error('Fetch low stock error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch low stock items.' });
  }
}

async function getCategories(req, res) {
  try {
    const categories = await db.all(
      `SELECT category, COUNT(*) as product_count, SUM(quantity) as total_stock
       FROM products
       GROUP BY category
       ORDER BY category ASC`
    );
    return res.json({ success: true, categories });
  } catch (error) {
    console.error('Fetch categories error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch categories.' });
  }
}

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getLowStock,
  getCategories
};
