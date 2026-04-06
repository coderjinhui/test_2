const express = require('express');
const router = express.Router();
const { login } = require('../controllers/authController');

/**
 * Auth Routes
 * Base path: /api/auth
 */

// POST /api/auth/login - Admin login
router.post('/login', login);

module.exports = router;
