const passport = require('passport');
const { Strategy: JwtStrategy, ExtractJwt } = require('passport-jwt');
const AdminVendor = require('../models/AdminVendor');
const User = require('../models/User');
require('dotenv').config();

const jwtOptions = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: process.env.JWT_SECRET,
};

// Strategy for AdminVendor authentication
const adminVendorStrategy = new JwtStrategy(jwtOptions, async (payload, done) => {
  try {
    if (payload.userType !== 'adminVendor') {
      return done(null, false);
    }
    
    const user = await AdminVendor.findById(payload.id).select('-password');
    
    if (!user) {
      return done(null, false);
    }
    
    if (!user.isActive) {
      return done(null, false, { message: 'Account is deactivated' });
    }
    
    return done(null, user);
  } catch (error) {
    return done(error, false);
  }
});

// Strategy for User authentication
const userStrategy = new JwtStrategy(
  { ...jwtOptions, passReqToCallback: false },
  async (payload, done) => {
    try {
      if (payload.userType !== 'user') {
        return done(null, false);
      }
      
      const user = await User.findById(payload.id).select('-password');
      
      if (!user) {
        return done(null, false);
      }
      
      if (!user.isActive) {
        return done(null, false, { message: 'Account is deactivated' });
      }
      
      return done(null, user);
    } catch (error) {
      return done(error, false);
    }
  }
);

// Register strategies with unique names
passport.use('admin-vendor-jwt', adminVendorStrategy);
passport.use('user-jwt', userStrategy);

module.exports = passport;
