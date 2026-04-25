const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getDashboardStats, approveDocument, rejectDocument,
  getAllUsers, updateUser, deleteUser, getPendingDocuments
} = require('../controllers/adminController');

router.use(protect, authorize('admin'));
router.get('/stats', getDashboardStats);
router.get('/documents/pending', getPendingDocuments);
router.put('/documents/:id/approve', approveDocument);
router.put('/documents/:id/reject', rejectDocument);
router.get('/users', getAllUsers);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
module.exports = router;
