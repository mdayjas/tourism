import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from './models/User.js';
import Tour from './models/Tour.js';
import Booking from './models/Booking.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/wanderlust';

// Sample users - Admin is pre-approved, vendors start as pending
const users = [
  {
    name: 'Admin User',
    email: 'admin@wanderlust.com',
    password: 'admin123',
    role: 'admin',
    isApproved: true,
    status: 'approved'
  },
  {
    name: 'John Traveler',
    email: 'john@example.com',
    password: 'user123',
    role: 'user',
    isApproved: true,
    status: 'approved'
  }
];

// Note: Operators should register via /api/auth/register-operator endpoint
// They will start with isApproved: false and status: 'pending'
// Admin must approve them before they can login or create tours

// Sample tours
const tours = [
  {
    title: 'Sunrise Hiking Adventure in the Swiss Alps',
    description: 'Experience the breathtaking beauty of the Swiss Alps on this unforgettable sunrise hiking adventure. Our expert guides will lead you through pristine mountain trails, past crystal-clear lakes, and to stunning viewpoints where you can witness the sun painting the peaks in golden hues. This tour is perfect for nature lovers and photography enthusiasts alike.',
    highlights: [
      'Watch the sunrise from a panoramic mountain viewpoint',
      'Hike through alpine meadows filled with wildflowers',
      'Enjoy a traditional Swiss breakfast at a mountain hut',
      'Learn about local flora and fauna from expert guides',
      'Capture stunning photos of the Matterhorn'
    ],
    itinerary: [
      { time: '04:30', activity: 'Hotel pickup and transfer to trailhead' },
      { time: '05:00', activity: 'Begin sunrise hike with headlamps' },
      { time: '06:30', activity: 'Arrive at viewpoint for sunrise' },
      { time: '07:30', activity: 'Traditional Swiss breakfast' },
      { time: '09:00', activity: 'Continue hiking through alpine meadows' },
      { time: '11:00', activity: 'Return to base and transfer back' }
    ],
    city: 'Zermatt',
    country: 'Switzerland',
    category: 'adventure',
    price: 189,
    duration: 7,
    maxGroupSize: 12,
    coverImage: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=800',
    images: [
      'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=800',
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800',
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800'
    ],
    rating: 4.9,
    numReviews: 127,
    included: ['Professional guide', 'Swiss breakfast', 'Hotel pickup/dropoff', 'Hiking poles'],
    notIncluded: ['Personal expenses', 'Travel insurance', 'Gratuities'],
    meetingPoint: 'Hotel lobby or Zermatt train station',
    languages: ['English', 'German', 'French'],
    featured: true,
    availability: true
  },
  {
    title: 'Ancient Rome Walking Tour & Colosseum Skip-the-Line',
    description: 'Step back in time and explore the wonders of Ancient Rome with our expert historian guides. Skip the long lines at the Colosseum and discover the secrets of gladiators, emperors, and the everyday life of ancient Romans. This comprehensive tour covers all the major landmarks of the Roman Forum and Palatine Hill.',
    highlights: [
      'Skip-the-line access to the Colosseum',
      'Expert historian guide brings ancient Rome to life',
      'Explore the Roman Forum and Palatine Hill',
      'Small group experience (max 15 people)',
      'Hear stories of gladiators and emperors'
    ],
    itinerary: [
      { time: '09:00', activity: 'Meet at designated meeting point' },
      { time: '09:15', activity: 'Skip-the-line entry to Colosseum' },
      { time: '10:30', activity: 'Explore the Roman Forum' },
      { time: '12:00', activity: 'Walk through Palatine Hill' },
      { time: '13:00', activity: 'Tour concludes at Arch of Constantine' }
    ],
    city: 'Rome',
    country: 'Italy',
    category: 'historical',
    price: 79,
    duration: 4,
    maxGroupSize: 15,
    coverImage: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800',
    images: [
      'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800',
      'https://images.unsplash.com/photo-1555992336-03a23c7b20ee?w=800',
      'https://images.unsplash.com/photo-1515542622106-78bda8ba0e5b?w=800'
    ],
    rating: 4.8,
    numReviews: 342,
    included: ['Skip-the-line tickets', 'Expert historian guide', 'Headsets for large groups'],
    notIncluded: ['Food and drinks', 'Gratuities', 'Hotel pickup'],
    meetingPoint: 'Piazza del Colosseo, near the Arch of Constantine',
    languages: ['English', 'Italian', 'Spanish'],
    featured: true,
    availability: true
  },
  {
    title: 'Tokyo Street Food & Culture Night Tour',
    description: 'Discover the vibrant nightlife and incredible street food scene of Tokyo on this immersive evening tour. From the neon-lit streets of Shinjuku to hidden izakayas in Golden Gai, experience authentic Japanese cuisine and culture with a local guide who knows all the best spots.',
    highlights: [
      'Sample 8+ different Japanese street foods',
      'Explore the famous Golden Gai district',
      'Visit a traditional izakaya',
      'Learn about Japanese food culture and etiquette',
      'Experience the electric atmosphere of Shinjuku at night'
    ],
    itinerary: [
      { time: '18:00', activity: 'Meet at Shinjuku Station East Exit' },
      { time: '18:15', activity: 'First stop: Yakitori alley' },
      { time: '19:00', activity: 'Explore Omoide Yokocho' },
      { time: '20:00', activity: 'Golden Gai bar hopping' },
      { time: '21:30', activity: 'Traditional izakaya experience' },
      { time: '22:30', activity: 'Tour ends in Shinjuku' }
    ],
    city: 'Tokyo',
    country: 'Japan',
    category: 'food',
    price: 125,
    duration: 4.5,
    maxGroupSize: 8,
    coverImage: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800',
    images: [
      'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800',
      'https://images.unsplash.com/photo-1551632436-cbf8dd35adfa?w=800',
      'https://images.unsplash.com/photo-1554797589-7241bb691973?w=800'
    ],
    rating: 4.9,
    numReviews: 89,
    included: ['All food tastings', 'Local guide', '2 alcoholic beverages', 'Bottled water'],
    notIncluded: ['Additional drinks', 'Hotel pickup/dropoff', 'Gratuities'],
    meetingPoint: 'Shinjuku Station East Exit, by the Studio Alta building',
    languages: ['English', 'Japanese'],
    featured: true,
    availability: true
  },
  {
    title: 'Santorini Sunset Sailing Cruise',
    description: 'Sail into the legendary Santorini sunset aboard a luxury catamaran. Cruise along the caldera, swim in hot springs, snorkel in crystal-clear waters, and enjoy a gourmet BBQ dinner as the sun paints the sky in shades of orange and pink. An unforgettable Greek island experience.',
    highlights: [
      'Sail along the stunning Santorini caldera',
      'Swim in volcanic hot springs',
      'Snorkel at Red and White beaches',
      'Gourmet BBQ dinner on board',
      'Watch the famous Santorini sunset from the water'
    ],
    itinerary: [
      { time: '14:30', activity: 'Board catamaran at Vlychada Marina' },
      { time: '15:00', activity: 'Sail to Red Beach for swimming' },
      { time: '16:00', activity: 'Visit White Beach and snorkeling' },
      { time: '17:00', activity: 'Hot springs swimming stop' },
      { time: '18:30', activity: 'BBQ dinner served on board' },
      { time: '20:00', activity: 'Sunset viewing and return' }
    ],
    city: 'Santorini',
    country: 'Greece',
    category: 'beach',
    price: 165,
    duration: 5,
    maxGroupSize: 20,
    coverImage: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800',
    images: [
      'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800',
      'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=800',
      'https://images.unsplash.com/photo-1601581875309-fafbf2d3ed3a?w=800'
    ],
    rating: 4.7,
    numReviews: 256,
    included: ['Catamaran cruise', 'BBQ dinner', 'Open bar', 'Snorkeling equipment', 'Towels'],
    notIncluded: ['Hotel transfers', 'Gratuities'],
    meetingPoint: 'Vlychada Marina, Santorini',
    languages: ['English', 'Greek'],
    featured: true,
    availability: true
  },
  {
    title: 'Bali Rice Terraces & Waterfall Adventure',
    description: 'Escape the tourist crowds and discover the authentic beauty of Bali on this full-day adventure. Trek through the iconic Tegallalang rice terraces, swim in hidden waterfalls, visit a traditional village, and enjoy a delicious Balinese lunch with stunning views.',
    highlights: [
      'Trek through UNESCO-listed Tegallalang rice terraces',
      'Swim in the stunning Tibumana Waterfall',
      'Visit a traditional Balinese village',
      'Enjoy authentic Balinese cuisine',
      'Swing over the jungle canopy'
    ],
    itinerary: [
      { time: '08:00', activity: 'Hotel pickup in Ubud area' },
      { time: '09:00', activity: 'Tegallalang Rice Terrace trek' },
      { time: '11:00', activity: 'Jungle swing experience' },
      { time: '12:30', activity: 'Balinese lunch with valley views' },
      { time: '14:00', activity: 'Tibumana Waterfall visit' },
      { time: '16:00', activity: 'Traditional village tour' },
      { time: '17:30', activity: 'Return to hotel' }
    ],
    city: 'Ubud',
    country: 'Indonesia',
    category: 'nature',
    price: 75,
    duration: 10,
    maxGroupSize: 10,
    coverImage: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800',
    images: [
      'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800',
      'https://images.unsplash.com/photo-1555400038-63f5ba517a47?w=800',
      'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=800'
    ],
    rating: 4.8,
    numReviews: 178,
    included: ['Hotel pickup/dropoff', 'Entrance fees', 'Balinese lunch', 'Bottled water', 'English guide'],
    notIncluded: ['Personal expenses', 'Gratuities', 'Travel insurance'],
    meetingPoint: 'Hotel pickup in Ubud, Sanur, or Seminyak area',
    languages: ['English', 'Indonesian'],
    featured: true,
    availability: true
  },
  {
    title: 'Paris Evening Eiffel Tower & Seine River Cruise',
    description: 'Experience the magic of Paris at night with this enchanting evening tour. Skip the lines at the Eiffel Tower, ascend to the second floor for panoramic city views, then cruise along the Seine River past illuminated monuments. The City of Light has never looked more beautiful.',
    highlights: [
      'Skip-the-line access to Eiffel Tower',
      'Panoramic views from the second floor',
      'One-hour Seine River cruise',
      'See Paris monuments illuminated at night',
      'Expert local guide'
    ],
    itinerary: [
      { time: '19:00', activity: 'Meet near Eiffel Tower' },
      { time: '19:15', activity: 'Skip-the-line entry and ascent' },
      { time: '20:30', activity: 'Free time on second floor' },
      { time: '21:00', activity: 'Walk to Seine River dock' },
      { time: '21:30', activity: 'Seine River cruise begins' },
      { time: '22:30', activity: 'Tour concludes at dock' }
    ],
    city: 'Paris',
    country: 'France',
    category: 'city',
    price: 135,
    duration: 3.5,
    maxGroupSize: 20,
    coverImage: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800',
    images: [
      'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800',
      'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=800',
      'https://images.unsplash.com/photo-1520939817895-060bdaf4fe1b?w=800'
    ],
    rating: 4.6,
    numReviews: 412,
    included: ['Skip-the-line Eiffel Tower tickets', 'Seine River cruise', 'Expert guide'],
    notIncluded: ['Food and drinks', 'Summit access', 'Gratuities'],
    meetingPoint: 'Statue of Gustave Eiffel, near the North pillar',
    languages: ['English', 'French', 'Spanish'],
    featured: true,
    availability: true
  },
  {
    title: 'Marrakech Medina & Souks Walking Tour',
    description: 'Navigate the labyrinthine streets of Marrakech\'s ancient medina with an expert local guide. Discover hidden riads, bustling souks, historic palaces, and the famous Jemaa el-Fnaa square. Immerse yourself in the colors, sounds, and aromas of this magical Moroccan city.',
    highlights: [
      'Explore the UNESCO-listed Medina',
      'Navigate the colorful souks with a local',
      'Visit Bahia Palace and Ben Youssef Madrasa',
      'Experience Jemaa el-Fnaa square',
      'Learn the art of haggling'
    ],
    itinerary: [
      { time: '09:00', activity: 'Meet at Jemaa el-Fnaa square' },
      { time: '09:30', activity: 'Explore the spice and textile souks' },
      { time: '11:00', activity: 'Visit Ben Youssef Madrasa' },
      { time: '12:00', activity: 'Traditional Moroccan tea break' },
      { time: '12:30', activity: 'Bahia Palace tour' },
      { time: '14:00', activity: 'Return to Jemaa el-Fnaa' }
    ],
    city: 'Marrakech',
    country: 'Morocco',
    category: 'cultural',
    price: 45,
    duration: 5,
    maxGroupSize: 12,
    coverImage: 'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=800',
    images: [
      'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=800',
      'https://images.unsplash.com/photo-1489749798305-4fea3ae63d43?w=800',
      'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=800'
    ],
    rating: 4.7,
    numReviews: 198,
    included: ['Local expert guide', 'Entrance fees', 'Moroccan mint tea'],
    notIncluded: ['Lunch', 'Personal shopping', 'Gratuities'],
    meetingPoint: 'Café de France, Jemaa el-Fnaa square',
    languages: ['English', 'French', 'Arabic'],
    featured: false,
    availability: true
  },
  {
    title: 'New York City Helicopter Tour',
    description: 'See the Big Apple from a whole new perspective on this thrilling helicopter tour over Manhattan. Soar past iconic landmarks including the Statue of Liberty, Empire State Building, Central Park, and the Brooklyn Bridge. An unforgettable New York experience.',
    highlights: [
      'Aerial views of the Statue of Liberty',
      'Fly past the Empire State Building',
      'See Central Park from above',
      'Views of Brooklyn Bridge and Manhattan skyline',
      'Professional pilot commentary'
    ],
    itinerary: [
      { time: 'Flexible', activity: 'Check-in at heliport (15 min before)' },
      { time: '+0:00', activity: 'Safety briefing' },
      { time: '+0:10', activity: 'Board helicopter and takeoff' },
      { time: '+0:15', activity: 'Fly over Manhattan landmarks' },
      { time: '+0:25', activity: 'Circle Statue of Liberty' },
      { time: '+0:30', activity: 'Return and landing' }
    ],
    city: 'New York',
    country: 'USA',
    category: 'adventure',
    price: 299,
    duration: 1,
    maxGroupSize: 6,
    coverImage: 'https://images.unsplash.com/photo-1534430480872-3498386e7856?w=800',
    images: [
      'https://images.unsplash.com/photo-1534430480872-3498386e7856?w=800',
      'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800',
      'https://images.unsplash.com/photo-1522083165195-3424ed129620?w=800'
    ],
    rating: 4.9,
    numReviews: 156,
    included: ['Helicopter flight', 'Pilot commentary', 'Photos allowed'],
    notIncluded: ['Hotel transfers', 'Gratuities'],
    meetingPoint: 'Downtown Manhattan Heliport, Pier 6',
    languages: ['English'],
    featured: true,
    availability: true
  },
  {
    title: 'Barcelona Gaudi Architecture Tour',
    description: 'Discover the genius of Antoni Gaudí on this comprehensive tour of his most famous works in Barcelona. Visit the stunning Sagrada Familia, explore the whimsical Park Güell, and admire Casa Batlló and La Pedrera. A must for architecture and art lovers.',
    highlights: [
      'Skip-the-line entry to Sagrada Familia',
      'Explore Park Güell with a guide',
      'See Casa Batlló and La Pedrera facades',
      'Learn about Gaudí\'s unique style',
      'Small group experience'
    ],
    itinerary: [
      { time: '09:00', activity: 'Meet at Sagrada Familia' },
      { time: '09:15', activity: 'Skip-the-line entry and tour' },
      { time: '11:00', activity: 'Transfer to Park Güell' },
      { time: '11:30', activity: 'Explore Park Güell' },
      { time: '13:00', activity: 'Lunch break (not included)' },
      { time: '14:30', activity: 'Walking tour of Passeig de Gràcia' },
      { time: '15:30', activity: 'Tour ends at Casa Batlló' }
    ],
    city: 'Barcelona',
    country: 'Spain',
    category: 'cultural',
    price: 95,
    duration: 6.5,
    maxGroupSize: 15,
    coverImage: 'https://images.unsplash.com/photo-1583422409516-2895a77efded?w=800',
    images: [
      'https://images.unsplash.com/photo-1583422409516-2895a77efded?w=800',
      'https://images.unsplash.com/photo-1564221710304-0b37c8b9d729?w=800',
      'https://images.unsplash.com/photo-1523531294919-4bcd7c65e216?w=800'
    ],
    rating: 4.8,
    numReviews: 287,
    included: ['Skip-the-line tickets', 'Expert guide', 'Metro tickets'],
    notIncluded: ['Lunch', 'Interior access to Casa Batlló', 'Gratuities'],
    meetingPoint: 'Sagrada Familia, Carrer de Sardenya entrance',
    languages: ['English', 'Spanish', 'Catalan'],
    featured: false,
    availability: true
  },
  {
    title: 'Dubai Desert Safari & BBQ Dinner',
    description: 'Experience the thrill of the Arabian desert on this action-packed safari adventure. Enjoy dune bashing in a 4x4, ride a camel, try sandboarding, and watch a stunning desert sunset. End the evening with a delicious BBQ dinner and traditional entertainment.',
    highlights: [
      'Thrilling 4x4 dune bashing',
      'Camel riding experience',
      'Sandboarding on golden dunes',
      'Stunning desert sunset views',
      'BBQ dinner with live entertainment'
    ],
    itinerary: [
      { time: '15:00', activity: 'Hotel pickup in Dubai' },
      { time: '16:00', activity: 'Arrive at desert, dune bashing begins' },
      { time: '17:00', activity: 'Camel riding and sandboarding' },
      { time: '18:00', activity: 'Sunset photo opportunity' },
      { time: '18:30', activity: 'Arrive at Bedouin camp' },
      { time: '19:00', activity: 'BBQ dinner and entertainment' },
      { time: '21:00', activity: 'Return to hotel' }
    ],
    city: 'Dubai',
    country: 'UAE',
    category: 'adventure',
    price: 85,
    duration: 6,
    maxGroupSize: 25,
    coverImage: 'https://images.unsplash.com/photo-1451337516015-6b6e9a44a8a3?w=800',
    images: [
      'https://images.unsplash.com/photo-1451337516015-6b6e9a44a8a3?w=800',
      'https://images.unsplash.com/photo-1547234935-80c7145ec969?w=800',
      'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800'
    ],
    rating: 4.6,
    numReviews: 534,
    included: ['Hotel pickup/dropoff', 'Dune bashing', 'Camel ride', 'BBQ dinner', 'Soft drinks'],
    notIncluded: ['Alcoholic beverages', 'Quad biking', 'Gratuities'],
    meetingPoint: 'Hotel pickup from Dubai hotels',
    languages: ['English', 'Arabic'],
    featured: true,
    availability: true
  },
  {
    title: 'Iceland Northern Lights Hunt',
    description: 'Chase the magical Aurora Borealis across the Icelandic wilderness with expert guides who know the best viewing spots. Travel away from city lights to maximize your chances of witnessing this incredible natural phenomenon. Hot chocolate and Icelandic treats included.',
    highlights: [
      'Expert guides maximize aurora viewing chances',
      'Travel to optimal viewing locations',
      'Learn about the science behind the lights',
      'Hot chocolate and traditional treats',
      'Professional photography tips'
    ],
    itinerary: [
      { time: '21:00', activity: 'Pickup from Reykjavik hotels' },
      { time: '21:30', activity: 'Drive to first viewing location' },
      { time: '22:00', activity: 'Aurora hunting begins' },
      { time: '00:00', activity: 'Hot chocolate and snacks' },
      { time: '01:00', activity: 'Continue hunting if needed' },
      { time: '02:00', activity: 'Return to Reykjavik' }
    ],
    city: 'Reykjavik',
    country: 'Iceland',
    category: 'nature',
    price: 95,
    duration: 5,
    maxGroupSize: 18,
    coverImage: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=800',
    images: [
      'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=800',
      'https://images.unsplash.com/photo-1483347756197-71ef80e95f73?w=800',
      'https://images.unsplash.com/photo-1504893524553-b855bce32c67?w=800'
    ],
    rating: 4.5,
    numReviews: 312,
    included: ['Hotel pickup/dropoff', 'Expert guide', 'Hot chocolate', 'Icelandic snacks'],
    notIncluded: ['Warm clothing', 'Tripod for photography', 'Gratuities'],
    meetingPoint: 'Hotel pickup in Reykjavik',
    languages: ['English', 'Icelandic'],
    featured: false,
    availability: true
  },
  {
    title: 'Machu Picchu Sunrise Tour from Cusco',
    description: 'Witness the mystical sunrise over Machu Picchu, one of the New Seven Wonders of the World. This early morning tour allows you to experience the ancient Incan citadel in the magical morning light before the crowds arrive. An expert guide reveals the secrets of this UNESCO World Heritage site.',
    highlights: [
      'Witness sunrise at Machu Picchu',
      'Beat the crowds with early entry',
      'Expert guide on Incan history',
      'Scenic train journey through Sacred Valley',
      'Free time to explore independently'
    ],
    itinerary: [
      { time: '04:00', activity: 'Depart Cusco by train' },
      { time: '06:00', activity: 'Arrive Aguas Calientes' },
      { time: '06:30', activity: 'Bus to Machu Picchu entrance' },
      { time: '07:00', activity: 'Enter Machu Picchu for sunrise' },
      { time: '07:30', activity: 'Guided tour of the citadel' },
      { time: '10:00', activity: 'Free time to explore' },
      { time: '12:00', activity: 'Return journey to Cusco' }
    ],
    city: 'Cusco',
    country: 'Peru',
    category: 'historical',
    price: 245,
    duration: 14,
    maxGroupSize: 16,
    coverImage: 'https://images.unsplash.com/photo-1587595431973-160d0d94add1?w=800',
    images: [
      'https://images.unsplash.com/photo-1587595431973-160d0d94add1?w=800',
      'https://images.unsplash.com/photo-1526392060635-9d6019884377?w=800',
      'https://images.unsplash.com/photo-1580619305218-8423a7ef79b4?w=800'
    ],
    rating: 4.9,
    numReviews: 423,
    included: ['Train tickets', 'Bus to Machu Picchu', 'Entrance fee', 'Expert guide', 'Breakfast box'],
    notIncluded: ['Lunch', 'Huayna Picchu climb', 'Gratuities'],
    meetingPoint: 'Cusco train station or hotel pickup',
    languages: ['English', 'Spanish'],
    featured: true,
    availability: true
  }
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB Atlas');

    // Clear existing data
    await User.deleteMany({});
    await Tour.deleteMany({});
    await Booking.deleteMany({});
    console.log('Cleared existing data');

    // Create users (admin and regular user only)
    const createdUsers = await User.create(users);
    console.log(`Created ${createdUsers.length} users`);

    // Tours collection is intentionally left EMPTY
    // Tours will only be created by approved operators
    console.log('Tours collection is empty (as required)');
    console.log('Bookings collection is empty');

    console.log('\n✅ Database seeded successfully!');
    console.log('\n📧 Test Accounts:');
    console.log('Admin: admin@wanderlust.com / admin123');
    console.log('User: john@example.com / user123');
    console.log('\n📝 Operator Registration Flow:');
    console.log('1. Register operator at POST /api/auth/register-operator');
    console.log('2. Operator appears in MongoDB Atlas with status: "pending"');
    console.log('3. Operator CANNOT login until approved');
    console.log('4. Admin approves at PUT /api/admin/operators/:id/approve');
    console.log('5. Operator can now login and create tours');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
