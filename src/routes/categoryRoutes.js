const express = require('express');
const router = express.Router();
const { create, getAll, update, delete: deleteCategory } = require('../controllers/categoryController');
const { authenticate } = require('../middlewares/authMiddleware');

/**
 * Category Routes
 * Base path: /api/categories
 */

// GET /api/categories - Get all categories (public)
router.get('/', getAll);

// POST /api/categories - Create category (protected)
router.post('/', authenticate, create);

// PUT /api/categories/:id - Update category (protected)
router.put('/:id', authenticate, update);

// DELETE /api/categories/:id - Delete category (protected)
router.delete('/:id', authenticate, deleteCategory);

module.exports = router;
