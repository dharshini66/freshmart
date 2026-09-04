const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { verifyToken, requireRoles } = require('../middleware/auth');

// Public routes for product browsing
router.get('/', productController.getAllProducts);
router.get('/categories', productController.getCategories);
router.get('/low-stock', verifyToken, requireRoles('admin', 'staff'), productController.getLowStock);
router.get('/:id', productController.getProductById);

// Staff and Admin routes
router.post('/', verifyToken, requireRoles('admin', 'staff'), productController.createProduct);
router.put('/:id', verifyToken, requireRoles('admin', 'staff'), productController.updateProduct);

// Admin-only route
router.delete('/:id', verifyToken, requireRoles('admin'), productController.deleteProduct);

module.exports = router;
