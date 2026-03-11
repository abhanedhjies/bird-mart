// ============================================
// Admin Controller
// Handles admin-specific operations
// ============================================

const UserModel = require('../models/userModel');
const OrderModel = require('../models/orderModel');

const AdminController = {
  // GET /admin/users
  async getAllUsers(req, res) {
    try {
      const users = await UserModel.getAll();
      res.json({ users });
    } catch (error) {
      console.error('[Admin] Get users error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  },

  // GET /admin/breeders
  async getAllBreeders(req, res) {
    try {
      const breeders = await UserModel.getAllBreeders();
      res.json({ breeders });
    } catch (error) {
      console.error('[Admin] Get breeders error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  },

  // PUT /admin/verify/:userId
  async verifyBreeder(req, res) {
    try {
      const user = await UserModel.verify(req.params.userId);
      if (!user) {
        return res.status(404).json({ error: 'User not found.' });
      }
      res.json({ message: 'Breeder verified successfully.', user });
    } catch (error) {
      console.error('[Admin] Verify error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  },

  // GET /admin/orders
  async getAllOrders(req, res) {
    try {
      const orders = await OrderModel.getAll();
      res.json({ orders });
    } catch (error) {
      console.error('[Admin] Get orders error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  }
};

module.exports = AdminController;
