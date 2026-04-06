const express = require('express');
const router = express.Router();
const { login, getProfile } = require('../controllers/authController');
const { authenticate } = require('../middlewares/authMiddleware');

/**
 * Auth Routes
 * Base path: /api/auth
 */

// POST /api/auth/login - Admin login
router.post('/login', login);

// GET /api/auth/me - Get current admin profile (protected)
router.get('/me', authenticate, getProfile);

module.exports = router;
