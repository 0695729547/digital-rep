const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { toggleBookmark, getBookmarks } = require('../controllers/bookmarkController');

router.use(protect);
router.get('/', getBookmarks);
router.post('/toggle', toggleBookmark);
module.exports = router;
