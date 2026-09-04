const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { verifyToken, requireRoles } = require('../middleware/auth');

router.get('/dashboard', verifyToken, requireRoles('admin', 'staff'), analyticsController.getDashboardStats);
router.get('/sales-report', verifyToken, requireRoles('admin'), analyticsController.getSalesReport);

module.exports = router;
