const express = require('express');
const router = express.Router();
const {
  getProfile,
  updateProfile,
  getAllAdminsVendors,
  getAdminVendorById,
  updateAdminVendorById,
  deleteAdminVendorById,
} = require('../controllers/adminVendorController');
const { authenticateAdminVendor, authorizeRoles } = require('../middleware/auth');
const { validateProfileUpdate } = require('../middleware/validation');

// All routes require admin/vendor authentication
router.use(authenticateAdminVendor);

/**
 * @route   GET /api/admin-vendor/profile
 * @desc    Get current admin/vendor profile
 * @access  Private (Admin/Vendor)
 */
router.get('/profile', getProfile);

/**
 * @route   PUT /api/admin-vendor/profile
 * @desc    Update current admin/vendor profile
 * @access  Private (Admin/Vendor)
 */
router.put('/profile', validateProfileUpdate, updateProfile);

/**
 * @route   GET /api/admin-vendor/all
 * @desc    Get all admins and vendors
 * @access  Private (Admin only)
 */
router.get('/all', authorizeRoles('admin'), getAllAdminsVendors);

/**
 * @route   GET /api/admin-vendor/:id
 * @desc    Get admin/vendor by ID
 * @access  Private (Admin only)
 */
router.get('/:id', authorizeRoles('admin'), getAdminVendorById);

/**
 * @route   PUT /api/admin-vendor/:id
 * @desc    Update admin/vendor by ID
 * @access  Private (Admin only)
 */
router.put('/:id', authorizeRoles('admin'), validateProfileUpdate, updateAdminVendorById);

/**
 * @route   DELETE /api/admin-vendor/:id
 * @desc    Delete admin/vendor by ID
 * @access  Private (Admin only)
 */
router.delete('/:id', authorizeRoles('admin'), deleteAdminVendorById);

module.exports = router;
