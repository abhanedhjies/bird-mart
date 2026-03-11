// ============================================
// User Model
// Database queries for user operations
// ============================================

const pool = require('../config/db');

const UserModel = {
  // Create a new user
  async create({ name, email, password, role, location, latitude, longitude }) {
    const query = `
      INSERT INTO users (name, email, password, role, location, latitude, longitude)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id, name, email, role, location, latitude, longitude, verified, created_at
    `;
    const values = [name, email, password, role || 'buyer', location, latitude, longitude];
    const result = await pool.query(query, values);
    return result.rows[0];
  },

  // Find user by email
  async findByEmail(email) {
    const query = 'SELECT * FROM users WHERE email = $1';
    const result = await pool.query(query, [email]);
    return result.rows[0];
  },

  // Find user by ID
  async findById(id) {
    const query = 'SELECT id, name, email, role, location, latitude, longitude, verified, created_at FROM users WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  },

  // Update user profile
  async update(id, fields) {
    const keys = Object.keys(fields);
    const values = Object.values(fields);
    const setClause = keys.map((key, i) => `${key} = $${i + 1}`).join(', ');
    const query = `
      UPDATE users SET ${setClause}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${keys.length + 1}
      RETURNING id, name, email, role, location, latitude, longitude, verified, updated_at
    `;
    values.push(id);
    const result = await pool.query(query, values);
    return result.rows[0];
  },

  // Verify a breeder (admin action)
  async verify(id) {
    const query = `
      UPDATE users SET verified = TRUE, updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING id, name, email, role, verified
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0];
  },

  // Get all breeders (admin)
  async getAllBreeders() {
    const query = `SELECT id, name, email, location, verified, created_at FROM users WHERE role = 'breeder' ORDER BY created_at DESC`;
    const result = await pool.query(query);
    return result.rows;
  },

  // Get all users (admin)
  async getAll() {
    const query = `SELECT id, name, email, role, location, verified, created_at FROM users ORDER BY created_at DESC`;
    const result = await pool.query(query);
    return result.rows;
  }
};

module.exports = UserModel;
