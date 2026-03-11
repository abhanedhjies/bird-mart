// ============================================
// Cart Model
// Database queries for shopping cart operations
// ============================================

const pool = require('../config/db');

const CartModel = {
  // Add item to cart
  async addItem(userId, birdId, quantity = 1) {
    const query = `
      INSERT INTO cart (user_id, bird_id, quantity)
      VALUES ($1, $2, $3)
      ON CONFLICT (user_id, bird_id)
      DO UPDATE SET quantity = cart.quantity + $3
      RETURNING *
    `;
    const result = await pool.query(query, [userId, birdId, quantity]);
    return result.rows[0];
  },

  // Get cart items for a user
  async getByUser(userId) {
    const query = `
      SELECT c.id, c.quantity, c.created_at,
             b.id as bird_id, b.name, b.breed, b.price, b.image, b.location,
             u.name as seller_name
      FROM cart c
      JOIN birds b ON c.bird_id = b.id
      JOIN users u ON b.seller_id = u.id
      WHERE c.user_id = $1
      ORDER BY c.created_at DESC
    `;
    const result = await pool.query(query, [userId]);
    return result.rows;
  },

  // Update cart item quantity
  async updateQuantity(id, quantity) {
    const query = `
      UPDATE cart SET quantity = $1 WHERE id = $2 RETURNING *
    `;
    const result = await pool.query(query, [quantity, id]);
    return result.rows[0];
  },

  // Remove item from cart
  async removeItem(id) {
    const query = 'DELETE FROM cart WHERE id = $1 RETURNING *';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  },

  // Clear entire cart for a user
  async clearCart(userId) {
    const query = 'DELETE FROM cart WHERE user_id = $1';
    await pool.query(query, [userId]);
  },

  // Get cart total
  async getTotal(userId) {
    const query = `
      SELECT SUM(b.price * c.quantity) as total
      FROM cart c
      JOIN birds b ON c.bird_id = b.id
      WHERE c.user_id = $1
    `;
    const result = await pool.query(query, [userId]);
    return parseFloat(result.rows[0].total) || 0;
  }
};

module.exports = CartModel;
