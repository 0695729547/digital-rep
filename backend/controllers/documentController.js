const asyncHandler = require('express-async-handler');
const path = require('path');
const fs = require('fs');
const Document = require('../models/Document');
const { Category, Bookmark, Analytics } = require('../models/index');
const User = require('../models/User');
const { uploadToCloudinary, deleteFromCloudinary } = require('../middleware/upload');

// Helper: build file URL
const getFileUrl = (req, filename) => {
  return `${req.protocol}://${req.get('host')}/uploads/${filename}`;
};

// Helper: notify user
const notifyUser = async (userId, message, type = 'info', documentId = null) => {
  try {
    await User.findByIdAndUpdate(userId, {
      $push: {
        notifications: {
          $each: [{ message, type, documentId }],
          $position: 0,
          $slice: 30
        }
      }
    });
  } catch (err) {
    console.error('Notification error:', err.message);
  }
};

// @desc    Upload document
// @route   POST /api/documents
// @access  Private
exports.uploadDocument = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'Please upload a PDF file' });
  }

  const { title, abstract, authors, keywords, department, category, year, tags, language } = req.body;

  // Check for duplicate title
  const duplicate = await Document.findOne({
    title: { $regex: new RegExp(`^${title.trim()}$`, 'i') },
    status: { $in: ['pending', 'approved'] }
  });

  if (duplicate) {
    // Remove uploaded file
    fs.unlink(req.file.path, () => {});
    return res.status(400).json({
      success: false,
      message: 'A document with a similar title already exists',
      duplicate: { id: duplicate._id, title: duplicate.title }
    });
  }

  // Validate category
  const categoryDoc = await Category.findById(category);
  if (!categoryDoc) {
    fs.unlink(req.file.path, () => {});
    return res.status(400).json({ success: false, message: 'Invalid category' });
  }

  let fileUrl = getFileUrl(req, req.file.filename);
  let filePublicId = null;

  // Upload to Cloudinary if configured
  if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY) {
    try {
      const cloudResult = await uploadToCloudinary(req.file.path);
      fileUrl = cloudResult.url;
      filePublicId = cloudResult.publicId;
    } catch (err) {
      console.error('Cloudinary upload failed, using local storage:', err.message);
    }
  }

  const parsedAuthors = Array.isArray(authors) ? authors : authors.split(',').map(a => a.trim());
  const parsedKeywords = Array.isArray(keywords) ? keywords : keywords.split(',').map(k => k.trim().toLowerCase());
  const parsedTags = tags ? (Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim())) : [];

  const document = await Document.create({
    title: title.trim(),
    abstract,
    authors: parsedAuthors,
    keywords: parsedKeywords,
    department,
    category,
    year: parseInt(year),
    tags: parsedTags,
    language: language || 'English',
    fileUrl,
    filePublicId,
    fileSize: req.file.size,
    fileName: req.file.originalname,
    uploadedBy: req.user._id,
    status: req.user.role === 'admin' ? 'approved' : 'pending'
  });

  await document.populate(['category', 'uploadedBy']);

  // Notify admins about new submission
  const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
  for (const admin of admins) {
    await notifyUser(admin._id, `New document submitted: "${title}"`, 'info', document._id);
  }

  res.status(201).json({ success: true, document, message: 'Document uploaded successfully. Awaiting approval.' });
});

// @desc    Get all approved documents (with search & filters)
// @route   GET /api/documents
// @access  Public
exports.getDocuments = asyncHandler(async (req, res) => {
  const {
    search, department, category, year, author, keyword,
    sort = '-createdAt', page = 1, limit = 12, status
  } = req.query;

  const query = {};

  // Only approved for public, all for admin
  if (!req.user || req.user.role !== 'admin') {
    query.status = 'approved';
  } else if (status) {
    query.status = status;
  }

  // Full text search
  if (search) {
    query.$text = { $search: search };
  }

  // Filters
  if (department) query.department = { $regex: department, $options: 'i' };
  if (category) query.category = category;
  if (year) query.year = parseInt(year);
  if (author) query.authors = { $regex: author, $options: 'i' };
  if (keyword) query.keywords = { $in: [keyword.toLowerCase()] };

  const skip = (parseInt(page) - 1) * parseInt(limit);

  // Sort options
  const sortOptions = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    views: { views: -1 },
    downloads: { downloads: -1 },
    title: { title: 1 },
    year: { year: -1 }
  };
  const sortQuery = sortOptions[sort] || { createdAt: -1 };

  const [documents, total] = await Promise.all([
    Document.find(query)
      .populate('category', 'name color icon slug')
      .populate('uploadedBy', 'name email department')
      .sort(sortQuery)
      .skip(skip)
      .limit(parseInt(limit))
      .lean(),
    Document.countDocuments(query)
  ]);

  res.json({
    success: true,
    documents,
    pagination: {
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      limit: parseInt(limit)
    }
  });
});

// @desc    Get single document
// @route   GET /api/documents/:id
// @access  Public
exports.getDocument = asyncHandler(async (req, res) => {
  const document = await Document.findById(req.params.id)
    .populate('category', 'name color icon slug')
    .populate('uploadedBy', 'name email department avatar');

  if (!document) {
    return res.status(404).json({ success: false, message: 'Document not found' });
  }

  if (document.status !== 'approved' && (!req.user || (req.user.role !== 'admin' && document.uploadedBy._id.toString() !== req.user._id.toString()))) {
    return res.status(403).json({ success: false, message: 'Document not available' });
  }

  // Increment views
  await Document.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });

  // Track analytics
  await Analytics.create({
    document: document._id,
    user: req.user?._id,
    action: 'view',
    ipAddress: req.ip,
    userAgent: req.headers['user-agent']
  });

  // Add to user history
  if (req.user) {
    await req.user.addToHistory(document._id);
  }

  // Get related documents
  const related = await Document.find({
    _id: { $ne: document._id },
    status: 'approved',
    $or: [
      { keywords: { $in: document.keywords } },
      { category: document.category._id },
      { department: document.department }
    ]
  })
    .populate('category', 'name color icon')
    .select('title authors year views downloads category department')
    .limit(5)
    .lean();

  // Check if bookmarked
  let isBookmarked = false;
  if (req.user) {
    const bookmark = await Bookmark.findOne({ user: req.user._id, document: document._id });
    isBookmarked = !!bookmark;
  }

  res.json({ success: true, document: { ...document.toJSON(), views: document.views + 1 }, related, isBookmarked });
});

