// ============================================
// BirdMart Backend Server
// Bird Breeder Marketplace API
// ============================================

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const pool = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorHandler');

// Import routes
const authRoutes = require('./routes/authRoutes');
const birdRoutes = require('./routes/birdRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// ============================================
// Middleware
// ============================================

// CORS configuration
app.use(cors({
  origin: ['http://localhost:4200', 'http://frontend:4200'],
  credentials: true
}));

// Parse JSON bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded images statically
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// ============================================
// API Routes
// ============================================

app.use('/auth', authRoutes);
app.use('/birds', birdRoutes);
app.use('/cart', cartRoutes);
app.use('/orders', orderRoutes);
app.use('/admin', adminRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'BirdMart API is running', timestamp: new Date() });
});

// API info
app.get('/', (req, res) => {
  res.json({
    name: 'BirdMart API',
    version: '1.0.0',
    description: 'Bird Breeder Marketplace Backend',
    endpoints: {
      auth: '/auth (register, login, profile)',
      birds: '/birds (add, all, featured, breeds, :id)',
      cart: '/cart (add, :userId, remove)',
      orders: '/orders (create, :userId)',
      admin: '/admin (users, breeders, verify, orders)'
    }
  });
});

// ============================================
// Error Handling
// ============================================

app.use(notFound);
app.use(errorHandler);

// ============================================
// Database Initialization & Server Start
// ============================================

const initDatabase = async () => {
  try {
    const schemaPath = path.join(__dirname, 'database', 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    await pool.query(schema);
    console.log('[DB] Database schema initialized successfully');
  } catch (error) {
    console.error('[DB] Error initializing database:', error.message);
    // Don't exit — schema may already exist
  }
};

const startServer = async () => {
  // Initialize database
  await initDatabase();

  // Start listening
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`\n========================================`);
    console.log(`  BirdMart API Server`);
    console.log(`  Running on: http://localhost:${PORT}`);
    console.log(`  Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`========================================\n`);
  });
};

startServer();

module.exports = app;
