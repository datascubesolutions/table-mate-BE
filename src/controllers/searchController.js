const AdminVendor = require('../models/AdminVendor');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/responseHandler');

/**
 * Search restaurants with full-text search
 * GET /api/search/restaurants
 * Query params: q, city, cuisine, minCost, maxCost, page, limit
 */
const searchRestaurants = async (req, res) => {
  try {
    const {
      q,           // Search query
      city,        // Filter by city
      cuisine,     // Filter by cuisine type
      minCost,     // Min average cost
      maxCost,     // Max average cost
      facilities,  // Filter by facilities (comma-separated)
      page = 1,
      limit = 10,
    } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Build base filter - only active vendors
    const filter = {
      role: 'vendor',
      isActive: true,
    };

    // Add text search if query provided
    if (q && q.trim()) {
      filter.$text = { $search: q.trim() };
    }

    // Filter by city
    if (city && city.trim()) {
      filter['address.city'] = { $regex: city.trim(), $options: 'i' };
    }

    // Filter by cuisine type
    if (cuisine && cuisine.trim()) {
      filter.cuisineTypes = { $regex: cuisine.trim(), $options: 'i' };
    }

    // Filter by cost range
    if (minCost) {
      filter.averageCost = { ...filter.averageCost, $gte: parseInt(minCost) };
    }
    if (maxCost) {
      filter.averageCost = { ...filter.averageCost, $lte: parseInt(maxCost) };
    }

    // Filter by facilities
    if (facilities && facilities.trim()) {
      const facilityList = facilities.split(',').map(f => f.trim());
      filter.facilities = { $all: facilityList };
    }

    // Build query with projection for search results
    let query = AdminVendor.find(filter)
      .select('-password -__v')
      .skip(skip)
      .limit(limitNum)
      .sort({ createdAt: -1 });

    // Add text score if text search is used
    if (q && q.trim()) {
      query = AdminVendor.find(filter, { score: { $meta: 'textScore' } })
        .select('-password -__v')
        .skip(skip)
        .limit(limitNum)
        .sort({ score: { $meta: 'textScore' } });
    }

    const [restaurants, total] = await Promise.all([
      query.exec(),
      AdminVendor.countDocuments(filter),
    ]);

    return paginatedResponse(
      res,
      restaurants,
      pageNum,
      limitNum,
      total,
      'Restaurants retrieved successfully'
    );
  } catch (error) {
    console.error('Search Restaurants Error:', error);
    return errorResponse(res, error.message || 'Search failed', 500);
  }
};

/**
 * Autocomplete suggestions for restaurant search
 * GET /api/search/autocomplete
 * Query params: q (min 2 chars)
 */
const autocomplete = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.trim().length < 2) {
      return successResponse(res, { suggestions: [] }, 'Enter at least 2 characters');
    }

    const searchTerm = q.trim();
    const regex = new RegExp(`^${searchTerm}`, 'i');

    // Get restaurant name suggestions
    const restaurants = await AdminVendor.find({
      role: 'vendor',
      isActive: true,
      restaurantName: regex,
    })
      .select('restaurantName address.city cuisineTypes profileImage')
      .limit(8)
      .lean();

    // Also search by cuisine
    const cuisineSuggestions = await AdminVendor.distinct('cuisineTypes', {
      role: 'vendor',
      isActive: true,
      cuisineTypes: regex,
    });

    // Format suggestions
    const suggestions = {
      restaurants: restaurants.map(r => ({
        id: r._id,
        name: r.restaurantName,
        city: r.address?.city || '',
        cuisines: r.cuisineTypes?.slice(0, 2) || [],
        image: r.profileImage?.url || '',
      })),
      cuisines: cuisineSuggestions.slice(0, 5),
    };

    return successResponse(res, suggestions, 'Suggestions retrieved');
  } catch (error) {
    console.error('Autocomplete Error:', error);
    return errorResponse(res, error.message || 'Autocomplete failed', 500);
  }
};

/**
 * Get restaurant by ID (public)
 * GET /api/search/restaurants/:id
 */
const getRestaurantById = async (req, res) => {
  try {
    const restaurant = await AdminVendor.findOne({
      _id: req.params.id,
      role: 'vendor',
      isActive: true,
    }).select('-password -__v');

    if (!restaurant) {
      return errorResponse(res, 'Restaurant not found', 404);
    }

    return successResponse(res, { restaurant }, 'Restaurant retrieved successfully');
  } catch (error) {
    console.error('Get Restaurant Error:', error);
    return errorResponse(res, error.message || 'Failed to get restaurant', 500);
  }
};

/**
 * Get restaurants by city
 * GET /api/search/city/:city
 */
const getRestaurantsByCity = async (req, res) => {
  try {
    const { city } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter = {
      role: 'vendor',
      isActive: true,
      'address.city': { $regex: city, $options: 'i' },
    };

    const [restaurants, total] = await Promise.all([
      AdminVendor.find(filter)
        .select('-password -__v')
        .skip(skip)
        .limit(limit)
        .sort({ restaurantName: 1 }),
      AdminVendor.countDocuments(filter),
    ]);

    return paginatedResponse(res, restaurants, page, limit, total, `Restaurants in ${city}`);
  } catch (error) {
    console.error('Get Restaurants by City Error:', error);
    return errorResponse(res, error.message || 'Failed to get restaurants', 500);
  }
};

/**
 * Get restaurants by cuisine
 * GET /api/search/cuisine/:cuisine
 */
const getRestaurantsByCuisine = async (req, res) => {
  try {
    const { cuisine } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter = {
      role: 'vendor',
      isActive: true,
      cuisineTypes: { $regex: cuisine, $options: 'i' },
    };

    const [restaurants, total] = await Promise.all([
      AdminVendor.find(filter)
        .select('-password -__v')
        .skip(skip)
        .limit(limit)
        .sort({ restaurantName: 1 }),
      AdminVendor.countDocuments(filter),
    ]);

    return paginatedResponse(res, restaurants, page, limit, total, `${cuisine} restaurants`);
  } catch (error) {
    console.error('Get Restaurants by Cuisine Error:', error);
    return errorResponse(res, error.message || 'Failed to get restaurants', 500);
  }
};

module.exports = {
  searchRestaurants,
  autocomplete,
  getRestaurantById,
  getRestaurantsByCity,
  getRestaurantsByCuisine,
};
