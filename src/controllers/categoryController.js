const Category = require('../models/Category');
const { ValidationError } = require('../middlewares/errorHandler');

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
  create
};
