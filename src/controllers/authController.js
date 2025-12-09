const AdminVendor = require('../models/AdminVendor');
const User = require('../models/User');
const { generateAdminVendorToken, generateUserToken } = require('../utils/jwtHelper');
const { successResponse, errorResponse } = require('../utils/responseHandler');
const { uploadToCloudinary, uploadMultipleToCloudinary } = require('../config/cloudinary');

/**
 * Register Admin
 * POST /api/auth/admin/register
 */
const registerAdmin = async (req, res) => {
  try {
    const { email } = req.body;

    // Check if email already exists
    const existingUser = await AdminVendor.findOne({ email });
    if (existingUser) {
      return errorResponse(res, 'Email already registered', 400);
    }

    // Create admin with role set
    const adminData = { ...req.body, role: 'admin' };
    const user = await AdminVendor.create(adminData);

    // Generate token
    const token = generateAdminVendorToken(user);

    // Return user without password
    const userResponse = user.toObject();
    delete userResponse.password;

    return successResponse(
      res,
      { user: userResponse, token },
      'Admin registered successfully',
      201
    );
  } catch (error) {
    console.error('Register Admin Error:', error);
    return errorResponse(res, error.message || 'Registration failed', 500);
  }
};

/**
 * Register Vendor (Restaurant Owner)
 * POST /api/auth/vendor/register
 * Content-Type: multipart/form-data
 */
const registerVendor = async (req, res) => {
  try {
    const { email } = req.body;

    // Check if email already exists
    const existingUser = await AdminVendor.findOne({ email });
    if (existingUser) {
      return errorResponse(res, 'Email already registered', 400);
    }

    // Prepare vendor data
    const vendorData = {
      ...req.body,
      role: 'vendor',
    };

    // Parse address if sent as JSON string in form-data
    if (req.body.address && typeof req.body.address === 'string') {
      try {
        vendorData.address = JSON.parse(req.body.address);
      } catch (e) {
        // If not JSON, keep as is
      }
    }

    // Parse cuisineTypes if sent as comma-separated string
    if (req.body.cuisineTypes && typeof req.body.cuisineTypes === 'string') {
      vendorData.cuisineTypes = req.body.cuisineTypes.split(',').map(s => s.trim());
    }

    // Parse facilities if sent as comma-separated string
    if (req.body.facilities && typeof req.body.facilities === 'string') {
      vendorData.facilities = req.body.facilities.split(',').map(s => s.trim());
    }

    // Parse paymentMethods if sent as comma-separated string
    if (req.body.paymentMethods && typeof req.body.paymentMethods === 'string') {
      vendorData.paymentMethods = req.body.paymentMethods.split(',').map(s => s.trim());
    }

    // Parse openingHours if sent as JSON string
    if (req.body.openingHours && typeof req.body.openingHours === 'string') {
      try {
        vendorData.openingHours = JSON.parse(req.body.openingHours);
      } catch (e) {
        // If not JSON, keep as is
      }
    }

    // Handle profile image upload (optional)
    if (req.files && req.files.profileImage && req.files.profileImage[0]) {
      try {
        const profileImageResult = await uploadToCloudinary(
          req.files.profileImage[0].buffer,
          'tablemate/vendors/profile'
        );
        vendorData.profileImage = profileImageResult;
      } catch (uploadError) {
        console.error('Profile image upload error:', uploadError);
        // Continue without image if upload fails
      }
    }

    // Handle restaurant images upload (optional, multiple)
    if (req.files && req.files.restaurantImages && req.files.restaurantImages.length > 0) {
      try {
        const restaurantImageResults = await uploadMultipleToCloudinary(
          req.files.restaurantImages,
          'tablemate/vendors/restaurant'
        );
        vendorData.restaurantImages = restaurantImageResults;
      } catch (uploadError) {
        console.error('Restaurant images upload error:', uploadError);
        // Continue without images if upload fails
      }
    }

    // Create vendor
    const user = await AdminVendor.create(vendorData);

    // Generate token
    const token = generateAdminVendorToken(user);

    // Return user without password
    const userResponse = user.toObject();
    delete userResponse.password;

    return successResponse(
      res,
      { user: userResponse, token },
      'Vendor registered successfully',
      201
    );
  } catch (error) {
    console.error('Register Vendor Error:', error);
    return errorResponse(res, error.message || 'Registration failed', 500);
  }
};

/**
 * Login Vendor
 * POST /api/auth/vendor/login
 */
