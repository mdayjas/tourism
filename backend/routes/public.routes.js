import express from 'express';
import User from '../models/User.js';
import Booking from '../models/Booking.js';
import asyncHandler from '../utils/asyncHandler.js';

const router = express.Router();

// @desc    Get all approved operators (public)
// @route   GET /api/public/operators
// @access  Public
router.get('/operators', asyncHandler(async (req, res) => {
  const operators = await User.find({ 
    role: 'operator', 
    isApproved: true,
    status: 'approved'
  })
  .select('name businessName phone address createdAt')
  .sort({ createdAt: -1 });

  res.json({
    success: true,
    count: operators.length,
    data: operators
  });
}));

// @desc    Get approved operators by city (for tour booking)
// @route   GET /api/public/operators/city/:city
// @access  Public
router.get('/operators/city/:city', asyncHandler(async (req, res) => {
  const { city } = req.params;
  const { state } = req.query;
  
  // Build query - case-insensitive city matching
  const query = { 
    role: 'operator', 
    isApproved: true,
    status: 'approved',
    'address.city': { $regex: new RegExp(`^${city}$`, 'i') }
  };
  
  // Optionally filter by state as well
  if (state) {
    query['address.state'] = { $regex: new RegExp(`^${state}$`, 'i') };
  }

  const operators = await User.find(query)
    .select('name businessName phone email address createdAt')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    count: operators.length,
    data: operators
  });
}));

// @desc    Get booked time slots for a tour on a specific date
// @route   GET /api/public/tours/:tourId/booked-slots
// @access  Public
router.get('/tours/:tourId/booked-slots', asyncHandler(async (req, res) => {
  const { tourId } = req.params;
  const { date } = req.query;
  
  if (!date) {
    return res.status(400).json({
      success: false,
      message: 'Date is required'
    });
  }
  
  // Get start and end of the selected date
  const selectedDate = new Date(date);
  const startOfDay = new Date(selectedDate.setHours(0, 0, 0, 0));
  const endOfDay = new Date(selectedDate.setHours(23, 59, 59, 999));
  
  // Find all bookings for this tour on this date that are not cancelled
  const bookings = await Booking.find({
    tour: tourId,
    date: { $gte: startOfDay, $lte: endOfDay },
    status: { $nin: ['cancelled', 'rejected'] }
  }).select('timeSlot selectedOption numberOfGuests');
  
  // Extract booked slots with their capacity usage
  const bookedSlots = bookings.map(booking => ({
    time: booking.timeSlot?.time,
    optionName: booking.timeSlot?.optionName || booking.selectedOption?.name,
    guestsBooked: booking.numberOfGuests
  })).filter(slot => slot.time);
  
  res.json({
    success: true,
    date: date,
    bookedSlots
  });
}));

export default router;
