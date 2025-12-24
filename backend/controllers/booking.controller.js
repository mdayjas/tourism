import Booking from '../models/Booking.js';
import Tour from '../models/Tour.js';
import asyncHandler from '../utils/asyncHandler.js';

// @desc    Create booking
// @route   POST /api/bookings
// @access  Private
export const createBooking = asyncHandler(async (req, res) => {
  const { tourId, date, numberOfGuests, specialRequests, contactInfo, timeSlot, selectedOption, selectedOperatorId } = req.body;

  // Check if tour exists
  const tour = await Tour.findById(tourId);
  if (!tour) {
    res.status(404);
    throw new Error('Tour not found');
  }

  if (!tour.availability) {
    res.status(400);
    throw new Error('Tour is not available for booking');
  }

  // Validate time slot is not already booked for this date
  if (timeSlot?.time) {
    const selectedDate = new Date(date);
    const startOfDay = new Date(selectedDate.setHours(0, 0, 0, 0));
    const endOfDay = new Date(new Date(date).setHours(23, 59, 59, 999));
    
    const existingBooking = await Booking.findOne({
      tour: tourId,
      date: { $gte: startOfDay, $lte: endOfDay },
      'timeSlot.time': timeSlot.time,
      'timeSlot.optionName': timeSlot.optionName || selectedOption?.name,
      status: { $nin: ['cancelled', 'rejected'] }
    });
    
    if (existingBooking) {
      res.status(400);
      throw new Error('This time slot is already booked for the selected date. Please choose another time.');
    }
  }

  // Validate selected operator if provided
  let selectedOperator = null;
  const User = (await import('../models/User.js')).default;
  
  if (selectedOperatorId) {
    const operator = await User.findById(selectedOperatorId);
    
    if (!operator || operator.role !== 'operator' || !operator.isApproved) {
      res.status(400);
      throw new Error('Invalid operator selected');
    }
    
    // Verify operator is from the same city as the tour (case-insensitive)
    if (operator.address?.city?.toLowerCase() !== tour.city?.toLowerCase()) {
      res.status(400);
      throw new Error('Selected operator is not available for this tour location');
    }
    
    selectedOperator = selectedOperatorId;
  }

  // Calculate total price based on selected option or default tour price
  const optionPrice = selectedOption?.price || tour.price;
  const totalPrice = optionPrice * numberOfGuests;

  const booking = await Booking.create({
    user: req.user._id,
    tour: tourId,
    date,
    numberOfGuests,
    totalPrice,
    specialRequests,
    selectedOption: selectedOption || null,
    timeSlot: timeSlot ? {
      time: timeSlot.time,
      optionName: timeSlot.optionName || selectedOption?.name
    } : null,
    selectedOperator,
    // Auto-assign operator if selected
    assignedOperator: selectedOperator,
    status: selectedOperator ? 'assigned' : 'pending',
    contactInfo: contactInfo || {
      name: req.user.name,
      email: req.user.email
    }
  });

  const populatedBooking = await Booking.findById(booking._id);

  // TODO: Send notification to admin and operator about new booking
  // This would typically be done via email or push notification service
  // For now, we log it
  console.log(`📧 New booking notification:
    - Booking ID: ${booking._id}
    - Tour: ${tour.title}
    - Date: ${date}
    - Time Slot: ${timeSlot?.time || 'Not specified'}
    - Option: ${selectedOption?.name || 'Default'}
    - Guests: ${numberOfGuests}
    - Total: ₹${totalPrice}
    - Operator: ${selectedOperator ? 'Assigned' : 'Pending assignment'}
  `);

  res.status(201).json({
    success: true,
    data: populatedBooking,
    message: 'Booking created successfully! Confirmation request sent to operator.'
  });
});

// @desc    Get user bookings
// @route   GET /api/bookings/user
// @access  Private
export const getUserBookings = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const query = { user: req.user._id };

  // Filter by status
  if (req.query.status) {
    query.status = req.query.status;
  }

  const total = await Booking.countDocuments(query);
  const bookings = await Booking.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  res.json({
    success: true,
    count: bookings.length,
    total,
    pages: Math.ceil(total / limit),
    currentPage: page,
    data: bookings
  });
});

