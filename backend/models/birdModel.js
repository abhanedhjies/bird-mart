// ============================================
// Bird Model
// Database queries for bird listing operations
// ============================================

const pool = require('../config/db');

const BirdModel = {
  // Add a new bird listing
  async create({ name, breed, description, price, location, latitude, longitude, seller_id, image }) {
    const query = `
      INSERT INTO birds (name, breed, description, price, location, latitude, longitude, seller_id, image)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;
    const values = [name, breed, description, price, location, latitude, longitude, seller_id, image];
    const result = await pool.query(query, values);
    return result.rows[0];
  },

  // Get all birds with optional filters
  async getAll({ breed, location, search, sortByDistance, userLat, userLng, page = 1, limit = 20 }) {
    let query = `
      SELECT b.*, u.name as seller_name, u.verified as seller_verified
      FROM birds b
      JOIN users u ON b.seller_id = u.id
      WHERE b.available = TRUE
    `;
    const values = [];
    let paramCount = 0;

    // Filter by breed
    if (breed) {
      paramCount++;
      query += ` AND LOWER(b.breed) = LOWER($${paramCount})`;
      values.push(breed);
    }

    // Filter by location
    if (location) {
      paramCount++;
      query += ` AND LOWER(b.location) LIKE LOWER($${paramCount})`;
      values.push(`%${location}%`);
    }

    // Search by name or breed
    if (search) {
      paramCount++;
      query += ` AND (LOWER(b.name) LIKE LOWER($${paramCount}) OR LOWER(b.breed) LIKE LOWER($${paramCount}))`;
      values.push(`%${search}%`);
    }

    // Sort by distance using Haversine formula
    if (sortByDistance && userLat && userLng) {
      paramCount++;
      const latParam = paramCount;
      paramCount++;
      const lngParam = paramCount;
      query += ` ORDER BY (
        6371 * acos(
          cos(radians($${latParam})) * cos(radians(b.latitude)) *
          cos(radians(b.longitude) - radians($${lngParam})) +
          sin(radians($${latParam})) * sin(radians(b.latitude))
        )
      ) ASC`;
      values.push(parseFloat(userLat), parseFloat(userLng));
    } else {
      query += ` ORDER BY b.created_at DESC`;
    }

    // Pagination
    const offset = (page - 1) * limit;
    paramCount++;
    query += ` LIMIT $${paramCount}`;
    values.push(limit);
    paramCount++;
    query += ` OFFSET $${paramCount}`;
    values.push(offset);

    const result = await pool.query(query, values);
    return result.rows;
  },

  // Get total count with filters
  async getCount({ breed, location, search }) {
    let query = `SELECT COUNT(*) FROM birds WHERE available = TRUE`;
    const values = [];
    let paramCount = 0;

    if (breed) {
      paramCount++;
      query += ` AND LOWER(breed) = LOWER($${paramCount})`;
      values.push(breed);
    }
    if (location) {
      paramCount++;
      query += ` AND LOWER(location) LIKE LOWER($${paramCount})`;
      values.push(`%${location}%`);
    }
    if (search) {
      paramCount++;
      query += ` AND (LOWER(name) LIKE LOWER($${paramCount}) OR LOWER(breed) LIKE LOWER($${paramCount}))`;
      values.push(`%${search}%`);
    }

    const result = await pool.query(query, values);
    return parseInt(result.rows[0].count);
  },

  // Get bird by ID
  async findById(id) {
    const query = `
      SELECT b.*, u.name as seller_name, u.email as seller_email,
             u.location as seller_location, u.verified as seller_verified
      FROM birds b
      JOIN users u ON b.seller_id = u.id
      WHERE b.id = $1
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0];
  },

  // Get birds by seller
  async findBySeller(sellerId) {
    const query = `SELECT * FROM birds WHERE seller_id = $1 ORDER BY created_at DESC`;
    const result = await pool.query(query, [sellerId]);
    return result.rows;
  },

  // Update bird listing
  async update(id, fields) {
    const keys = Object.keys(fields);
    const values = Object.values(fields);
    const setClause = keys.map((key, i) => `${key} = $${i + 1}`).join(', ');
    const query = `
      UPDATE birds SET ${setClause}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${keys.length + 1}
      RETURNING *
    `;
    values.push(id);
    const result = await pool.query(query, values);
    return result.rows[0];
  },

  // Delete bird listing
  async delete(id) {
    const query = 'DELETE FROM birds WHERE id = $1 RETURNING *';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  },

  // Get featured birds
  async getFeatured(limit = 8) {
    const query = `
      SELECT b.*, u.name as seller_name, u.verified as seller_verified
      FROM birds b
      JOIN users u ON b.seller_id = u.id
      WHERE b.available = TRUE
      ORDER BY b.created_at DESC
      LIMIT $1
    `;
    const result = await pool.query(query, [limit]);
    return result.rows;
  },

  // Get distinct breeds for filter
  async getBreeds() {
    const query = `SELECT DISTINCT breed FROM birds WHERE available = TRUE ORDER BY breed`;
    const result = await pool.query(query);
    return result.rows.map(r => r.breed);
  }
};

module.exports = BirdModel;
