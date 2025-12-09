const express = require('express');
const router = express.Router();
const {
  registerAdmin,
  registerVendor,
  loginAdmin,
  loginVendor,
  registerAdminVendor,
  loginAdminVendor,
  registerUser,
  loginUser,
  verifyAdminVendorToken,
  verifyUserToken,
  verifyToken,
} = require('../controllers/authController');
const {
  validateAdminVendorRegistration,
  validateVendorRegistration,
  validateRegistration,
  validateLogin,
} = require('../middleware/validation');
const { vendorUpload } = require('../middleware/upload');

// ==========================
// TOKEN VERIFICATION ROUTES
// ==========================

/**
 * @route   POST /api/auth/verify-token
 * @desc    Verify any token and get user data (universal)
 * @access  Public
 * @body    { token: "jwt_token" }
 */
router.post('/verify-token', verifyToken);

/**
 * @route   POST /api/auth/verify-token/admin-vendor
 * @desc    Verify admin/vendor token and get user data
 * @access  Public
 * @body    { token: "jwt_token" }
 */
router.post('/verify-token/admin-vendor', verifyAdminVendorToken);

/**
 * @route   POST /api/auth/verify-token/user
 * @desc    Verify user token and get user data
 * @access  Public
 * @body    { token: "jwt_token" }
 */
router.post('/verify-token/user', verifyUserToken);

// ==========================
// VENDOR ROUTES (Restaurant Owner)
// ==========================

/**
 * @route   POST /api/auth/vendor/register
 * @desc    Register a new vendor (restaurant owner) with optional images
 * @access  Public
 * @content-type multipart/form-data
 */
router.post('/vendor/register', vendorUpload, validateVendorRegistration, registerVendor);

/**
 * @route   POST /api/auth/vendor/login
 * @desc    Login vendor
 * @access  Public
 */
router.post('/vendor/login', validateLogin, loginVendor);

// ==========================
// ADMIN ROUTES
// ==========================

/**
 * @route   POST /api/auth/admin/register
 * @desc    Register a new admin
 * @access  Public
 */
router.post('/admin/register', validateRegistration, registerAdmin);

/**
 * @route   POST /api/auth/admin/login
 * @desc    Login admin
 * @access  Public
 */
router.post('/admin/login', validateLogin, loginAdmin);

// ==========================
// LEGACY ROUTES (backward compatibility)
// ==========================

/**
 * @route   POST /api/auth/admin-vendor/register
 * @desc    Register a new admin or vendor (legacy)
 * @access  Public
 */
router.post('/admin-vendor/register', validateAdminVendorRegistration, registerAdminVendor);

/**
 * @route   POST /api/auth/admin-vendor/login
 * @desc    Login admin or vendor (legacy)
 * @access  Public
 */
router.post('/admin-vendor/login', validateLogin, loginAdminVendor);

// ==========================
// USER ROUTES
// ==========================

/**
 * @route   POST /api/auth/user/register
 * @desc    Register a new user
 * @access  Public
 */
router.post('/user/register', validateRegistration, registerUser);

/**
 * @route   POST /api/auth/user/login
 * @desc    Login user
 * @access  Public
 */
router.post('/user/login', validateLogin, loginUser);

module.exports = router;
