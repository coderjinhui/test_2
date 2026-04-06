const Article = require('../models/Article');
const Category = require('../models/Category');
const { ValidationError, NotFoundError } = require('../middlewares/errorHandler');

/**
 * Get all articles
 * GET /api/articles
 */
async function getAll(req, res, next) {
  try {
    const { category } = req.query;
    const query = category ? { category } : {};

    const articles = await Article.findWithCategory(query);
    articles.sort((a, b) => b.createdAt - a.createdAt);

    res.json({
      success: true,
      data: articles
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get single article
 * GET /api/articles/:id
 */
async function getOne(req, res, next) {
  try {
    const { id } = req.params;

    const article = await Article.findByIdWithCategory(id);
    if (!article) {
      throw new NotFoundError('Article not found');
    }

    res.json({
      success: true,
      data: article
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Create article
 * POST /api/articles
 */
async function create(req, res, next) {
  try {
    const { title, content, category } = req.body;

    // Validate input
    if (!title || typeof title !== 'string' || !title.trim()) {
      throw new ValidationError('Article title is required');
    }
    if (!content || typeof content !== 'string' || !content.trim()) {
      throw new ValidationError('Article content is required');
    }
    if (!category) {
      throw new ValidationError('Category is required');
    }

    // Check if category exists
    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      throw new NotFoundError('Category not found');
    }

    // Create article
    const article = await Article.create({
      title: title.trim(),
      content: content.trim(),
      category
    });

    // Populate category for response
    await article.populate('category', 'name');

    res.status(201).json({
      success: true,
      data: article
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Update article
 * PUT /api/articles/:id
 */
async function update(req, res, next) {
  try {
    const { id } = req.params;
    const { title, content, category } = req.body;

    // Check if article exists
    const article = await Article.findById(id);
    if (!article) {
      throw new NotFoundError('Article not found');
    }

    // Validate and update fields
    if (title !== undefined) {
      if (typeof title !== 'string' || !title.trim()) {
        throw new ValidationError('Article title cannot be empty');
      }
      article.title = title.trim();
    }

    if (content !== undefined) {
      if (typeof content !== 'string' || !content.trim()) {
        throw new ValidationError('Article content cannot be empty');
      }
      article.content = content.trim();
    }

    if (category !== undefined) {
      const categoryExists = await Category.findById(category);
      if (!categoryExists) {
        throw new NotFoundError('Category not found');
      }
      article.category = category;
    }

    await article.save();
    await article.populate('category', 'name');

    res.json({
      success: true,
      data: article
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Delete article
 * DELETE /api/articles/:id
 */
async function deleteArticle(req, res, next) {
  try {
    const { id } = req.params;

    const article = await Article.findById(id);
    if (!article) {
      throw new NotFoundError('Article not found');
    }

    await Article.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Article deleted successfully'
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAll,
  getOne,
  create,
  update,
  delete: deleteArticle
};
