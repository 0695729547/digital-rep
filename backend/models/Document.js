const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  title: { type: String, required: [true,'Title is required'], trim: true, maxlength: [300,'Max 300 chars'] },
  abstract: { type: String, required: [true,'Abstract is required'], maxlength: [5000,'Max 5000 chars'] },
  authors: [{ type: String, required: true, trim: true }],
  keywords: [{ type: String, trim: true, lowercase: true }],
  department: { type: String, required: [true,'Department is required'], trim: true },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  year: { type: Number, required: true, min: 1990, max: new Date().getFullYear() + 1 },

  // Degree level filter
  degreeLevel: {
    type: String,
    enum: ['bachelor', 'master', 'phd', 'diploma', 'certificate', 'other'],
    default: 'bachelor'
  },

  // File info — supports PDF, DOCX, PPTX, etc.
  fileUrl:      { type: String, required: true },
  filePublicId: { type: String },
  fileSize:     { type: Number },
  fileName:     { type: String },
  fileType:     { type: String, default: 'application/pdf' }, // mime type

  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  status: { type: String, enum: ['pending','approved','rejected','hidden'], default: 'pending' },
  rejectionReason: { type: String },
  hiddenByAuthor: { type: Boolean, default: false },

  views:     { type: Number, default: 0 },
  downloads: { type: Number, default: 0 },

  tags:     [{ type: String, trim: true }],
  language: { type: String, default: 'English' },
  institution: { type: String, default: 'CoICT - UDSM' },
  supervisor: { type: String, trim: true },        // for theses
  pages:      { type: Number },
  featured:   { type: Boolean, default: false },
  version:    { type: Number, default: 1 },
  previousVersions: [{
    fileUrl: String, uploadedAt: { type: Date, default: Date.now }, version: Number
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Full-text index
documentSchema.index({
  title: 'text', abstract: 'text', keywords: 'text',
  authors: 'text', department: 'text', tags: 'text', supervisor: 'text'
});

// Compound indexes
documentSchema.index({ status: 1, createdAt: -1 });
documentSchema.index({ department: 1, year: -1 });
documentSchema.index({ category: 1, status: 1 });
documentSchema.index({ degreeLevel: 1, status: 1 });
documentSchema.index({ uploadedBy: 1 });
documentSchema.index({ views: -1 });
documentSchema.index({ downloads: -1 });

module.exports = mongoose.model('Document', documentSchema);
