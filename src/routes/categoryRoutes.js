const express = require('express');
const router = express.Router();
const { create, getAll, update } = require('../controllers/categoryController');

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

module.exports = router;
