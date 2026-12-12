const express = require('express');
const router = express.Router();
const {
  createOrder,
  verifyPayment,
  payWithWallet,
  refundEnrollment,
  refundContest,
  withdrawWinnings,
  getMyTransactions,
  getAllAdminTransactions,
} = require('../controllers/paymentController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Student Payment & Wallet Actions
router.post('/create-order', protect, createOrder);
router.post('/verify-payment', protect, verifyPayment);
router.post('/pay-with-wallet', protect, payWithWallet);
router.post('/withdraw-winnings', protect, withdrawWinnings);
router.get('/my-transactions', protect, getMyTransactions);

// Staff (Admin / Super Admin) Actions
router.get('/admin/all-transactions', protect, adminOnly, getAllAdminTransactions);
router.post('/refund-enrollment', protect, adminOnly, refundEnrollment);
router.post('/refund-contest/:contestId', protect, adminOnly, refundContest);

module.exports = router;
