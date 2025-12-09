const User = require('../models/User');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/responseHandler');

/**
 * Get current user profile
 * GET /api/users/profile
 */
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    return successResponse(res, { user }, 'Profile retrieved successfully');
  } catch (error) {
    console.error('Get User Profile Error:', error);
    return errorResponse(res, error.message || 'Failed to get profile', 500);
  }
};

/**
 * Update current user profile
 * PUT /api/users/profile
 */
const updateProfile = async (req, res) => {
  try {
    const { role, ...updateData } = req.body;

    // Prevent role change
    if (role) {
      return errorResponse(res, 'Role cannot be changed', 400);
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    return successResponse(res, { user }, 'Profile updated successfully');
  } catch (error) {
    console.error('Update User Profile Error:', error);
    return errorResponse(res, error.message || 'Failed to update profile', 500);
  }
};

/**
 * Get all users (Admin only)
 * GET /api/users/all
 */
const getAllUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    const { search, isActive } = req.query;
    const filter = {};

    if (isActive !== undefined) {
      filter.isActive = isActive === 'true';
    }

    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 }),
      User.countDocuments(filter),
    ]);

    return paginatedResponse(res, users, page, limit, total, 'Users retrieved successfully');
  } catch (error) {
    console.error('Get All Users Error:', error);
    return errorResponse(res, error.message || 'Failed to get users', 500);
  }
};

/**
 * Get user by ID (Admin only)
 * GET /api/users/:id
 */
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    return successResponse(res, { user }, 'User retrieved successfully');
  } catch (error) {
    console.error('Get User By ID Error:', error);
    return errorResponse(res, error.message || 'Failed to get user', 500);
  }
};

/**
 * Update user by ID (Admin only)
 * PUT /api/users/:id
 */
const updateUserById = async (req, res) => {
  try {
    const { password, role, ...updateData } = req.body;

    // Don't allow password or role update through this endpoint
    const user = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    return successResponse(res, { user }, 'User updated successfully');
  } catch (error) {
    console.error('Update User By ID Error:', error);
    return errorResponse(res, error.message || 'Failed to update user', 500);
  }
};

/**
 * Delete user by ID (Admin only)
 * DELETE /api/users/:id
 */
const deleteUserById = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    return successResponse(res, null, 'User deleted successfully');
  } catch (error) {
    console.error('Delete User By ID Error:', error);
    return errorResponse(res, error.message || 'Failed to delete user', 500);
  }
};

module.exports = {
  getProfile,
  updateProfile,
  getAllUsers,
  getUserById,
  updateUserById,
  deleteUserById,
};
