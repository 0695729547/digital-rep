const asyncHandler = require('express-async-handler');
const { Bookmark, Category, Analytics } = require('../models/index');
const Document = require('../models/Document');

// ─── Bookmark Controller ──────────────────────────────────────────────────────

exports.toggleBookmark = asyncHandler(async (req, res) => {
  const { documentId } = req.body;

  const document = await Document.findById(documentId);
  if (!document || document.status !== 'approved') {
    return res.status(404).json({ success: false, message: 'Document not found' });
  }

  const existing = await Bookmark.findOne({ user: req.user._id, document: documentId });

  if (existing) {
    await existing.deleteOne();
    return res.json({ success: true, bookmarked: false, message: 'Bookmark removed' });
  }

  await Bookmark.create({ user: req.user._id, document: documentId });

  await Analytics.create({ document: documentId, user: req.user._id, action: 'bookmark' });

  res.json({ success: true, bookmarked: true, message: 'Document bookmarked' });
});

exports.getBookmarks = asyncHandler(async (req, res) => {
  const { page = 1, limit = 12 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [bookmarks, total] = await Promise.all([
    Bookmark.find({ user: req.user._id })
      .populate({
        path: 'document',
        populate: { path: 'category', select: 'name color icon' }
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    Bookmark.countDocuments({ user: req.user._id })
  ]);

  const documents = bookmarks.map(b => ({
    ...b.document?.toJSON(),
    bookmarkedAt: b.createdAt,
    bookmarkId: b._id
  })).filter(d => d._id);

  res.json({
    success: true,
    documents,
    pagination: { total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) }
  });
});

// ─── Category Controller ──────────────────────────────────────────────────────

exports.getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true }).sort({ name: 1 });

  // Add document count
  const categoriesWithCount = await Promise.all(
    categories.map(async (cat) => {
      const count = await Document.countDocuments({ category: cat._id, status: 'approved' });
      return { ...cat.toJSON(), documentCount: count };
    })
  );

  res.json({ success: true, categories: categoriesWithCount });
});

exports.createCategory = asyncHandler(async (req, res) => {
  const { name, description, icon, color } = req.body;

  const category = await Category.create({ name, description, icon, color });
  res.status(201).json({ success: true, category });
});

exports.updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );

  if (!category) {
    return res.status(404).json({ success: false, message: 'Category not found' });
  }

  res.json({ success: true, category });
});

exports.deleteCategory = asyncHandler(async (req, res) => {
  const docCount = await Document.countDocuments({ category: req.params.id });
  if (docCount > 0) {
    return res.status(400).json({
      success: false,
      message: `Cannot delete category with ${docCount} documents. Reassign documents first.`
    });
  }

  await Category.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Category deleted' });
});
