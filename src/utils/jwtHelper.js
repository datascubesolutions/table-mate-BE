const jwt = require('jsonwebtoken');
require('dotenv').config();

/**
 * Generate JWT token
 * @param {Object} payload - Token payload (id, role, userType)
 * @returns {string} JWT token
 */
const generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

/**
 * Verify JWT token
 * @param {string} token - JWT token to verify
 * @returns {Object} Decoded token payload
 */
const verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};

/**
 * Generate token for AdminVendor
 * @param {Object} user - AdminVendor document
 * @returns {string} JWT token
 */
const generateAdminVendorToken = (user) => {
  return generateToken({
    id: user._id,
    email: user.email,
    role: user.role,
    userType: 'adminVendor',
  });
};

/**
 * Generate token for User
 * @param {Object} user - User document
 * @returns {string} JWT token
 */
const generateUserToken = (user) => {
  return generateToken({
    id: user._id,
    email: user.email,
    role: user.role,
    userType: 'user',
  });
};

module.exports = {
  generateToken,
  verifyToken,
  generateAdminVendorToken,
  generateUserToken,
};
