const passport = require('passport');
const { errorResponse } = require('../utils/responseHandler');

/**
 * Authenticate AdminVendor using JWT
 */
const authenticateAdminVendor = (req, res, next) => {
  passport.authenticate('admin-vendor-jwt', { session: false }, (err, user, info) => {
    if (err) {
      return errorResponse(res, 'Authentication error', 500);
    }
    
    if (!user) {
      return errorResponse(res, info?.message || 'Unauthorized access', 401);
    }
    
    req.user = user;
    next();
  })(req, res, next);
};

/**
 * Authenticate User using JWT
 */
const authenticateUser = (req, res, next) => {
  passport.authenticate('user-jwt', { session: false }, (err, user, info) => {
    if (err) {
      return errorResponse(res, 'Authentication error', 500);
    }
    
    if (!user) {
      return errorResponse(res, info?.message || 'Unauthorized access', 401);
    }
    
    req.user = user;
    next();
  })(req, res, next);
};

/**
 * Authorize specific roles
 * @param {...string} roles - Allowed roles
 */
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, 'Authentication required', 401);
    }
    
    if (!roles.includes(req.user.role)) {
      return errorResponse(
        res,
        `Access denied. Required role: ${roles.join(' or ')}`,
        403
      );
    }
    
    next();
  };
};

module.exports = {
  authenticateAdminVendor,
  authenticateUser,
  authorizeRoles,
};
