const express = require('express');
const router = express.Router();
const { registerUser, loginUser, adminLogin, getMe, updateFarmerProfile } = require('../controllers/authController');
const { requireAuth } = require('../middleware/authMiddleware');
const { adminLoginLimiter } = require('../middleware/rateLimiter');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/admin-login', adminLoginLimiter, adminLogin);
router.get('/me', requireAuth, getMe);
router.put('/profile', requireAuth, updateFarmerProfile);

module.exports = router;