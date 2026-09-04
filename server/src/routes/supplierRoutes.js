const express = require('express');
const router = express.Router();
const supplierController = require('../controllers/supplierController');
const { verifyToken, requireRoles } = require('../middleware/auth');

router.get('/', verifyToken, requireRoles('admin', 'staff'), supplierController.getAllSuppliers);
router.get('/:id', verifyToken, requireRoles('admin', 'staff'), supplierController.getSupplierById);

// Admin-only mutations
router.post('/', verifyToken, requireRoles('admin'), supplierController.createSupplier);
router.put('/:id', verifyToken, requireRoles('admin'), supplierController.updateSupplier);
router.delete('/:id', verifyToken, requireRoles('admin'), supplierController.deleteSupplier);

module.exports = router;
