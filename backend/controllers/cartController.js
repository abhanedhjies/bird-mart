// ============================================
// Cart Controller
// Handles shopping cart operations
// ============================================

const CartModel = require('../models/cartModel');

const CartController = {
  // POST /cart/add
  async addToCart(req, res) {
    try {
      const { birdId, quantity } = req.body;
      const userId = req.user.id;

      if (!birdId) {
        return res.status(400).json({ error: 'Bird ID is required.' });
      }

      const item = await CartModel.addItem(userId, birdId, quantity || 1);
      res.status(201).json({ message: 'Item added to cart.', item });
    } catch (error) {
      console.error('[Cart] Add error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  },

  // GET /cart/:userId
  async getCart(req, res) {
    try {
      const userId = req.params.userId;

      // Users can only view their own cart (unless admin)
      if (userId !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Access denied.' });
      }

      const items = await CartModel.getByUser(userId);
      const total = await CartModel.getTotal(userId);

      res.json({ items, total });
    } catch (error) {
      console.error('[Cart] Get error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  },

  // PUT /cart/:id
  async updateCartItem(req, res) {
    try {
      const { quantity } = req.body;
      if (!quantity || quantity < 1) {
        return res.status(400).json({ error: 'Valid quantity is required.' });
      }

      const item = await CartModel.updateQuantity(req.params.id, quantity);
      if (!item) {
        return res.status(404).json({ error: 'Cart item not found.' });
      }

      res.json({ message: 'Cart item updated.', item });
    } catch (error) {
      console.error('[Cart] Update error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  },

  // DELETE /cart/remove/:id
  async removeFromCart(req, res) {
    try {
      const item = await CartModel.removeItem(req.params.id);
      if (!item) {
        return res.status(404).json({ error: 'Cart item not found.' });
      }

      res.json({ message: 'Item removed from cart.' });
    } catch (error) {
      console.error('[Cart] Remove error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  },

  // DELETE /cart/clear
  async clearCart(req, res) {
    try {
      await CartModel.clearCart(req.user.id);
      res.json({ message: 'Cart cleared.' });
    } catch (error) {
      console.error('[Cart] Clear error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  }
};

module.exports = CartController;
