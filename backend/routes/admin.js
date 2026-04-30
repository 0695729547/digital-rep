const express  = require('express');
const router   = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getDashboardStats, approveDocument, rejectDocument,
  getAllUsers, updateUser, deleteUser, getPendingDocuments,
  getLecturerSubmissions,
} = require('../controllers/adminController');

// All admin routes require authentication
router.use(protect);

// Admin-only
router.get('/stats',               authorize('admin'), getDashboardStats);
router.get('/documents/pending',   authorize('admin'), getPendingDocuments);
router.put('/documents/:id/approve', authorize('admin'), approveDocument);
router.put('/documents/:id/reject',  authorize('admin'), rejectDocument);
router.get('/users',               authorize('admin'), getAllUsers);
router.put('/users/:id',           authorize('admin'), updateUser);
router.delete('/users/:id',        authorize('admin'), deleteUser);

// Lecturer + Admin — dept-based submissions
router.get('/lecturer/submissions', authorize('lecturer','admin'), getLecturerSubmissions);

module.exports = router;
