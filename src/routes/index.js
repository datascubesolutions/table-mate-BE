const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const adminVendorRoutes = require('./adminVendorRoutes');
const userRoutes = require('./userRoutes');
const searchRoutes = require('./searchRoutes');

// Mount routes
router.use('/auth', authRoutes);
router.use('/admin-vendor', adminVendorRoutes);
router.use('/users', userRoutes);
router.use('/search', searchRoutes);

// Health check endpoint
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
