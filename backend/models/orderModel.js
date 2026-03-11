// ============================================
// Order Model
// Database queries for order operations
// ============================================

const pool = require('../config/db');

const OrderModel = {
  // Create a new order with items (transaction)
  async create(userId, cartItems, total, shippingAddress, paymentMethod) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Create order
      const orderQuery = `
        INSERT INTO orders (user_id, total, shipping_address, payment_method)
        VALUES ($1, $2, $3, $4)
        RETURNING *
      `;
      const orderResult = await client.query(orderQuery, [userId, total, shippingAddress, paymentMethod]);
      const order = orderResult.rows[0];

      // Insert order items
      for (const item of cartItems) {
        const itemQuery = `
          INSERT INTO order_items (order_id, bird_id, quantity, price)
          VALUES ($1, $2, $3, $4)
        `;
        await client.query(itemQuery, [order.id, item.bird_id, item.quantity, item.price]);
      }

      // Clear cart
      await client.query('DELETE FROM cart WHERE user_id = $1', [userId]);

      await client.query('COMMIT');
      return order;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  },

  // Get orders for a user
  async getByUser(userId) {
    const query = `
      SELECT o.*,
             json_agg(json_build_object(
               'id', oi.id,
               'bird_id', oi.bird_id,
               'quantity', oi.quantity,
               'price', oi.price,
               'bird_name', b.name,
               'bird_image', b.image
             )) as items
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      LEFT JOIN birds b ON oi.bird_id = b.id
      WHERE o.user_id = $1
      GROUP BY o.id
      ORDER BY o.created_at DESC
    `;
    const result = await pool.query(query, [userId]);
    return result.rows;
  },

  // Get single order by ID
  async findById(id) {
    const query = `
      SELECT o.*,
             json_agg(json_build_object(
               'id', oi.id,
               'bird_id', oi.bird_id,
               'quantity', oi.quantity,
               'price', oi.price,
               'bird_name', b.name,
               'bird_image', b.image
             )) as items
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      LEFT JOIN birds b ON oi.bird_id = b.id
      WHERE o.id = $1
      GROUP BY o.id
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0];
  },

  // Update order status (admin)
  async updateStatus(id, status) {
    const query = `
      UPDATE orders SET status = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2 RETURNING *
    `;
    const result = await pool.query(query, [status, id]);
    return result.rows[0];
  },

  // Get all orders (admin)
  async getAll() {
    const query = `
      SELECT o.*, u.name as user_name, u.email as user_email
      FROM orders o
      JOIN users u ON o.user_id = u.id
      ORDER BY o.created_at DESC
    `;
    const result = await pool.query(query);
    return result.rows;
  }
};

module.exports = OrderModel;
