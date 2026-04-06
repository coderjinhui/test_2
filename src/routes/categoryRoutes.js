const express = require('express');
const router = express.Router();
const { create, getAll, update, delete: deleteCategory } = require('../controllers/categoryController');

/**
 * Category Routes
 * Base path: /api/categories
 */

// POST /api/categories - Create category
router.post('/', create);

// GET /api/categories - Get all categories
router.get('/', getAll);

// PUT /api/categories/:id - Update category
router.put('/:id', update);

// DELETE /api/categories/:id - Delete category
router.delete('/:id', deleteCategory);

module.exports = router;
