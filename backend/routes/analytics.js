const express = require('express');
const router = express.Router();
const asyncHandler = require('express-async-handler');
const { protect, authorize } = require('../middleware/auth');
const { Analytics } = require('../models/index');
const Document = require('../models/Document');

router.get('/trending-topics', asyncHandler(async (req, res) => {
  const docs = await Document.find({ status: 'approved' }).select('keywords views downloads').lean();
  const keywordMap = {};
  docs.forEach(doc => {
    (doc.keywords || []).forEach(kw => {
      if (!keywordMap[kw]) keywordMap[kw] = { keyword: kw, count: 0, views: 0 };
      keywordMap[kw].count++;
      keywordMap[kw].views += doc.views;
    });
  });
  const trending = Object.values(keywordMap).sort((a, b) => b.views - a.views).slice(0, 20);
  res.json({ success: true, trending });
}));

module.exports = router;
