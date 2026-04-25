const express = require('express');
const router = express.Router();
const asyncHandler = require('express-async-handler');
const { protect } = require('../middleware/auth');
const User = require('../models/User');

router.get('/history', protect, asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'viewHistory.document',
    populate: { path: 'category', select: 'name color icon' }
  });
  const history = user.viewHistory.filter(h => h.document)
    .map(h => ({ ...h.document.toJSON(), viewedAt: h.viewedAt })).slice(0, 20);
  res.json({ success: true, history });
}));

module.exports = router;
