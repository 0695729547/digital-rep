const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [300, 'Title cannot exceed 300 characters']
  },
  abstract: {
    type: String,
    required: [true, 'Abstract is required'],
    maxlength: [5000, 'Abstract cannot exceed 5000 characters']
  },
  authors: [{
    type: String,
    required: true,
    trim: true
  }],
  keywords: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  department: {
    type: String,
    required: [true, 'Department is required'],
    trim: true
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Category is required']
  },
  year: {
    type: Number,
    required: [true, 'Year is required'],
    min: [1990, 'Year must be 1990 or later'],
    max: [new Date().getFullYear() + 1, 'Year cannot be in the future']
  },
  fileUrl: {
    type: String,
    required: [true, 'File URL is required']
  },
  filePublicId: {
    type: String // For Cloudinary
  },
  fileSize: {
    type: Number // in bytes
  },
  fileName: {
    type: String
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  rejectionReason: {
    type: String
  },
  views: {
    type: Number,
    default: 0
  },
  downloads: {
    type: Number,
    default: 0
  },
  tags: [{
    type: String,
    trim: true
  }],
  language: {
    type: String,
    default: 'English'
  },
  institution: {
    type: String,
    default: 'CoICT - UDSM'
  },
  coverImage: {
    type: String
  },
  featured: {
    type: Boolean,
    default: false
  },
  version: {
    type: Number,
    default: 1
  },
  previousVersions: [{
    fileUrl: String,
    uploadedAt: { type: Date, default: Date.now },
    version: Number
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Text index for full-text search
documentSchema.index({
  title: 'text',
  abstract: 'text',
  keywords: 'text',
  authors: 'text',
  department: 'text',
  tags: 'text'
});

// Compound indexes for filtering
documentSchema.index({ status: 1, createdAt: -1 });
documentSchema.index({ department: 1, year: -1 });
documentSchema.index({ category: 1, status: 1 });
documentSchema.index({ uploadedBy: 1 });
documentSchema.index({ views: -1 });
documentSchema.index({ downloads: -1 });

// Virtual for bookmark count
documentSchema.virtual('bookmarkCount', {
  ref: 'Bookmark',
  localField: '_id',
  foreignField: 'document',
  count: true
});

module.exports = mongoose.model('Document', documentSchema);
