// ============================================
// Bird Routes
// /birds
// ============================================

const express = require('express');
const router = express.Router();
const BirdController = require('../controllers/birdController');
const { authenticate, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Public routes
router.get('/all', BirdController.getAllBirds);
router.get('/featured', BirdController.getFeaturedBirds);
router.get('/breeds', BirdController.getBreeds);
router.get('/seller/:sellerId', BirdController.getSellerBirds);
router.get('/:id', BirdController.getBirdById);

// Protected routes (breeder/admin only)
router.post('/add', authenticate, authorize('breeder', 'admin'), upload.single('image'), BirdController.addBird);
router.put('/:id', authenticate, authorize('breeder', 'admin'), upload.single('image'), BirdController.updateBird);
router.delete('/:id', authenticate, authorize('breeder', 'admin'), BirdController.deleteBird);

module.exports = router;
