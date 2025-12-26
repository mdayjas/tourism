import Tour from '../models/Tour.js';
import asyncHandler from '../utils/asyncHandler.js';

// @desc    Get all tours with filtering, sorting, pagination
// @route   GET /api/tours
// @access  Public
export const getTours = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 12;
  const skip = (page - 1) * limit;

  // Build query
  let query = {};

  // Search by text
  if (req.query.search) {
    query.$text = { $search: req.query.search };
  }

  // Filter by city
  if (req.query.city) {
    query.city = { $regex: req.query.city, $options: 'i' };
  }

  // Filter by country
  if (req.query.country) {
    query.country = { $regex: req.query.country, $options: 'i' };
  }

  // Filter by category
  if (req.query.category) {
    query.category = req.query.category;
  }

  // Filter by price range
  if (req.query.minPrice || req.query.maxPrice) {
    query.price = {};
    if (req.query.minPrice) query.price.$gte = parseInt(req.query.minPrice);
    if (req.query.maxPrice) query.price.$lte = parseInt(req.query.maxPrice);
  }

  // Filter by duration
  if (req.query.minDuration || req.query.maxDuration) {
    query.duration = {};
    if (req.query.minDuration) query.duration.$gte = parseInt(req.query.minDuration);
    if (req.query.maxDuration) query.duration.$lte = parseInt(req.query.maxDuration);
  }

  // Filter by rating
  if (req.query.minRating) {
    query.rating = { $gte: parseFloat(req.query.minRating) };
  }

  // Filter by availability
  if (req.query.available === 'true') {
    query.availability = true;
  }

  // Filter by featured
  if (req.query.featured === 'true') {
    query.featured = true;
  }

  // Sort
  let sortBy = {};
  if (req.query.sort) {
    const sortFields = req.query.sort.split(',');
    sortFields.forEach(field => {
      if (field.startsWith('-')) {
        sortBy[field.substring(1)] = -1;
      } else {
        sortBy[field] = 1;
      }
    });
  } else {
    sortBy = { createdAt: -1 };
  }

  const total = await Tour.countDocuments(query);
  const tours = await Tour.find(query)
    .populate('createdBy', 'name')
    .sort(sortBy)
    .skip(skip)
    .limit(limit);

  res.json({
    success: true,
    count: tours.length,
    total,
    pages: Math.ceil(total / limit),
    currentPage: page,
    data: tours
  });
});

// @desc    Get single tour
// @route   GET /api/tours/:id
// @access  Public
export const getTour = asyncHandler(async (req, res) => {
  const tour = await Tour.findById(req.params.id)
    .populate('createdBy', 'name email phone address businessName isApproved')
    .populate('reviews.user', 'name avatar');

  if (!tour) {
    res.status(404);
    throw new Error('Tour not found');
  }

  res.json({
    success: true,
    data: tour
  });
});

// @desc    Create tour
// @route   POST /api/tours
// @access  Private/Admin/Operator
export const createTour = asyncHandler(async (req, res) => {
  // Debug logging
  console.log('Creating tour - User:', {
    id: req.user._id,
    email: req.user.email,
    role: req.user.role,
    isApproved: req.user.isApproved
  });

  req.body.createdBy = req.user._id;

  const tour = await Tour.create(req.body);

  console.log('Tour created successfully:', tour._id);

  res.status(201).json({
    success: true,
    data: tour
  });
});

// @desc    Update tour
// @route   PUT /api/tours/:id
// @access  Private/Admin/Operator
export const updateTour = asyncHandler(async (req, res) => {
  let tour = await Tour.findById(req.params.id);

  if (!tour) {
    res.status(404);
    throw new Error('Tour not found');
  }

  // Check ownership (admin can update any, operator only their own)
  if (req.user.role !== 'admin' && tour.createdBy.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to update this tour');
  }

  tour = await Tour.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  res.json({
    success: true,
    data: tour
  });
});

// @desc    Delete tour
// @route   DELETE /api/tours/:id
// @access  Private/Admin/Operator
export const deleteTour = asyncHandler(async (req, res) => {
  const tour = await Tour.findById(req.params.id);

  if (!tour) {
    res.status(404);
    throw new Error('Tour not found');
  }

  // Check ownership
  if (req.user.role !== 'admin' && tour.createdBy.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to delete this tour');
  }

  await tour.deleteOne();

  res.json({
    success: true,
    message: 'Tour deleted successfully'
  });
});

// @desc    Add review to tour
// @route   POST /api/tours/:id/reviews
// @access  Private
export const addReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;

  const tour = await Tour.findById(req.params.id);

  if (!tour) {
    res.status(404);
    throw new Error('Tour not found');
  }

  // Check if user already reviewed
  const alreadyReviewed = tour.reviews.find(
    review => review.user.toString() === req.user._id.toString()
  );

  if (alreadyReviewed) {
    res.status(400);
    throw new Error('You have already reviewed this tour');
  }

  const review = {
    user: req.user._id,
    rating: Number(rating),
    comment
  };

  tour.reviews.push(review);
  tour.calculateAverageRating();
  await tour.save();

  res.status(201).json({
    success: true,
    message: 'Review added successfully',
    data: tour
  });
});

// @desc    Get featured tours
// @route   GET /api/tours/featured
// @access  Public
export const getFeaturedTours = asyncHandler(async (req, res) => {
  const tours = await Tour.find({ featured: true, availability: true })
    .limit(8)
    .sort({ rating: -1 });

  res.json({
    success: true,
    count: tours.length,
    data: tours
  });
});

// @desc    Get tours by city
// @route   GET /api/tours/city/:city
// @access  Public
export const getToursByCity = asyncHandler(async (req, res) => {
  const tours = await Tour.find({ 
    city: { $regex: req.params.city, $options: 'i' },
    availability: true 
  }).limit(20);

  res.json({
    success: true,
    count: tours.length,
    data: tours
  });
});

// @desc    Get popular destinations
// @route   GET /api/tours/destinations
// @access  Public
export const getDestinations = asyncHandler(async (req, res) => {
  const destinations = await Tour.aggregate([
    { $match: { availability: true } },
    { 
      $group: { 
        _id: { city: '$city', country: '$country' },
        count: { $sum: 1 },
        avgPrice: { $avg: '$price' },
        image: { $first: '$coverImage' }
      } 
    },
    { $sort: { count: -1 } },
    { $limit: 12 }
  ]);

  res.json({
    success: true,
    count: destinations.length,
    data: destinations.map(d => ({
      city: d._id.city,
      country: d._id.country,
      tourCount: d.count,
      avgPrice: Math.round(d.avgPrice),
      image: d.image
    }))
  });
});
