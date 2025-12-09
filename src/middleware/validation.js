const { errorResponse } = require('../utils/responseHandler');

/**
 * Validate registration request body (basic fields)
 */
const validateRegistration = (req, res, next) => {
  const { firstName, lastName, email, phoneNumber, password } = req.body;
  const errors = [];

  if (!firstName || firstName.trim() === '') {
    errors.push('First name is required');
  }

  if (!lastName || lastName.trim() === '') {
    errors.push('Last name is required');
  }

  if (!email || email.trim() === '') {
    errors.push('Email is required');
  } else if (!/^\S+@\S+\.\S+$/.test(email)) {
    errors.push('Please enter a valid email');
  }

  if (!phoneNumber || phoneNumber.trim() === '') {
    errors.push('Phone number is required');
  }

  if (!password) {
    errors.push('Password is required');
  } else if (password.length < 6) {
    errors.push('Password must be at least 6 characters');
  }

  if (errors.length > 0) {
    return errorResponse(res, 'Validation failed', 400, errors);
  }

  next();
};

/**
 * Validate Vendor registration (form-data)
 * Required: firstName, lastName, email, phoneNumber, password
 * Optional: restaurantName, address, cuisineTypes, etc.
 */
const validateVendorRegistration = (req, res, next) => {
  const { firstName, lastName, email, phoneNumber, password } = req.body;
  const errors = [];

  if (!firstName || firstName.trim() === '') {
    errors.push('First name is required');
  }

  if (!lastName || lastName.trim() === '') {
    errors.push('Last name is required');
  }

  if (!email || email.trim() === '') {
    errors.push('Email is required');
  } else if (!/^\S+@\S+\.\S+$/.test(email)) {
    errors.push('Please enter a valid email');
  }

  if (!phoneNumber || phoneNumber.trim() === '') {
    errors.push('Phone number is required');
  }

  if (!password) {
    errors.push('Password is required');
  } else if (password.length < 6) {
    errors.push('Password must be at least 6 characters');
  }

  if (errors.length > 0) {
    return errorResponse(res, 'Validation failed', 400, errors);
  }

  next();
};

/**
 * Validate AdminVendor registration (includes role) - legacy
 */
const validateAdminVendorRegistration = (req, res, next) => {
  const { role } = req.body;

  if (!role || !['admin', 'vendor'].includes(role)) {
    return errorResponse(res, 'Valid role (admin or vendor) is required', 400);
  }

  validateRegistration(req, res, next);
};

/**
 * Validate login request body
 */
const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (!email || email.trim() === '') {
    errors.push('Email is required');
  }

  if (!password) {
    errors.push('Password is required');
  }

  if (errors.length > 0) {
    return errorResponse(res, 'Validation failed', 400, errors);
  }

  next();
};

/**
 * Validate profile update
 */
const validateProfileUpdate = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (email && !/^\S+@\S+\.\S+$/.test(email)) {
    errors.push('Please enter a valid email');
  }

  if (password && password.length < 6) {
    errors.push('Password must be at least 6 characters');
  }

  if (errors.length > 0) {
    return errorResponse(res, 'Validation failed', 400, errors);
  }

  next();
};

module.exports = {
  validateRegistration,
  validateVendorRegistration,
  validateAdminVendorRegistration,
  validateLogin,
  validateProfileUpdate,
};
