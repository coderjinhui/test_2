const express = require('express');
const router = express.Router();
const { create } = require('../controllers/categoryController');

/**
 * Category Routes
 * Base path: /api/categories
 */

// POST /api/categories - Create category
router.post('/', create);

module.exports = router;