// @desc    Get single booking
// @route   GET /api/bookings/:id
// @access  Private
export const getBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    res.status(404);
    throw new Error('Booking not found');
  }

  // Check ownership
  if (booking.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to view this booking');
  }

  res.json({
    success: true,
    data: booking
  });
});

// @desc    Update booking status
// @route   PUT /api/bookings/:id
// @access  Private
export const updateBooking = asyncHandler(async (req, res) => {
  const { status, paymentStatus } = req.body;

  let booking = await Booking.findById(req.params.id);

  if (!booking) {
    res.status(404);
    throw new Error('Booking not found');
  }

  // Users can only cancel their own bookings
  if (req.user.role === 'user') {
    if (booking.user._id.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to update this booking');
    }
    if (status && status !== 'cancelled') {
      res.status(403);
      throw new Error('Users can only cancel bookings');
    }
  }

  booking = await Booking.findByIdAndUpdate(
    req.params.id,
    { status, paymentStatus },
    { new: true, runValidators: true }
  );

  res.json({
    success: true,
    data: booking
  });
});

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private
export const cancelBooking = asyncHandler(async (req, res) => {
  let booking = await Booking.findById(req.params.id);

  if (!booking) {
    res.status(404);
    throw new Error('Booking not found');
  }

  // Check ownership
  if (booking.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to cancel this booking');
  }

  if (booking.status === 'cancelled') {
    res.status(400);
    throw new Error('Booking is already cancelled');
  }

  booking.status = 'cancelled';
  await booking.save();

  res.json({
    success: true,
    message: 'Booking cancelled successfully',
    data: booking
  });
});

// @desc    Get all bookings (admin/operator)
// @route   GET /api/bookings
// @access  Private/Admin/Operator
export const getAllBookings = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  let query = {};

  // If operator, only show bookings for their tours
  if (req.user.role === 'operator') {
    // First get all tours created by this operator
    const operatorTours = await Tour.find({ createdBy: req.user._id }).select('_id');
    const tourIds = operatorTours.map(tour => tour._id);
    query.tour = { $in: tourIds };
  }

  // Filter by status
  if (req.query.status) {
    query.status = req.query.status;
  }

  // Filter by date range
  if (req.query.startDate || req.query.endDate) {
    query.date = {};
    if (req.query.startDate) query.date.$gte = new Date(req.query.startDate);
    if (req.query.endDate) query.date.$lte = new Date(req.query.endDate);
  }

  const total = await Booking.countDocuments(query);
  const bookings = await Booking.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  // Calculate stats - for operators, only for their tours
  let statsMatch = {};
  if (req.user.role === 'operator') {
    const operatorTours = await Tour.find({ createdBy: req.user._id }).select('_id');
    const tourIds = operatorTours.map(tour => tour._id);
    statsMatch = { tour: { $in: tourIds } };
  }

  const stats = await Booking.aggregate([
    { $match: statsMatch },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$totalPrice' },
        totalBookings: { $sum: 1 },
        pendingBookings: {
          $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
        },
        confirmedBookings: {
          $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, 1, 0] }
        }
      }
    }
  ]);

  res.json({
    success: true,
    count: bookings.length,
    total,
    pages: Math.ceil(total / limit),
    currentPage: page,
    stats: stats[0] || {},
    data: bookings
  });
});

// @desc    Get booking stats
// @route   GET /api/bookings/stats
// @access  Private/Admin/Operator
export const getBookingStats = asyncHandler(async (req, res) => {
  // For operators, only show stats for their tours
  let matchStage = {};
  if (req.user.role === 'operator') {
    const operatorTours = await Tour.find({ createdBy: req.user._id }).select('_id');
    const tourIds = operatorTours.map(tour => tour._id);
    matchStage = { tour: { $in: tourIds } };
  }

  const stats = await Booking.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalRevenue: { $sum: '$totalPrice' }
      }
    }
  ]);

  const monthlyStats = await Booking.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' }
        },
        bookings: { $sum: 1 },
        revenue: { $sum: '$totalPrice' }
      }
    },
    { $sort: { '_id.year': -1, '_id.month': -1 } },
    { $limit: 12 }
  ]);

  res.json({
    success: true,
    data: {
      byStatus: stats,
      monthly: monthlyStats
    }
  });
});