const loginVendor = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find vendor with password field
    const user = await AdminVendor.findOne({ email, role: 'vendor' }).select('+password');
    
    if (!user) {
      return errorResponse(res, 'Invalid email or password', 401);
    }

    // Check if user is active
    if (!user.isActive) {
      return errorResponse(res, 'Account is deactivated. Please contact support.', 401);
    }

    // Verify password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return errorResponse(res, 'Invalid email or password', 401);
    }

    // Generate token
    const token = generateAdminVendorToken(user);

    // Return user without password
    const userResponse = user.toObject();
    delete userResponse.password;

    return successResponse(res, { user: userResponse, token }, 'Login successful');
  } catch (error) {
    console.error('Login Vendor Error:', error);
    return errorResponse(res, error.message || 'Login failed', 500);
  }
};

/**
 * Login Admin
 * POST /api/auth/admin/login
 */
const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find admin with password field
    const user = await AdminVendor.findOne({ email, role: 'admin' }).select('+password');
    
    if (!user) {
      return errorResponse(res, 'Invalid email or password', 401);
    }

    // Check if user is active
    if (!user.isActive) {
      return errorResponse(res, 'Account is deactivated. Please contact support.', 401);
    }

    // Verify password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return errorResponse(res, 'Invalid email or password', 401);
    }

    // Generate token
    const token = generateAdminVendorToken(user);

    // Return user without password
    const userResponse = user.toObject();
    delete userResponse.password;

    return successResponse(res, { user: userResponse, token }, 'Login successful');
  } catch (error) {
    console.error('Login Admin Error:', error);
    return errorResponse(res, error.message || 'Login failed', 500);
  }
};

/**
 * Register Admin/Vendor (legacy - kept for backward compatibility)
 * POST /api/auth/admin-vendor/register
 */
const registerAdminVendor = async (req, res) => {
  try {
    const { email, role } = req.body;

    // Check if email already exists
    const existingUser = await AdminVendor.findOne({ email });
    if (existingUser) {
      return errorResponse(res, 'Email already registered', 400);
    }

    // Create new admin/vendor
    const user = await AdminVendor.create(req.body);

    // Generate token
    const token = generateAdminVendorToken(user);

    // Return user without password
    const userResponse = user.toObject();
    delete userResponse.password;

    return successResponse(
      res,
      { user: userResponse, token },
      `${role.charAt(0).toUpperCase() + role.slice(1)} registered successfully`,
      201
    );
  } catch (error) {
    console.error('Register AdminVendor Error:', error);
    return errorResponse(res, error.message || 'Registration failed', 500);
  }
};

/**
 * Login Admin/Vendor (legacy - kept for backward compatibility)
 * POST /api/auth/admin-vendor/login
 */
const loginAdminVendor = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user with password field
    const user = await AdminVendor.findOne({ email }).select('+password');
    
    if (!user) {
      return errorResponse(res, 'Invalid email or password', 401);
    }

    // Check if user is active
    if (!user.isActive) {
      return errorResponse(res, 'Account is deactivated. Please contact support.', 401);
    }

    // Verify password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return errorResponse(res, 'Invalid email or password', 401);
    }

    // Generate token
    const token = generateAdminVendorToken(user);

    // Return user without password
    const userResponse = user.toObject();
    delete userResponse.password;

    return successResponse(res, { user: userResponse, token }, 'Login successful');
  } catch (error) {
    console.error('Login AdminVendor Error:', error);
    return errorResponse(res, error.message || 'Login failed', 500);
  }
};

/**
 * Register User
 * POST /api/auth/user/register
 */
const registerUser = async (req, res) => {
  try {
    const { email } = req.body;

    // Check if email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return errorResponse(res, 'Email already registered', 400);
    }

    // Create new user
    const user = await User.create(req.body);

    // Generate token
    const token = generateUserToken(user);

    // Return user without password
    const userResponse = user.toObject();
    delete userResponse.password;

    return successResponse(
      res,
      { user: userResponse, token },
      'User registered successfully',
      201
    );
  } catch (error) {
    console.error('Register User Error:', error);
    return errorResponse(res, error.message || 'Registration failed', 500);
  }
};

