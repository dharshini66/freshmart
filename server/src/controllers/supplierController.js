const db = require('../db/db');

async function getAllSuppliers(req, res) {
  try {
    const suppliers = await db.all(`
      SELECT s.*, COUNT(p.id) as total_supplied_products
      FROM suppliers s
      LEFT JOIN products p ON p.supplier_id = s.id
      GROUP BY s.id
      ORDER BY s.name ASC
    `);
    return res.json({ success: true, count: suppliers.length, suppliers });
  } catch (error) {
    console.error('Fetch suppliers error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch suppliers.' });
  }
}

async function getSupplierById(req, res) {
  try {
    const { id } = req.params;
    const supplier = await db.get('SELECT * FROM suppliers WHERE id = ?', [id]);
    if (!supplier) {
      return res.status(404).json({ success: false, message: 'Supplier not found.' });
    }
    const products = await db.all('SELECT * FROM products WHERE supplier_id = ?', [id]);
    return res.json({ success: true, supplier: { ...supplier, products } });
  } catch (error) {
    console.error('Fetch supplier by id error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch supplier.' });
  }
}

async function createSupplier(req, res) {
  try {
    const { name, contact, email, address, categories } = req.body;

    if (!name || !contact) {
      return res.status(400).json({ success: false, message: 'Supplier name and contact number are required.' });
    }

    const maxRow = await db.get('SELECT id FROM suppliers ORDER BY id DESC LIMIT 1');
    let nextNum = 1;
    if (maxRow && maxRow.id && maxRow.id.startsWith('S')) {
      nextNum = parseInt(maxRow.id.replace('S', ''), 10) + 1;
    }
    const newId = 'S' + String(nextNum).padStart(3, '0');

    await db.run(
      `INSERT INTO suppliers (id, name, contact, email, address, categories)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [newId, name, contact, email || null, address || null, categories || null]
    );

    const created = await db.get('SELECT * FROM suppliers WHERE id = ?', [newId]);
    return res.status(201).json({ success: true, message: 'Supplier created successfully.', supplier: created });
  } catch (error) {
    console.error('Create supplier error:', error);
    return res.status(500).json({ success: false, message: 'Failed to create supplier.' });
  }
}

async function updateSupplier(req, res) {
  try {
    const { id } = req.params;
    const { name, contact, email, address, categories } = req.body;

    const existing = await db.get('SELECT * FROM suppliers WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Supplier not found.' });
    }

    await db.run(
      `UPDATE suppliers
       SET name = COALESCE(?, name),
           contact = COALESCE(?, contact),
           email = COALESCE(?, email),
           address = COALESCE(?, address),
           categories = COALESCE(?, categories)
       WHERE id = ?`,
      [name, contact, email, address, categories, id]
    );

    const updated = await db.get('SELECT * FROM suppliers WHERE id = ?', [id]);
    return res.json({ success: true, message: 'Supplier updated successfully.', supplier: updated });
  } catch (error) {
    console.error('Update supplier error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update supplier.' });
  }
}

async function deleteSupplier(req, res) {
  try {
    const { id } = req.params;
    const result = await db.run('DELETE FROM suppliers WHERE id = ?', [id]);

    if (result.changes === 0) {
      return res.status(404).json({ success: false, message: 'Supplier not found.' });
    }

    return res.json({ success: true, message: 'Supplier deleted successfully.' });
  } catch (error) {
    console.error('Delete supplier error:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete supplier.' });
  }
}

module.exports = {
  getAllSuppliers,
  getSupplierById,
  createSupplier,
  updateSupplier,
  deleteSupplier
};
