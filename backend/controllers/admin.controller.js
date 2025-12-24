import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';

// @desc    Get all pending operators
// @route   GET /api/admin/operators/pending
// @access  Private/Admin
export const getPendingOperators = asyncHandler(async (req, res) => {
  const operators = await User.find({
    role: 'operator',
    status: 'pending'
  }).select('-password').sort({ createdAt: -1 });

  res.json({
    success: true,
    count: operators.length,
    data: operators
  });
});

// @desc    Get all operators
// @route   GET /api/admin/operators
// @access  Private/Admin
export const getAllOperators = asyncHandler(async (req, res) => {
  const { status } = req.query;
  
  let query = { role: 'operator' };
  
  if (status && ['pending', 'approved', 'rejected'].includes(status)) {
    query.status = status;
  }

  const operators = await User.find(query)
    .select('-password')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    count: operators.length,
    data: operators
  });
});

// @desc    Get single operator
// @route   GET /api/admin/operators/:id
// @access  Private/Admin
export const getOperator = asyncHandler(async (req, res) => {
  const operator = await User.findOne({
    _id: req.params.id,
    role: 'operator'
  }).select('-password');

  if (!operator) {
    res.status(404);
    throw new Error('Operator not found');
  }

  res.json({
    success: true,
    data: operator
  });
});

// @desc    Approve operator
// @route   PUT /api/admin/operators/:id/approve
// @access  Private/Admin
export const approveOperator = asyncHandler(async (req, res) => {
  const operator = await User.findOne({
    _id: req.params.id,
    role: 'operator'
  });

  if (!operator) {
    res.status(404);
    throw new Error('Operator not found');
  }

  if (operator.isApproved) {
    res.status(400);
    throw new Error('Operator is already approved');
  }

  operator.isApproved = true;
  operator.status = 'approved';
  await operator.save();

  res.json({
    success: true,
    message: 'Operator approved successfully',
    data: {
      _id: operator._id,
      name: operator.name,
      email: operator.email,
      businessName: operator.businessName,
      role: operator.role,
      isApproved: operator.isApproved,
      status: operator.status
    }
  });
});

// @desc    Reject operator
// @route   PUT /api/admin/operators/:id/reject
// @access  Private/Admin
export const rejectOperator = asyncHandler(async (req, res) => {
  const operator = await User.findOne({
    _id: req.params.id,
    role: 'operator'
  });

  if (!operator) {
    res.status(404);
    throw new Error('Operator not found');
  }

  operator.isApproved = false;
  operator.status = 'rejected';
  await operator.save();

  res.json({
    success: true,
    message: 'Operator rejected',
    data: {
      _id: operator._id,
      name: operator.name,
      email: operator.email,
      businessName: operator.businessName,
      role: operator.role,
      isApproved: operator.isApproved,
      status: operator.status
    }
  });
});

// @desc    Get operator stats
// @route   GET /api/admin/operators/stats
// @access  Private/Admin
export const getOperatorStats = asyncHandler(async (req, res) => {
  const stats = await User.aggregate([
    { $match: { role: 'operator' } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);

  const formattedStats = {
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0
  };

  stats.forEach(stat => {
    formattedStats[stat._id] = stat.count;
    formattedStats.total += stat.count;
  });

  res.json({
    success: true,
    data: formattedStats
  });
});
