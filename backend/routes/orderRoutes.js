// ============================================
// Order Routes
// /orders
// ============================================

const express = require('express');
const router = express.Router();
const OrderController = require('../controllers/orderController');
const { authenticate, authorize } = require('../middleware/auth');

// All order routes require authentication
router.use(authenticate);

router.post('/create', OrderController.createOrder);
router.get('/all', authorize('admin'), OrderController.getAllOrders);
router.get('/detail/:id', OrderController.getOrderById);
router.get('/:userId', OrderController.getUserOrders);
router.put('/:id/status', authorize('admin'), OrderController.updateOrderStatus);

module.exports = router;
