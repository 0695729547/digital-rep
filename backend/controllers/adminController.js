const asyncHandler = require('express-async-handler');
const Document = require('../models/Document');
const User = require('../models/User');
const { Category, Analytics, Bookmark } = require('../models/index');

// @desc    Admin dashboard stats
// @route   GET /api/admin/stats
// @access  Admin
exports.getDashboardStats = asyncHandler(async (req, res) => {
  const now = new Date();
  const thirtyDaysAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);

  const [
    totalDocuments, pendingDocuments, approvedDocuments,
    totalUsers, newUsersThisMonth, totalViews, totalDownloads,
    recentActivity, topDocuments, departmentStats, categoryStats,
    documentsThisMonth
  ] = await Promise.all([
    Document.countDocuments(),
    Document.countDocuments({ status: 'pending' }),
    Document.countDocuments({ status: 'approved' }),
    User.countDocuments(),
    User.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
    Document.aggregate([{ $group: { _id: null, total: { $sum: '$views' } } }]),
    Document.aggregate([{ $group: { _id: null, total: { $sum: '$downloads' } } }]),
    Analytics.find({ createdAt: { $gte: sevenDaysAgo } })
      .populate('document', 'title')
      .populate('user', 'name')
      .sort({ createdAt: -1 })
      .limit(10),
    Document.find({ status: 'approved' })
      .populate('category', 'name color')
      .sort({ views: -1 })
      .limit(5)
      .select('title views downloads authors year category'),
    Document.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: '$department', count: { $sum: 1 }, totalViews: { $sum: '$views' } } },
      { $sort: { count: -1 } }
    ]),
    Document.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]).then(async (data) => {
      const populated = await Category.populate(data, { path: '_id', select: 'name color' });
      return populated;
    }),
    Document.countDocuments({ createdAt: { $gte: thirtyDaysAgo } })
  ]);

  // Growth chart data (last 7 days)
  const growthData = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const start = new Date(date.setHours(0, 0, 0, 0));
    const end = new Date(date.setHours(23, 59, 59, 999));

    const [docs, users] = await Promise.all([
      Document.countDocuments({ createdAt: { $gte: start, $lte: end } }),
      User.countDocuments({ createdAt: { $gte: start, $lte: end } })
    ]);

    growthData.push({
      date: start.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
      documents: docs,
      users
    });
  }

  res.json({
    success: true,
    stats: {
      totalDocuments,
      pendingDocuments,
      approvedDocuments,
      totalUsers,
      newUsersThisMonth,
      totalViews: totalViews[0]?.total || 0,
      totalDownloads: totalDownloads[0]?.total || 0,
      documentsThisMonth,
      recentActivity,
      topDocuments,
      departmentStats,
      categoryStats,
      growthData
    }
  });
});

// @desc    Approve document
// @route   PUT /api/admin/documents/:id/approve
// @access  Admin
exports.approveDocument = asyncHandler(async (req, res) => {
  const document = await Document.findByIdAndUpdate(
    req.params.id,
    { status: 'approved', rejectionReason: null },
    { new: true }
  ).populate('uploadedBy', 'name email');

  if (!document) {
    return res.status(404).json({ success: false, message: 'Document not found' });
  }

  // Notify uploader
  await User.findByIdAndUpdate(document.uploadedBy._id, {
    $push: {
      notifications: {
        $each: [{
          message: `Your document "${document.title}" has been approved!`,
          type: 'success',
          documentId: document._id
        }],
        $position: 0,
        $slice: 30
      }
    }
  });

  res.json({ success: true, document, message: 'Document approved successfully' });
});

// @desc    Reject document
// @route   PUT /api/admin/documents/:id/reject
// @access  Admin
exports.rejectDocument = asyncHandler(async (req, res) => {
  const { reason } = req.body;

  const document = await Document.findByIdAndUpdate(
    req.params.id,
    { status: 'rejected', rejectionReason: reason || 'Does not meet submission requirements' },
    { new: true }
  ).populate('uploadedBy', 'name email');

  if (!document) {
    return res.status(404).json({ success: false, message: 'Document not found' });
  }

  // Notify uploader
  await User.findByIdAndUpdate(document.uploadedBy._id, {
    $push: {
      notifications: {
        $each: [{
          message: `Your document "${document.title}" was rejected. Reason: ${reason || 'Does not meet requirements'}`,
          type: 'error',
          documentId: document._id
        }],
        $position: 0,
        $slice: 30
      }
    }
  });

  res.json({ success: true, document, message: 'Document rejected' });
});

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Admin
exports.getAllUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, search, role, isActive } = req.query;
  const query = {};

  if (search) query.$or = [
    { name: { $regex: search, $options: 'i' } },
    { email: { $regex: search, $options: 'i' } }
  ];
  if (role) query.role = role;
  if (isActive !== undefined) query.isActive = isActive === 'true';

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [users, total] = await Promise.all([
    User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    User.countDocuments(query)
  ]);

  res.json({
    success: true,
    users,
    pagination: { total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) }
  });
});

// @desc    Update user status
// @route   PUT /api/admin/users/:id
// @access  Admin
exports.updateUser = asyncHandler(async (req, res) => {
  const { isActive, role } = req.body;

  // Can't deactivate yourself
  if (req.params.id === req.user._id.toString()) {
    return res.status(400).json({ success: false, message: 'Cannot modify your own account' });
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { ...(isActive !== undefined && { isActive }), ...(role && { role }) },
    { new: true }
  ).select('-password');

  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  res.json({ success: true, user });
});

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Admin
exports.deleteUser = asyncHandler(async (req, res) => {
  if (req.params.id === req.user._id.toString()) {
    return res.status(400).json({ success: false, message: 'Cannot delete your own account' });
  }

  const user = await User.findByIdAndDelete(req.params.id);

  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  res.json({ success: true, message: 'User deleted successfully' });
});

// @desc    Get pending documents
// @route   GET /api/admin/documents/pending
// @access  Admin
exports.getPendingDocuments = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [documents, total] = await Promise.all([
    Document.find({ status: 'pending' })
      .populate('category', 'name color icon')
      .populate('uploadedBy', 'name email department')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    Document.countDocuments({ status: 'pending' })
  ]);

  res.json({
    success: true,
    documents,
    pagination: { total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) }
  });
});

// @desc  Lecturer: get submissions in their department only
// @route GET /api/admin/lecturer/submissions
// @access Lecturer + Admin
exports.getLecturerSubmissions = require('express-async-handler')(async (req, res) => {
  const Document = require('../models/Document');
  const { page = 1, limit = 20, status } = req.query;
  const query = { department: req.user.department };
  if (status) query.status = status;
  const skip = (parseInt(page)-1)*parseInt(limit);
  const [documents, total] = await Promise.all([
    Document.find(query)
      .populate('category','name color icon')
      .populate('uploadedBy','name email department')
      .sort({ createdAt:-1 }).skip(skip).limit(parseInt(limit)),
    Document.countDocuments(query)
  ]);
  res.json({ success:true, documents, pagination:{ total, page:parseInt(page), pages:Math.ceil(total/parseInt(limit)) } });
});
