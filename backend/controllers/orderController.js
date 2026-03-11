// ============================================
// Order Controller
// Handles order creation and management
// ============================================

const OrderModel = require('../models/orderModel');
const CartModel = require('../models/cartModel');

const OrderController = {
  // POST /orders/create
  async createOrder(req, res) {
    try {
      const userId = req.user.id;
      const { shippingAddress, paymentMethod } = req.body;

      // Get cart items
      const cartItems = await CartModel.getByUser(userId);
      if (cartItems.length === 0) {
        return res.status(400).json({ error: 'Cart is empty. Cannot create order.' });
      }

      // Calculate total
      const total = await CartModel.getTotal(userId);

      // Format items for order
      const orderItems = cartItems.map(item => ({
        bird_id: item.bird_id,
        quantity: item.quantity,
        price: item.price
      }));

      // Create order (this also clears the cart)
      const order = await OrderModel.create(
        userId,
        orderItems,
        total,
        shippingAddress || '',
        paymentMethod || 'cod'
      );

      res.status(201).json({
        message: 'Order created successfully.',
        order
      });
    } catch (error) {
      console.error('[Orders] Create error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  },

  // GET /orders/:userId
  async getUserOrders(req, res) {
    try {
      const userId = req.params.userId;

      // Users can only view their own orders (unless admin)
      if (userId !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Access denied.' });
      }

      const orders = await OrderModel.getByUser(userId);
      res.json({ orders });
    } catch (error) {
      console.error('[Orders] Get user orders error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  },

  // GET /orders/detail/:id
  async getOrderById(req, res) {
    try {
      const order = await OrderModel.findById(req.params.id);
      if (!order) {
        return res.status(404).json({ error: 'Order not found.' });
      }

      // Only order owner or admin can view
      if (order.user_id !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Access denied.' });
      }

      res.json({ order });
    } catch (error) {
      console.error('[Orders] Get order error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  },

  // PUT /orders/:id/status (admin)
  async updateOrderStatus(req, res) {
    try {
      const { status } = req.body;
      const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Invalid order status.' });
      }

      const order = await OrderModel.updateStatus(req.params.id, status);
      if (!order) {
        return res.status(404).json({ error: 'Order not found.' });
      }

      res.json({ message: 'Order status updated.', order });
    } catch (error) {
      console.error('[Orders] Update status error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  },

  // GET /orders/all (admin)
  async getAllOrders(req, res) {
    try {
      const orders = await OrderModel.getAll();
      res.json({ orders });
    } catch (error) {
      console.error('[Orders] Get all error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  }
};

module.exports = OrderController;