/**
 * Login User
 * POST /api/auth/user/login
 */
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user with password field
    const user = await User.findOne({ email }).select('+password');
    
    if (!user) {
      return errorResponse(res, 'Invalid email or password', 401);
    }

    // Check if user is active
    if (!user.isActive) {
      return errorResponse(res, 'Account is deactivated. Please contact support.', 401);
    }

    // Verify password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return errorResponse(res, 'Invalid email or password', 401);
    }

    // Generate token
    const token = generateUserToken(user);

    // Return user without password
    const userResponse = user.toObject();
    delete userResponse.password;

    return successResponse(res, { user: userResponse, token }, 'Login successful');
  } catch (error) {
    console.error('Login User Error:', error);
    return errorResponse(res, error.message || 'Login failed', 500);
  }
};

/**
 * Verify Admin/Vendor Token - Login with token only
 * POST /api/auth/verify-token/admin-vendor
 * Body: { token: "jwt_token" }
 */
const verifyAdminVendorToken = async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return errorResponse(res, 'Token is required', 400);
    }

    // Verify token
    const jwt = require('jsonwebtoken');
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (jwtError) {
      if (jwtError.name === 'TokenExpiredError') {
        return errorResponse(res, 'Token has expired', 401);
      }
      return errorResponse(res, 'Invalid token', 401);
    }

    // Check if token is for admin/vendor
    if (decoded.userType !== 'adminVendor') {
      return errorResponse(res, 'Invalid token type', 401);
    }

    // Find user
    const user = await AdminVendor.findById(decoded.id);
    
    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    if (!user.isActive) {
      return errorResponse(res, 'Account is deactivated', 401);
    }

    // Generate new token (optional - refresh token)
    const newToken = generateAdminVendorToken(user);

    const userResponse = user.toObject();
    delete userResponse.password;

    return successResponse(res, { 
      user: userResponse, 
      token: newToken,
      tokenValid: true 
    }, 'Token verified successfully');
  } catch (error) {
    console.error('Verify AdminVendor Token Error:', error);
    return errorResponse(res, error.message || 'Token verification failed', 500);
  }
};

/**
 * Verify User Token - Login with token only
 * POST /api/auth/verify-token/user
 * Body: { token: "jwt_token" }
 */
const verifyUserToken = async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return errorResponse(res, 'Token is required', 400);
    }

    // Verify token
    const jwt = require('jsonwebtoken');
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (jwtError) {
      if (jwtError.name === 'TokenExpiredError') {
        return errorResponse(res, 'Token has expired', 401);
      }
      return errorResponse(res, 'Invalid token', 401);
    }

    // Check if token is for user
    if (decoded.userType !== 'user') {
      return errorResponse(res, 'Invalid token type', 401);
    }

    // Find user
    const user = await User.findById(decoded.id);
    
    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    if (!user.isActive) {
      return errorResponse(res, 'Account is deactivated', 401);
    }

    // Generate new token (optional - refresh token)
    const newToken = generateUserToken(user);

    const userResponse = user.toObject();
    delete userResponse.password;

    return successResponse(res, { 
      user: userResponse, 
      token: newToken,
      tokenValid: true 
    }, 'Token verified successfully');
  } catch (error) {
    console.error('Verify User Token Error:', error);
    return errorResponse(res, error.message || 'Token verification failed', 500);
  }
};

/**
 * Verify Any Token - Universal token verification
 * POST /api/auth/verify-token
 * Body: { token: "jwt_token" }
 */
const verifyToken = async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return errorResponse(res, 'Token is required', 400);
    }

    // Verify token
    const jwt = require('jsonwebtoken');
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (jwtError) {
      if (jwtError.name === 'TokenExpiredError') {
        return errorResponse(res, 'Token has expired', 401);
      }
      return errorResponse(res, 'Invalid token', 401);
    }

    let user;
    let newToken;

    // Find user based on type
    if (decoded.userType === 'adminVendor') {
      user = await AdminVendor.findById(decoded.id);
      if (user) newToken = generateAdminVendorToken(user);
    } else if (decoded.userType === 'user') {
      user = await User.findById(decoded.id);
      if (user) newToken = generateUserToken(user);
    } else {
      return errorResponse(res, 'Invalid token type', 401);
    }

    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    if (!user.isActive) {
      return errorResponse(res, 'Account is deactivated', 401);
    }

    const userResponse = user.toObject();
    delete userResponse.password;

    return successResponse(res, { 
      user: userResponse, 
      token: newToken,
      userType: decoded.userType,
      role: decoded.role,
      tokenValid: true 
    }, 'Token verified successfully');
  } catch (error) {
    console.error('Verify Token Error:', error);
    return errorResponse(res, error.message || 'Token verification failed', 500);
  }
};

module.exports = {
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
};
