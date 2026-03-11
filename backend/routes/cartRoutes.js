// ============================================
// Cart Routes
// /cart
// ============================================

const express = require('express');
const router = express.Router();
const CartController = require('../controllers/cartController');
const { authenticate } = require('../middleware/auth');

// All cart routes require authentication
router.use(authenticate);

router.post('/add', CartController.addToCart);
router.get('/:userId', CartController.getCart);
router.put('/:id', CartController.updateCartItem);
router.delete('/remove/:id', CartController.removeFromCart);
router.delete('/clear', CartController.clearCart);

module.exports = router;
