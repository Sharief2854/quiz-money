const express = require('express');
const router = express.Router();
const {
  createAdmin,
  getAdmins,
  updateAdminPermissions,
  toggleAdminStatus,
  getDashboardStats,
} = require('../controllers/superAdminController');
const { protect, superAdminOnly } = require('../middleware/authMiddleware');

// All routes here strictly require an active Super Admin session
router.use(protect);
router.use(superAdminOnly);

// Live Platform Dashboard & Escrow Analytics
router.get('/dashboard-stats', getDashboardStats);

// Register a new Host Administrator
router.post('/admins', createAdmin);

// Fetch all Host Administrators
router.get('/admins', getAdmins);

// Update Host Administrator Granular Permissions & Assigned Contests
router.put('/admins/:id/permissions', updateAdminPermissions);

// Toggle Admin account status (active/suspended)
router.patch('/admins/:id/toggle-status', toggleAdminStatus);

module.exports = router;
