const asyncHandler = require('express-async-handler');
const path = require('path');
const fs   = require('fs');
const Document = require('../models/Document');
const { Category, Bookmark, Analytics } = require('../models/index');
const User = require('../models/User');
const { uploadToCloudinary, deleteFromCloudinary } = require('../middleware/upload');

const getFileUrl = (req, filename) =>
  `${req.protocol}://${req.get('host')}/uploads/${filename}`;

const notifyUser = async (userId, message, type = 'info', documentId = null) => {
  try {
    await User.findByIdAndUpdate(userId, {
      $push: { notifications: { $each: [{ message, type, documentId }], $position: 0, $slice: 30 } }
    });
  } catch (err) { console.error('Notify error:', err.message); }
};

// @desc  Upload document
// @route POST /api/documents
// @access Private
exports.uploadDocument = asyncHandler(async (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: 'Please upload a file' });

  const { title, abstract, authors, keywords, department, category,
          year, tags, language, degreeLevel, supervisor, pages } = req.body;

  // Duplicate title check
  const dup = await Document.findOne({
    title: { $regex: new RegExp(`^${title.trim().replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}$`, 'i') },
    status: { $in: ['pending','approved'] }
  });
  if (dup) {
    fs.unlink(req.file.path, () => {});
    return res.status(400).json({
      success: false,
      message: 'A document with a very similar title already exists',
      duplicate: { id: dup._id, title: dup.title }
    });
  }

  const catDoc = await Category.findById(category);
  if (!catDoc) {
    fs.unlink(req.file.path, () => {});
    return res.status(400).json({ success: false, message: 'Invalid category' });
  }

  let fileUrl = getFileUrl(req, req.file.filename);
  let filePublicId = null;

  // Upload to Cloudinary if configured
  if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY) {
    try {
      const cloud = await uploadToCloudinary(req.file.path, req.file.originalname);
      fileUrl      = cloud.url;
      filePublicId = cloud.publicId;
    } catch (err) {
      console.error('Cloudinary failed, using local storage:', err.message);
    }
  }

  const parseArr = (val) => Array.isArray(val) ? val : (val || '').split(',').map(s => s.trim()).filter(Boolean);

  const document = await Document.create({
    title: title.trim(),
    abstract,
    authors:     parseArr(authors),
    keywords:    parseArr(keywords).map(k => k.toLowerCase()),
    department,
    category,
    year:        parseInt(year),
    degreeLevel: degreeLevel || 'bachelor',
    tags:        parseArr(tags),
    language:    language || 'English',
    supervisor:  supervisor || '',
    pages:       pages ? parseInt(pages) : undefined,
    fileUrl,
    filePublicId,
    fileSize:    req.file.size,
    fileName:    req.file.originalname,
    fileType:    req.file.mimetype,
    uploadedBy:  req.user._id,
    status:      req.user.role === 'admin' ? 'approved' : 'pending'
  });

  await document.populate(['category', 'uploadedBy']);

  // Notify admins
  const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
  for (const a of admins) {
    await notifyUser(a._id, `New submission: "${title.trim()}" — awaiting your approval`, 'info', document._id);
  }

  // Notify lecturers in same dept
  const lecturers = await User.find({ role: 'lecturer', department, isActive: true }).select('_id');
  for (const l of lecturers) {
    await notifyUser(l._id, `New submission in your dept: "${title.trim()}"`, 'info', document._id);
  }

  res.status(201).json({ success: true, document, message: 'Uploaded successfully. Awaiting approval.' });
});

// @desc  Get all documents (with advanced filtering)
// @route GET /api/documents
// @access Public
exports.getDocuments = asyncHandler(async (req, res) => {
  const {
    search, department, category, year, author, keyword, degreeLevel,
    fileType, language, supervisor, minYear, maxYear, featured,
    sort = 'newest', page = 1, limit = 12, status
  } = req.query;

  const query = {};

  if (!req.user || req.user.role !== 'admin') {
    query.status = 'approved';
    query.hiddenByAuthor = { $ne: true };
  } else if (status) {
    query.status = status;
  }

  if (search)      query.$text        = { $search: search };
  if (department)  query.department   = { $regex: department, $options: 'i' };
  if (category)    query.category     = category;
  if (year)        query.year         = parseInt(year);
  if (minYear)     query.year         = { ...query.year, $gte: parseInt(minYear) };
  if (maxYear)     query.year         = { ...query.year, $lte: parseInt(maxYear) };
  if (author)      query.authors      = { $regex: author, $options: 'i' };
  if (keyword)     query.keywords     = { $in: [keyword.toLowerCase()] };
  if (degreeLevel) query.degreeLevel  = degreeLevel;
  if (language)    query.language     = language;
  if (supervisor)  query.supervisor   = { $regex: supervisor, $options: 'i' };
  if (featured)    query.featured     = true;
  if (fileType)    query.fileType     = { $regex: fileType, $options: 'i' };

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const sortMap = {
    newest:    { createdAt: -1 },
    oldest:    { createdAt: 1  },
    views:     { views: -1     },
    downloads: { downloads: -1 },
    title:     { title: 1      },
    year:      { year: -1      }
  };

  const [documents, total] = await Promise.all([
    Document.find(query)
      .populate('category', 'name color icon slug')
      .populate('uploadedBy', 'name email department')
      .sort(sortMap[sort] || { createdAt: -1 })
      .skip(skip).limit(parseInt(limit)).lean(),
    Document.countDocuments(query)
  ]);

  res.json({
    success: true, documents,
    pagination: {
      total, page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      limit: parseInt(limit)
    }
  });
});

