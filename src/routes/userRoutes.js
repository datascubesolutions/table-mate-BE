const express = require('express');
const router = express.Router();
const {
  getProfile,
  updateProfile,
  getAllUsers,
  getUserById,
  updateUserById,
  deleteUserById,
} = require('../controllers/userController');
const { authenticateUser, authenticateAdminVendor, authorizeRoles } = require('../middleware/auth');
const { validateProfileUpdate } = require('../middleware/validation');

/**
 * @route   GET /api/users/profile
 * @desc    Get current user profile
 * @access  Private (User)
 */
router.get('/profile', authenticateUser, getProfile);

/**
 * @route   PUT /api/users/profile
 * @desc    Update current user profile
 * @access  Private (User)
 */
router.put('/profile', authenticateUser, validateProfileUpdate, updateProfile);

/**
 * @route   GET /api/users/all
 * @desc    Get all users
 * @access  Private (Admin only)
 */
router.get('/all', authenticateAdminVendor, authorizeRoles('admin'), getAllUsers);

/**
 * @route   GET /api/users/:id
 * @desc    Get user by ID
 * @access  Private (Admin only)
 */
router.get('/:id', authenticateAdminVendor, authorizeRoles('admin'), getUserById);

/**
 * @route   PUT /api/users/:id
 * @desc    Update user by ID
 * @access  Private (Admin only)
 */
router.put('/:id', authenticateAdminVendor, authorizeRoles('admin'), validateProfileUpdate, updateUserById);

/**
 * @route   DELETE /api/users/:id
 * @desc    Delete user by ID
 * @access  Private (Admin only)
 */
router.delete('/:id', authenticateAdminVendor, authorizeRoles('admin'), deleteUserById);

module.exports = router;
