const AdminVendor = require('../models/AdminVendor');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/responseHandler');

/**
 * Get current admin/vendor profile
 * GET /api/admin-vendor/profile
 */
const getProfile = async (req, res) => {
  try {
    const user = await AdminVendor.findById(req.user._id);
    
    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    return successResponse(res, { user }, 'Profile retrieved successfully');
  } catch (error) {
    console.error('Get AdminVendor Profile Error:', error);
    return errorResponse(res, error.message || 'Failed to get profile', 500);
  }
};

/**
 * Update current admin/vendor profile
 * PUT /api/admin-vendor/profile
 */
const updateProfile = async (req, res) => {
  try {
    const { role, ...updateData } = req.body;

    // Prevent role change through profile update
    if (role) {
      return errorResponse(res, 'Role cannot be changed through profile update', 400);
    }

    const user = await AdminVendor.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    return successResponse(res, { user }, 'Profile updated successfully');
  } catch (error) {
    console.error('Update AdminVendor Profile Error:', error);
    return errorResponse(res, error.message || 'Failed to update profile', 500);
  }
};

/**
 * Get all admins/vendors (Admin only)
 * GET /api/admin-vendor/all
 */
const getAllAdminsVendors = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    const { role, search } = req.query;
    const filter = {};

    if (role && ['admin', 'vendor'].includes(role)) {
      filter.role = role;
    }

    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const [users, total] = await Promise.all([
      AdminVendor.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 }),
      AdminVendor.countDocuments(filter),
    ]);

    return paginatedResponse(res, users, page, limit, total, 'Users retrieved successfully');
  } catch (error) {
    console.error('Get All AdminVendors Error:', error);
    return errorResponse(res, error.message || 'Failed to get users', 500);
  }
};

/**
 * Get admin/vendor by ID (Admin only)
 * GET /api/admin-vendor/:id
 */
const getAdminVendorById = async (req, res) => {
  try {
    const user = await AdminVendor.findById(req.params.id);

    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    return successResponse(res, { user }, 'User retrieved successfully');
  } catch (error) {
    console.error('Get AdminVendor By ID Error:', error);
    return errorResponse(res, error.message || 'Failed to get user', 500);
  }
};

/**
 * Update admin/vendor by ID (Admin only)
 * PUT /api/admin-vendor/:id
 */
const updateAdminVendorById = async (req, res) => {
  try {
    const { password, ...updateData } = req.body;

    // Don't allow password update through this endpoint
    const user = await AdminVendor.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    return successResponse(res, { user }, 'User updated successfully');
  } catch (error) {
    console.error('Update AdminVendor By ID Error:', error);
    return errorResponse(res, error.message || 'Failed to update user', 500);
  }
};

/**
 * Delete admin/vendor by ID (Admin only)
 * DELETE /api/admin-vendor/:id
 */
const deleteAdminVendorById = async (req, res) => {
  try {
    const user = await AdminVendor.findByIdAndDelete(req.params.id);

    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    return successResponse(res, null, 'User deleted successfully');
  } catch (error) {
    console.error('Delete AdminVendor By ID Error:', error);
    return errorResponse(res, error.message || 'Failed to delete user', 500);
  }
};

module.exports = {
  getProfile,
  updateProfile,
  getAllAdminsVendors,
  getAdminVendorById,
  updateAdminVendorById,
  deleteAdminVendorById,
};