// @desc  Get single document
// @route GET /api/documents/:id
// @access Public
exports.getDocument = asyncHandler(async (req, res) => {
  const document = await Document.findById(req.params.id)
    .populate('category', 'name color icon slug')
    .populate('uploadedBy', 'name email department avatar');

  if (!document) return res.status(404).json({ success: false, message: 'Document not found' });

  const isOwner = req.user && document.uploadedBy._id.toString() === req.user._id.toString();
  const isAdmin = req.user && req.user.role === 'admin';
  const isLecturer = req.user && req.user.role === 'lecturer';

  if (document.status !== 'approved' && !isOwner && !isAdmin) {
    return res.status(403).json({ success: false, message: 'Document not available' });
  }
  if (document.hiddenByAuthor && !isOwner && !isAdmin) {
    return res.status(403).json({ success: false, message: 'Document is hidden by the author' });
  }

  // Increment views
  await Document.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });
  await Analytics.create({ document: document._id, user: req.user?._id, action: 'view', ipAddress: req.ip, userAgent: req.headers['user-agent'] });
  if (req.user) await req.user.addToHistory(document._id);

  // Related documents
  const related = await Document.find({
    _id: { $ne: document._id }, status: 'approved', hiddenByAuthor: { $ne: true },
    $or: [
      { keywords: { $in: document.keywords } },
      { category: document.category._id },
      { department: document.department },
      { degreeLevel: document.degreeLevel }
    ]
  }).populate('category','name color icon').select('title authors year views downloads category department degreeLevel').limit(6).lean();

  let isBookmarked = false;
  if (req.user) {
    const bm = await Bookmark.findOne({ user: req.user._id, document: document._id });
    isBookmarked = !!bm;
  }

  res.json({ success: true, document: { ...document.toJSON(), views: document.views + 1 }, related, isBookmarked });
});

// @desc  Track download
// @route POST /api/documents/:id/download
// @access Public
exports.trackDownload = asyncHandler(async (req, res) => {
  const document = await Document.findById(req.params.id);
  if (!document || (document.status !== 'approved' && !(req.user && document.uploadedBy.toString() === req.user._id.toString()))) {
    return res.status(404).json({ success: false, message: 'Document not found' });
  }
  await Document.findByIdAndUpdate(req.params.id, { $inc: { downloads: 1 } });
  await Analytics.create({ document: document._id, user: req.user?._id, action: 'download', ipAddress: req.ip });
  res.json({ success: true, fileUrl: document.fileUrl, fileName: document.fileName, fileType: document.fileType });
});

// @desc  Update document (owner or admin/lecturer in same dept)
// @route PUT /api/documents/:id
// @access Private
exports.updateDocument = asyncHandler(async (req, res) => {
  let document = await Document.findById(req.params.id);
  if (!document) return res.status(404).json({ success: false, message: 'Document not found' });

  const isOwner    = document.uploadedBy.toString() === req.user._id.toString();
  const isAdmin    = req.user.role === 'admin';
  const isLecturer = req.user.role === 'lecturer' && req.user.department === document.department;

  if (!isOwner && !isAdmin && !isLecturer) {
    return res.status(403).json({ success: false, message: 'Not authorized to edit this document' });
  }

  const allowed = ['title','abstract','authors','keywords','department','category','year','tags','language','degreeLevel','supervisor','pages'];
  const update = {};
  allowed.forEach(k => { if (req.body[k] !== undefined) update[k] = req.body[k]; });

  if (update.authors  && !Array.isArray(update.authors))  update.authors  = update.authors.split(',').map(s=>s.trim());
  if (update.keywords && !Array.isArray(update.keywords)) update.keywords = update.keywords.split(',').map(s=>s.trim().toLowerCase());
  if (update.tags     && !Array.isArray(update.tags))     update.tags     = update.tags.split(',').map(s=>s.trim());

  document = await Document.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true }).populate('category uploadedBy');
  res.json({ success: true, document });
});

