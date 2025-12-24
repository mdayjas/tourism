import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  tour: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tour',
    required: true
  },
  // Operator assigned by admin to handle this booking
  assignedOperator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  date: {
    type: Date,
    required: [true, 'Please provide a booking date']
  },
  // Selected tour option (Half-Day, Full-Day, etc.)
  selectedOption: {
    name: String,
    duration: Number,
    price: Number
  },
  // Selected time slot for the booking
  timeSlot: {
    time: String,
    optionName: String // which option this slot belongs to
  },
  // Operator selected by user during booking (city-matched)
  selectedOperator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  numberOfGuests: {
    type: Number,
    required: [true, 'Please provide number of guests'],
    min: [1, 'At least 1 guest is required'],
    default: 1
  },
  totalPrice: {
    type: Number,
    required: true
  },
  // Enhanced status flow: pending → assigned → accepted → confirmed → completed
  status: {
    type: String,
    enum: ['pending', 'assigned', 'accepted', 'confirmed', 'rejected', 'cancelled', 'completed'],
    default: 'pending'
  },
  // Operator response to assignment
  operatorResponse: {
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending'
    },
    respondedAt: Date,
    rejectionReason: String
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded'],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: ['card', 'paypal', 'stripe'],
    default: 'card'
  },
  specialRequests: {
    type: String,
    default: ''
  },
  contactInfo: {
    name: String,
    email: String,
    phone: String
  },
  // Admin notes
  adminNotes: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

// Populate tour, user, assignedOperator, and selectedOperator on find
bookingSchema.pre(/^find/, function(next) {
  this.populate({
    path: 'tour',
    select: 'title city state coverImage price duration'
  }).populate({
    path: 'user',
    select: 'name email phone'
  }).populate({
    path: 'assignedOperator',
    select: 'name email phone businessName address'
  }).populate({
    path: 'selectedOperator',
    select: 'name email phone businessName address isApproved'
  });
  next();
});

const Booking = mongoose.model('Booking', bookingSchema);
export default Booking;
