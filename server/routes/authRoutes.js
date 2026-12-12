const express = require('express');
const router = express.Router();
const {
  sendOtp,
  verifyOtpAndRegister,
  googleAuth,
  register,
  login,
  getMe,
  logout,
} = require('../controllers/authController');

router.post('/send-otp', sendOtp);
router.post('/verify-otp-register', verifyOtpAndRegister);
router.post('/google', googleAuth);
router.post('/register', register);
router.post('/login', login);
router.get('/me', getMe);
router.post('/logout', logout);

module.exports = router;