// @desc  Hide/unhide own document
// @route PATCH /api/documents/:id/hide
// @access Private
exports.toggleHide = asyncHandler(async (req, res) => {
  const document = await Document.findById(req.params.id);
  if (!document) return res.status(404).json({ success: false, message: 'Not found' });

  const isOwner = document.uploadedBy.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) return res.status(403).json({ success: false, message: 'Not authorized' });

  const newHidden = !document.hiddenByAuthor;
  await Document.findByIdAndUpdate(req.params.id, { hiddenByAuthor: newHidden });
  res.json({ success: true, hidden: newHidden, message: newHidden ? 'Document hidden from public' : 'Document is now visible' });
});

// @desc  Delete document
// @route DELETE /api/documents/:id
// @access Private
exports.deleteDocument = asyncHandler(async (req, res) => {
  const document = await Document.findById(req.params.id);
  if (!document) return res.status(404).json({ success: false, message: 'Not found' });

  const isOwner    = document.uploadedBy.toString() === req.user._id.toString();
  const isAdmin    = req.user.role === 'admin';
  const isLecturer = req.user.role === 'lecturer' && req.user.department === document.department;

  if (!isOwner && !isAdmin && !isLecturer) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  if (document.filePublicId) await deleteFromCloudinary(document.filePublicId);
  else {
    const localPath = path.join(__dirname, '../uploads', path.basename(document.fileUrl));
    if (fs.existsSync(localPath)) fs.unlink(localPath, () => {});
  }

  await document.deleteOne();
  await Bookmark.deleteMany({ document: req.params.id });
  res.json({ success: true, message: 'Document deleted successfully' });
});

// @desc  Get my uploads
// @route GET /api/documents/my-uploads
// @access Private
exports.getMyUploads = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status } = req.query;
  const query = { uploadedBy: req.user._id };
  if (status) query.status = status;
  const skip = (parseInt(page)-1) * parseInt(limit);
  const [documents, total] = await Promise.all([
    Document.find(query).populate('category','name color icon').sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
    Document.countDocuments(query)
  ]);
  res.json({ success: true, documents, pagination: { total, page: parseInt(page), pages: Math.ceil(total/parseInt(limit)) } });
});

// @desc  Get recommendations
// @route GET /api/documents/recommendations
// @access Private
exports.getRecommendations = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('viewHistory.document','keywords category department degreeLevel');
  const recent = user.viewHistory.slice(0,15).map(h=>h.document).filter(Boolean);
  const keywords  = [...new Set(recent.flatMap(d=>d.keywords||[]))].slice(0,25);
  const cats      = [...new Set(recent.map(d=>d.category).filter(Boolean))];
  const depts     = [...new Set(recent.map(d=>d.department).filter(Boolean))];
  const levels    = [...new Set(recent.map(d=>d.degreeLevel).filter(Boolean))];
  const viewedIds = user.viewHistory.map(h=>h.document?._id).filter(Boolean);

  let recs = [];
  if (keywords.length || cats.length) {
    recs = await Document.find({
      _id: { $nin: viewedIds }, status: 'approved', hiddenByAuthor: { $ne: true },
      $or: [
        { keywords: { $in: keywords } },
        { category: { $in: cats } },
        { department: { $in: depts } },
        { degreeLevel: { $in: levels } }
      ]
    }).populate('category','name color icon').sort({ views: -1 }).limit(9).lean();
  }

  if (recs.length < 6) {
    const popular = await Document.find({
      _id: { $nin: [...viewedIds, ...recs.map(r=>r._id)] },
      status: 'approved', hiddenByAuthor: { $ne: true }
    }).populate('category','name color icon').sort({ views: -1, downloads: -1 }).limit(9-recs.length).lean();
    recs = [...recs, ...popular];
  }

  res.json({ success: true, recommendations: recs });
});

// @desc  Trending
// @route GET /api/documents/trending
// @access Public
exports.getTrending = asyncHandler(async (req, res) => {
  const documents = await Document.find({ status:'approved', hiddenByAuthor:{ $ne:true } })
    .populate('category','name color icon')
    .sort({ views:-1, downloads:-1, createdAt:-1 })
    .limit(9).lean();
  res.json({ success: true, documents });
});
