const mongoose = require('mongoose');

// ─── Category Model ───────────────────────────────────────────────────────────
const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Category name is required'],
    unique: true,
    trim: true
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  icon: {
    type: String,
    default: '📄'
  },
  color: {
    type: String,
    default: '#6366f1'
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

categorySchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = this.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
  }
  next();
});

const Category = mongoose.model('Category', categorySchema);

// ─── Bookmark Model ───────────────────────────────────────────────────────────
const bookmarkSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  document: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
    required: true
  },
  note: {
    type: String,
    maxlength: [500, 'Note cannot exceed 500 characters']
  }
}, { timestamps: true });

bookmarkSchema.index({ user: 1, document: 1 }, { unique: true });
const Bookmark = mongoose.model('Bookmark', bookmarkSchema);

// ─── Analytics Model ──────────────────────────────────────────────────────────
const analyticsSchema = new mongoose.Schema({
  document: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  action: {
    type: String,
    enum: ['view', 'download', 'search', 'bookmark'],
    required: true
  },
  ipAddress: String,
  userAgent: String,
  searchQuery: String,
  metadata: mongoose.Schema.Types.Mixed
}, { timestamps: true });

analyticsSchema.index({ document: 1, action: 1 });
analyticsSchema.index({ createdAt: -1 });
analyticsSchema.index({ user: 1, action: 1 });

const Analytics = mongoose.model('Analytics', analyticsSchema);

module.exports = { Category, Bookmark, Analytics };
