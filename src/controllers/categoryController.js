const Category = require('../models/Category');
const { ValidationError } = require('../middlewares/errorHandler');

/**
 * Get all categories
 * GET /api/categories
 */
async function getAll(req, res, next) {
  try {
    const categories = await Category.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Create category
 * POST /api/categories
 */
async function create(req, res, next) {
  try {
    const { name } = req.body;

    // Validate input
    if (!name || typeof name !== 'string' || !name.trim()) {
      throw new ValidationError('Category name is required');
    }

    // Create category
    const category = await Category.create({ name: name.trim() });

    res.status(201).json({
      success: true,
      data: category
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAll,
  create
};