// @desc    Assign booking to operator (Admin only)
// @route   PUT /api/bookings/:id/assign
// @access  Private/Admin
export const assignBookingToOperator = asyncHandler(async (req, res) => {
  const { operatorId } = req.body;

  if (!operatorId) {
    res.status(400);
    throw new Error('Please provide an operator ID');
  }

  let booking = await Booking.findById(req.params.id);

  if (!booking) {
    res.status(404);
    throw new Error('Booking not found');
  }

  // Verify operator exists and is approved
  const User = (await import('../models/User.js')).default;
  const operator = await User.findById(operatorId);
  
  if (!operator || operator.role !== 'operator') {
    res.status(400);
    throw new Error('Invalid operator');
  }

  if (!operator.isApproved) {
    res.status(400);
    throw new Error('Operator is not approved');
  }

  booking.assignedOperator = operatorId;
  booking.status = 'assigned';
  booking.operatorResponse = {
    status: 'pending',
    respondedAt: null,
    rejectionReason: null
  };
  await booking.save();

  // Re-fetch to get populated data
  booking = await Booking.findById(booking._id);

  res.json({
    success: true,
    message: `Booking assigned to ${operator.name}`,
    data: booking
  });
});

// @desc    Operator accepts booking
// @route   PUT /api/bookings/:id/accept
// @access  Private/Operator
export const acceptBooking = asyncHandler(async (req, res) => {
  let booking = await Booking.findById(req.params.id);

  if (!booking) {
    res.status(404);
    throw new Error('Booking not found');
  }

  // Verify this booking is assigned to this operator
  if (!booking.assignedOperator || booking.assignedOperator._id.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('This booking is not assigned to you');
  }

  if (booking.status !== 'assigned') {
    res.status(400);
    throw new Error('This booking cannot be accepted in its current state');
  }

  booking.status = 'accepted';
  booking.operatorResponse = {
    status: 'accepted',
    respondedAt: new Date(),
    rejectionReason: null
  };
  await booking.save();

  // Re-fetch to get populated data
  booking = await Booking.findById(booking._id);

  res.json({
    success: true,
    message: 'Booking accepted successfully',
    data: booking
  });
});

// @desc    Operator rejects booking
// @route   PUT /api/bookings/:id/reject
// @access  Private/Operator
export const rejectBooking = asyncHandler(async (req, res) => {
  const { reason } = req.body;

  let booking = await Booking.findById(req.params.id);

  if (!booking) {
    res.status(404);
    throw new Error('Booking not found');
  }

  // Verify this booking is assigned to this operator
  if (!booking.assignedOperator || booking.assignedOperator._id.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('This booking is not assigned to you');
  }

  if (booking.status !== 'assigned') {
    res.status(400);
    throw new Error('This booking cannot be rejected in its current state');
  }

  booking.status = 'rejected';
  booking.operatorResponse = {
    status: 'rejected',
    respondedAt: new Date(),
    rejectionReason: reason || 'No reason provided'
  };
  // Clear the assigned operator so admin can reassign
  booking.assignedOperator = null;
  await booking.save();

  // Re-fetch to get populated data
  booking = await Booking.findById(booking._id);

  res.json({
    success: true,
    message: 'Booking rejected',
    data: booking
  });
});

// @desc    Admin confirms booking (after operator accepts)
// @route   PUT /api/bookings/:id/confirm
// @access  Private/Admin
export const confirmBooking = asyncHandler(async (req, res) => {
  let booking = await Booking.findById(req.params.id);

  if (!booking) {
    res.status(404);
    throw new Error('Booking not found');
  }

  if (booking.status !== 'accepted') {
    res.status(400);
    throw new Error('Booking must be accepted by operator before confirmation');
  }

  booking.status = 'confirmed';
  await booking.save();

  // Re-fetch to get populated data
  booking = await Booking.findById(booking._id);

  res.json({
    success: true,
    message: 'Booking confirmed successfully',
    data: booking
  });
});

// @desc    Get operator's assigned bookings
// @route   GET /api/bookings/operator
// @access  Private/Operator
export const getOperatorBookings = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const query = { assignedOperator: req.user._id };

  // Filter by status
  if (req.query.status) {
    query.status = req.query.status;
  }

  const total = await Booking.countDocuments(query);
  const bookings = await Booking.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  res.json({
    success: true,
    count: bookings.length,
    total,
    pages: Math.ceil(total / limit),
    currentPage: page,
    data: bookings
  });
});
