const Category = require('../models/Category');
const Article = require('../models/Article');
const { ValidationError, NotFoundError, ConflictError } = require('../middlewares/errorHandler');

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

/**
 * Update category
 * PUT /api/categories/:id
 */
async function update(req, res, next) {
  try {
    const { id } = req.params;
    const { name } = req.body;

    // Validate input
    if (!name || typeof name !== 'string' || !name.trim()) {
      throw new ValidationError('Category name is required');
    }

    const trimmedName = name.trim();

    // Check if category exists
    const category = await Category.findById(id);
    if (!category) {
      throw new NotFoundError('Category not found');
    }

    // Check if name already exists (excluding current category)
    const existingCategory = await Category.findOne({
      name: trimmedName,
      _id: { $ne: id }
    });
    if (existingCategory) {
      throw new ConflictError('Category name already exists');
    }

    // Update category
    category.name = trimmedName;
    await category.save();

    res.json({
      success: true,
      data: category
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Delete category
 * DELETE /api/categories/:id
 */
async function deleteCategory(req, res, next) {
  try {
    const { id } = req.params;

    // Check if category exists
    const category = await Category.findById(id);
    if (!category) {
      throw new NotFoundError('Category not found');
    }

    // Check if there are associated articles
    const articleCount = await Article.countDocuments({ category: id });
    if (articleCount > 0) {
      throw new ConflictError(`Cannot delete category: ${articleCount} article(s) are associated with this category`);
    }

    // Delete the category
    await Category.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Category deleted successfully'
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAll,
  create,
  update,
  delete: deleteCategory
};
