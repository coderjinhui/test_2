const mongoose = require('mongoose');

const articleSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Article title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  content: {
    type: String,
    required: [true, 'Article content is required']
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Category is required'],
    index: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update updatedAt on save
articleSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Update updatedAt on findOneAndUpdate
articleSchema.pre('findOneAndUpdate', function(next) {
  this.set({ updatedAt: new Date() });
  next();
});

// Static method to find articles with populated category
articleSchema.statics.findWithCategory = function(query = {}) {
  return this.find(query).populate('category', 'name');
};

// Static method to find one article with populated category
articleSchema.statics.findByIdWithCategory = function(id) {
  return this.findById(id).populate('category', 'name');
};

const Article = mongoose.model('Article', articleSchema);

module.exports = Article;
