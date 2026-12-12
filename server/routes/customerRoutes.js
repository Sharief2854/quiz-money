const express = require('express');
const router = express.Router();
const {
  getCustomers,
  toggleCustomerStatus,
  adjustCustomerWallet,
} = require('../controllers/customerController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// All customer management endpoints require Admin OR Super Admin privileges
router.use(protect);
router.use(adminOnly);

// Fetch all customers / students
router.get('/', getCustomers);

// Toggle customer account status (active/suspended)
router.patch('/:id/toggle-status', toggleCustomerStatus);

// Adjust customer wallet balance
router.post('/:id/adjust-wallet', adjustCustomerWallet);

module.exports = router;
