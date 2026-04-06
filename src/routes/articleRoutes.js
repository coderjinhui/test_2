const express = require('express');
const router = express.Router();
const { getAll, getOne, create, update, delete: deleteArticle } = require('../controllers/articleController');
const { authenticate } = require('../middlewares/authMiddleware');

/**
 * Article Routes
 * Base path: /api/articles
 */

// GET /api/articles - Get all articles (public)
router.get('/', getAll);

// GET /api/articles/:id - Get single article (public)
router.get('/:id', getOne);

// POST /api/articles - Create article (protected)
router.post('/', authenticate, create);

// PUT /api/articles/:id - Update article (protected)
router.put('/:id', authenticate, update);

// DELETE /api/articles/:id - Delete article (protected)
router.delete('/:id', authenticate, deleteArticle);

module.exports = router;
