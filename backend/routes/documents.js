const express = require('express');
const router  = express.Router();
const {
  uploadDocument, getDocuments, getDocument, updateDocument,
  deleteDocument, toggleHide, getMyUploads, getRecommendations, getTrending, trackDownload
} = require('../controllers/documentController');
const { protect, optionalAuth } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

router.get('/trending',       getTrending);
router.get('/recommendations', protect, getRecommendations);
router.get('/my-uploads',      protect, getMyUploads);
router.get('/',                optionalAuth, getDocuments);
router.post('/',               protect, upload.single('file'), uploadDocument);
router.get('/:id',             optionalAuth, getDocument);
router.put('/:id',             protect, updateDocument);
router.patch('/:id/hide',      protect, toggleHide);
router.delete('/:id',          protect, deleteDocument);
router.post('/:id/download',   optionalAuth, trackDownload);

module.exports = router;
