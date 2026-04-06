const express = require('express');
const router = express.Router();
const { create, getAll } = require('../controllers/categoryController');

/**
 * Category Routes
 * Base path: /api/categories
 */

// POST /api/categories - Create category
router.post('/', create);

// GET /api/categories - Get all categories
router.get('/', getAll);

module.exports = router;
