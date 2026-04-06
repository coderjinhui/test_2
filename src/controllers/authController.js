const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const { AuthenticationError, ValidationError } = require('../middlewares/errorHandler');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

/**
 * Login controller
 * POST /api/auth/login
 */
async function login(req, res, next) {
  try {
    const { username, password } = req.body;

    // Validate input
    if (!username || !password) {
      throw new ValidationError('Username and password are required');
    }

    // Find admin by username
    const admin = await Admin.findOne({ username });
    if (!admin) {
      throw new AuthenticationError('Invalid credentials');
    }

    // Compare password
    const isPasswordValid = await admin.comparePassword(password);
    if (!isPasswordValid) {
      throw new AuthenticationError('Invalid credentials');
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: admin._id, username: admin.username },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    // Send response
    res.status(200).json({
      success: true,
      data: {
        token,
        admin: admin.toJSON()
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get current admin profile
 * GET /api/auth/me
 */
async function getProfile(req, res, next) {
  try {
    const admin = await Admin.findById(req.admin.id);
    if (!admin) {
      throw new AuthenticationError('Admin not found');
    }

    res.json({
      success: true,
      data: admin.toJSON()
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  login,
  getProfile
};
