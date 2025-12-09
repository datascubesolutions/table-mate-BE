const express = require('express');
const router = express.Router();
const {
  searchRestaurants,
  autocomplete,
  getRestaurantById,
  getRestaurantsByCity,
  getRestaurantsByCuisine,
} = require('../controllers/searchController');

/**
 * @route   GET /api/search/restaurants
 * @desc    Search restaurants with filters
 * @access  Public
 * @query   q, city, cuisine, minCost, maxCost, facilities, page, limit
 */
router.get('/restaurants', searchRestaurants);

/**
 * @route   GET /api/search/autocomplete
 * @desc    Get autocomplete suggestions
 * @access  Public
 * @query   q (min 2 chars)
 */
router.get('/autocomplete', autocomplete);

/**
 * @route   GET /api/search/restaurants/:id
 * @desc    Get restaurant by ID
 * @access  Public
 */
router.get('/restaurants/:id', getRestaurantById);

/**
 * @route   GET /api/search/city/:city
 * @desc    Get restaurants by city
 * @access  Public
 */
router.get('/city/:city', getRestaurantsByCity);

/**
 * @route   GET /api/search/cuisine/:cuisine
 * @desc    Get restaurants by cuisine type
 * @access  Public
 */
router.get('/cuisine/:cuisine', getRestaurantsByCuisine);

module.exports = router;
