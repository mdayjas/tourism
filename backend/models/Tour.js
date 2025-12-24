import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  comment: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const tourSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a tour title'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please provide a description'],
    maxlength: [2000, 'Description cannot be more than 2000 characters']
  },
  highlights: [{
    type: String
  }],
  // Available options/packages for the tour (e.g., "Private Tour", "Group Tour", "VIP Experience")
  availableOptions: [{
    name: {
      type: String,
      required: true
    },
    description: String,
    priceModifier: {
      type: Number,
      default: 0 // Additional price on top of base price
    },
    maxGroupSize: Number
  }],
  // Detailed itinerary with timeline
  itinerary: [{
    time: String,
    title: String,
    activity: String,
    location: String,
    duration: String
  }],
  // About this activity - detailed description
  aboutActivity: {
    type: String,
    maxlength: [5000, 'About activity cannot be more than 5000 characters']
  },
  city: {
    type: String,
    required: [true, 'Please provide a city'],
    trim: true
  },
  country: {
    type: String,
    required: [true, 'Please provide a country'],
    trim: true
  },
  category: {
    type: String,
    enum: ['adventure', 'cultural', 'food', 'nature', 'city', 'beach', 'historical', 'wellness'],
    default: 'cultural'
  },
  price: {
    type: Number,
    required: [true, 'Please provide a price'],
    min: [0, 'Price cannot be negative']
  },
  duration: {
    type: Number,
    required: [true, 'Please provide duration in hours'],
    min: [1, 'Duration must be at least 1 hour']
  },
  maxGroupSize: {
    type: Number,
    default: 15
  },
  images: [{
    type: String
  }],
  coverImage: {
    type: String,
    default: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800'
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  numReviews: {
    type: Number,
    default: 0
  },
  reviews: [reviewSchema],
  availability: {
    type: Boolean,
    default: true
  },
  availableDates: [{
    type: Date
  }],
  // Tour package options (Half-Day, Full-Day, etc.)
  tourOptions: [{
    name: {
      type: String,
      required: true // e.g., "Half-Day Tour", "Full-Day Tour"
    },
    description: {
      type: String,
      default: ''
    },
    duration: {
      type: Number, // in hours
      required: true
    },
    price: {
      type: Number,
      required: true
    },
    originalPrice: {
      type: Number // for showing discount
    },
    includes: [{
      type: String // what's included in this option
    }],
    // Time slots available for this option
    timeSlots: [{
      time: {
        type: String,
        required: true // e.g., "8:00 AM", "9:00 AM"
      },
      maxCapacity: {
        type: Number,
        default: 15
      }
    }],
    guideLanguage: {
      type: String,
      default: 'English'
    },
    pickupIncluded: {
      type: Boolean,
      default: false
    }
  }],
  // State field for location matching
  state: {
    type: String,
    trim: true,
    default: ''
  },
  included: [{
    type: String
  }],
  notIncluded: [{
    type: String
  }],
  meetingPoint: {
    type: String,
    default: ''
  },
  languages: [{
    type: String,
    default: 'English'
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  featured: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index for search
tourSchema.index({ title: 'text', description: 'text', city: 'text' });

// Calculate average rating
tourSchema.methods.calculateAverageRating = function() {
  if (this.reviews.length === 0) {
    this.rating = 0;
    this.numReviews = 0;
  } else {
    const sum = this.reviews.reduce((acc, review) => acc + review.rating, 0);
    this.rating = Math.round((sum / this.reviews.length) * 10) / 10;
    this.numReviews = this.reviews.length;
  }
};

const Tour = mongoose.model('Tour', tourSchema);
export default Tour;
