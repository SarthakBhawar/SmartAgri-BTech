const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { requireAuth, requireAdmin } = require('../middleware/authMiddleware');

// STRICT SECURITY: Every single /api/admin/* route is protected by requireAuth & requireAdmin
router.use(requireAuth);
router.use(requireAdmin);

// Admin Dashboard & Users
router.get('/dashboard', adminController.getAdminDashboard);
router.get('/users', adminController.getAdminUsers);

// Admin Schemes Content Management (MongoDB)
router.get('/schemes', adminController.getAdminSchemes);
router.get('/content', adminController.getAdminSchemes);
router.post('/schemes', adminController.createAdminScheme);
router.put('/schemes/:id', adminController.updateAdminScheme);
router.delete('/schemes/:id', adminController.deleteAdminScheme);

// Admin Daily Mandi Prices JSON Import (MongoDB mandiprices)
router.get('/mandi-prices', adminController.getAdminMandiPrices);
router.post('/mandi-upload', adminController.uploadMandiPricesJSON);
router.post('/mandi-prices/upload', adminController.uploadMandiPricesJSON);

module.exports = router;
