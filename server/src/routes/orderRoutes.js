const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { verifyToken, optionalToken, requireRoles } = require('../middleware/auth');

// Create order (can be created by cashier, guest, or customer)
router.post('/', optionalToken, orderController.createOrder);

// Customer order history
router.get('/my-orders', verifyToken, orderController.getMyOrders);

// Staff and Admin can view all orders
router.get('/', verifyToken, requireRoles('admin', 'staff'), orderController.getAllOrders);
router.get('/:id', optionalToken, orderController.getOrderById);

module.exports = router;
