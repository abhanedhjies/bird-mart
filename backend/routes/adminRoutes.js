// ============================================
// Admin Routes
// /admin
// ============================================

const express = require('express');
const router = express.Router();
const AdminController = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(authorize('admin'));

router.get('/users', AdminController.getAllUsers);
router.get('/breeders', AdminController.getAllBreeders);
router.put('/verify/:userId', AdminController.verifyBreeder);
router.get('/orders', AdminController.getAllOrders);

module.exports = router;
