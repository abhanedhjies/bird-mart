// ============================================
// Bird Controller
// Handles bird listing CRUD operations
// ============================================

const BirdModel = require('../models/birdModel');

const BirdController = {
  // POST /birds/add
  async addBird(req, res) {
    try {
      const { name, breed, description, price, location, latitude, longitude } = req.body;
      const seller_id = req.user.id;

      // Validation
      if (!name || !breed || !price) {
        return res.status(400).json({ error: 'Name, breed, and price are required.' });
      }

      // Handle uploaded image
      let image = null;
      if (req.file) {
        image = `/uploads/${req.file.filename}`;
      }

      const bird = await BirdModel.create({
        name,
        breed,
        description,
        price: parseFloat(price),
        location,
        latitude: latitude ? parseFloat(latitude) : null,
        longitude: longitude ? parseFloat(longitude) : null,
        seller_id,
        image
      });

      res.status(201).json({
        message: 'Bird listing created successfully.',
        bird
      });
    } catch (error) {
      console.error('[Birds] Add error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  },

  // GET /birds/all
  async getAllBirds(req, res) {
    try {
      const { breed, location, search, sortByDistance, lat, lng, page, limit } = req.query;

      const birds = await BirdModel.getAll({
        breed,
        location,
        search,
        sortByDistance: sortByDistance === 'true',
        userLat: lat,
        userLng: lng,
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 20
      });

      const total = await BirdModel.getCount({ breed, location, search });

      res.json({
        birds,
        total,
        page: parseInt(page) || 1,
        totalPages: Math.ceil(total / (parseInt(limit) || 20))
      });
    } catch (error) {
      console.error('[Birds] Get all error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  },

  // GET /birds/featured
  async getFeaturedBirds(req, res) {
    try {
      const birds = await BirdModel.getFeatured(8);
      res.json({ birds });
    } catch (error) {
      console.error('[Birds] Featured error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  },

  // GET /birds/breeds
  async getBreeds(req, res) {
    try {
      const breeds = await BirdModel.getBreeds();
      res.json({ breeds });
    } catch (error) {
      console.error('[Birds] Breeds error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  },

  // GET /birds/:id
  async getBirdById(req, res) {
    try {
      const bird = await BirdModel.findById(req.params.id);
      if (!bird) {
        return res.status(404).json({ error: 'Bird not found.' });
      }
      res.json({ bird });
    } catch (error) {
      console.error('[Birds] Get by ID error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  },

  // GET /birds/seller/:sellerId
  async getSellerBirds(req, res) {
    try {
      const birds = await BirdModel.findBySeller(req.params.sellerId);
      res.json({ birds });
    } catch (error) {
      console.error('[Birds] Seller birds error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  },

  // PUT /birds/:id
  async updateBird(req, res) {
    try {
      const bird = await BirdModel.findById(req.params.id);
      if (!bird) {
        return res.status(404).json({ error: 'Bird not found.' });
      }

      // Only the seller or admin can update
      if (bird.seller_id !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Not authorized to update this listing.' });
      }

      const fields = {};
      const allowedFields = ['name', 'breed', 'description', 'price', 'location', 'latitude', 'longitude', 'available'];

      allowedFields.forEach(field => {
        if (req.body[field] !== undefined) {
          fields[field] = req.body[field];
        }
      });

      if (req.file) {
        fields.image = `/uploads/${req.file.filename}`;
      }

      const updatedBird = await BirdModel.update(req.params.id, fields);
      res.json({ message: 'Bird listing updated.', bird: updatedBird });
    } catch (error) {
      console.error('[Birds] Update error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  },

  // DELETE /birds/:id
  async deleteBird(req, res) {
    try {
      const bird = await BirdModel.findById(req.params.id);
      if (!bird) {
        return res.status(404).json({ error: 'Bird not found.' });
      }

      if (bird.seller_id !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Not authorized to delete this listing.' });
      }

      await BirdModel.delete(req.params.id);
      res.json({ message: 'Bird listing deleted.' });
    } catch (error) {
      console.error('[Birds] Delete error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  }
};

module.exports = BirdController;