// @desc    Track download
// @route   POST /api/documents/:id/download
// @access  Public
exports.trackDownload = asyncHandler(async (req, res) => {
  const document = await Document.findById(req.params.id);

  if (!document || document.status !== 'approved') {
    return res.status(404).json({ success: false, message: 'Document not found' });
  }

  await Document.findByIdAndUpdate(req.params.id, { $inc: { downloads: 1 } });

  await Analytics.create({
    document: document._id,
    user: req.user?._id,
    action: 'download',
    ipAddress: req.ip
  });

  res.json({ success: true, fileUrl: document.fileUrl });
});

// @desc    Update document (admin or owner)
// @route   PUT /api/documents/:id
// @access  Private
exports.updateDocument = asyncHandler(async (req, res) => {
  let document = await Document.findById(req.params.id);

  if (!document) {
    return res.status(404).json({ success: false, message: 'Document not found' });
  }

  // Only admin or owner can update
  if (req.user.role !== 'admin' && document.uploadedBy.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  const { title, abstract, authors, keywords, department, category, year, tags } = req.body;

  const updateData = {};
  if (title) updateData.title = title;
  if (abstract) updateData.abstract = abstract;
  if (authors) updateData.authors = Array.isArray(authors) ? authors : authors.split(',').map(a => a.trim());
  if (keywords) updateData.keywords = Array.isArray(keywords) ? keywords : keywords.split(',').map(k => k.trim());
  if (department) updateData.department = department;
  if (category) updateData.category = category;
  if (year) updateData.year = parseInt(year);
  if (tags) updateData.tags = Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim());

  document = await Document.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true })
    .populate('category uploadedBy');

  res.json({ success: true, document });
});

// @desc    Delete document
// @route   DELETE /api/documents/:id
// @access  Private (admin or owner)
exports.deleteDocument = asyncHandler(async (req, res) => {
  const document = await Document.findById(req.params.id);

  if (!document) {
    return res.status(404).json({ success: false, message: 'Document not found' });
  }

  if (req.user.role !== 'admin' && document.uploadedBy.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  // Delete from Cloudinary if stored there
  if (document.filePublicId) {
    await deleteFromCloudinary(document.filePublicId);
  }

  await document.deleteOne();

  // Remove bookmarks
  const { Bookmark } = require('../models/index');
  await Bookmark.deleteMany({ document: req.params.id });

  res.json({ success: true, message: 'Document deleted successfully' });
});

// @desc    Get user's uploaded documents
// @route   GET /api/documents/my-uploads
// @access  Private
exports.getMyUploads = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status } = req.query;
  const query = { uploadedBy: req.user._id };
  if (status) query.status = status;

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [documents, total] = await Promise.all([
    Document.find(query)
      .populate('category', 'name color icon')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    Document.countDocuments(query)
  ]);

  res.json({
    success: true,
    documents,
    pagination: { total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) }
  });
});

// @desc    Get recommendations for user
// @route   GET /api/documents/recommendations
// @access  Private
exports.getRecommendations = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('viewHistory.document', 'keywords category department');

  const recentDocs = user.viewHistory.slice(0, 10).map(h => h.document).filter(Boolean);

  // Gather keywords and categories from user's history
  const interestKeywords = [...new Set(recentDocs.flatMap(d => d.keywords || []))].slice(0, 20);
  const interestCategories = [...new Set(recentDocs.map(d => d.category).filter(Boolean))];
  const interestDepartments = [...new Set(recentDocs.map(d => d.department).filter(Boolean))];

  const viewedIds = user.viewHistory.map(h => h.document?._id).filter(Boolean);

  let recommendations = [];

  if (interestKeywords.length > 0 || interestCategories.length > 0) {
    recommendations = await Document.find({
      _id: { $nin: viewedIds },
      status: 'approved',
      $or: [
        { keywords: { $in: interestKeywords } },
        { category: { $in: interestCategories } },
        { department: { $in: interestDepartments } }
      ]
    })
      .populate('category', 'name color icon')
      .sort({ views: -1, createdAt: -1 })
      .limit(8)
      .lean();
  }

  // Fallback to popular documents
  if (recommendations.length < 4) {
    const popular = await Document.find({
      _id: { $nin: [...viewedIds, ...recommendations.map(r => r._id)] },
      status: 'approved'
    })
      .populate('category', 'name color icon')
      .sort({ views: -1, downloads: -1 })
      .limit(8 - recommendations.length)
      .lean();

    recommendations = [...recommendations, ...popular];
  }

  res.json({ success: true, recommendations });
});

// @desc    Get trending documents
// @route   GET /api/documents/trending
// @access  Public
exports.getTrending = asyncHandler(async (req, res) => {
  const documents = await Document.find({ status: 'approved' })
    .populate('category', 'name color icon')
    .sort({ views: -1, downloads: -1, createdAt: -1 })
    .limit(6)
    .lean();

  res.json({ success: true, documents });
});
