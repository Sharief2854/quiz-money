const express = require('express');
const router = express.Router();
const {
  createContest,
  updateContest,
  getContests,
  getMyContests,
  getContestById,
  getContestLeaderboard,
  declareWinner,
  startContestTask,
  submitContestTask,
  publishContest,
  assignAdminToContest,
  getAdminDashboardStats,
  deleteContest,
} = require('../controllers/contestController');
const { protect, adminOnly, superAdminOnly } = require('../middleware/authMiddleware');

// Host Admin & Super Admin Metrics
router.get('/admin/stats', protect, adminOnly, getAdminDashboardStats);

// Student Personal Activity & Contests List
router.get('/my-contests', protect, getMyContests);
router.get('/', getContests);
router.get('/:id', getContestById);
router.get('/:id/leaderboard', getContestLeaderboard);

// Student Task Actions
router.post('/:id/start', protect, startContestTask);
router.post('/:id/submit', protect, submitContestTask);

// Staff (Admin & Super Admin) Routes
router.post('/', protect, adminOnly, createContest);
router.put('/:id', protect, adminOnly, updateContest);
router.patch('/:id/publish', protect, adminOnly, publishContest);
router.post('/:id/declare-winner', protect, adminOnly, declareWinner);

// Super Admin Strict Routes
router.patch('/:id/assign-admin', protect, superAdminOnly, assignAdminToContest);
router.delete('/:id', protect, superAdminOnly, deleteContest);

module.exports = router;
