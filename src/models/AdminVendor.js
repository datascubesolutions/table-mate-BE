const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Opening hours sub-schema
const openingHoursSchema = new mongoose.Schema(
  {
    open: { type: String, default: '' },
    close: { type: String, default: '' },
    isClosed: { type: Boolean, default: false },
  },
  { _id: false }
);

// Image sub-schema
const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    caption: { type: String, default: '' },
  },
  { _id: false }
);

// Address sub-schema
const addressSchema = new mongoose.Schema(
  {
    street: { type: String, default: '' },
    city: { type: String, default: '' },
    state: { type: String, default: '' },
    zipCode: { type: String, default: '' },
    country: { type: String, default: 'India' },
    coordinates: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null },
    },
  },
  { _id: false }
);

const adminVendorSchema = new mongoose.Schema(
  {
    // Basic Info
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    phoneNumber: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: ['admin', 'vendor'],
      required: [true, 'Role is required'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },

    // Profile Image
    profileImage: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },

    // Restaurant Details (for vendors)
    restaurantName: {
      type: String,
      trim: true,
      default: '',
    },
    restaurantPhone: {
      type: String,
      trim: true,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    cuisineTypes: [{
      type: String,
      trim: true,
    }],

    // Structured Address
    address: {
      type: addressSchema,
      default: () => ({}),
    },

    // Restaurant Gallery Images
    restaurantImages: [imageSchema],

    // Business Info
    businessLicense: {
      type: String,
      trim: true,
      default: '',
    },
    gstNumber: {
      type: String,
      trim: true,
      default: '',
    },

    // Opening Hours
    openingHours: {
      monday: { type: openingHoursSchema, default: () => ({}) },
      tuesday: { type: openingHoursSchema, default: () => ({}) },
      wednesday: { type: openingHoursSchema, default: () => ({}) },
      thursday: { type: openingHoursSchema, default: () => ({}) },
      friday: { type: openingHoursSchema, default: () => ({}) },
      saturday: { type: openingHoursSchema, default: () => ({}) },
      sunday: { type: openingHoursSchema, default: () => ({}) },
    },

    // Extra Info
    seatingCapacity: {
      type: Number,
      default: 0,
    },
    averageCost: {
      type: Number,
      default: 0,
    },
    facilities: [{
      type: String,
      trim: true,
    }],
    paymentMethods: [{
      type: String,
      trim: true,
    }],
  },
  {
    timestamps: true,
    strict: false, // Allow flexible schema for additional fields
  }
);

// Hash password before saving
adminVendorSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
adminVendorSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Get full name virtual
adminVendorSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

// Ensure virtuals are included in JSON output
adminVendorSchema.set('toJSON', { virtuals: true });
adminVendorSchema.set('toObject', { virtuals: true });

// ================================
// INDEXES FOR FAST SEARCH
// ================================

// Text index for full-text search on restaurant fields
adminVendorSchema.index(
  {
    restaurantName: 'text',
    description: 'text',
    cuisineTypes: 'text',
    'address.city': 'text',
    'address.state': 'text',
  },
  {
    weights: {
      restaurantName: 10,  // Highest priority
      cuisineTypes: 5,
      'address.city': 3,
      description: 1,
    },
    name: 'restaurant_search_index',
  }
);

// Compound indexes for filtered queries
adminVendorSchema.index({ 'address.city': 1, isActive: 1, role: 1 });
adminVendorSchema.index({ cuisineTypes: 1, isActive: 1, role: 1 });
adminVendorSchema.index({ role: 1, isActive: 1 });
adminVendorSchema.index({ restaurantName: 1 });

const AdminVendor = mongoose.model('AdminVendor', adminVendorSchema);

module.exports = AdminVendor;
