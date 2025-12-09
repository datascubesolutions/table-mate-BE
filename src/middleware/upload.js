const multer = require('multer');
const { errorResponse } = require('../utils/responseHandler');

// Configure multer with memory storage for Cloudinary streaming
const storage = multer.memoryStorage();

// File filter - accept only images
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed.'), false);
  }
};

// Base multer configuration
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit per file
  },
});

/**
 * Vendor registration upload middleware
 * Handles: profileImage (single) + restaurantImages (multiple, max 5)
 */
const vendorUpload = upload.fields([
  { name: 'profileImage', maxCount: 1 },
  { name: 'restaurantImages', maxCount: 5 },
]);

/**
 * Middleware wrapper to handle multer errors
 */
const handleUpload = (uploadMiddleware) => {
  return (req, res, next) => {
    uploadMiddleware(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return errorResponse(res, 'File too large. Maximum size is 5MB.', 400);
        }
        if (err.code === 'LIMIT_FILE_COUNT') {
          return errorResponse(res, 'Too many files. Maximum is 5 restaurant images.', 400);
        }
        return errorResponse(res, err.message, 400);
      } else if (err) {
        return errorResponse(res, err.message, 400);
      }
      next();
    });
  };
};

/**
 * Single profile image upload
 */
const profileImageUpload = upload.single('profileImage');

/**
 * Update vendor images middleware
 */
const updateVendorImagesUpload = upload.fields([
  { name: 'profileImage', maxCount: 1 },
  { name: 'newRestaurantImages', maxCount: 5 },
]);

module.exports = {
  upload,
  vendorUpload: handleUpload(vendorUpload),
  profileImageUpload: handleUpload(profileImageUpload),
  updateVendorImagesUpload: handleUpload(updateVendorImagesUpload),
};
