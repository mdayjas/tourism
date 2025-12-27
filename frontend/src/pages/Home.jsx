import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  MagnifyingGlassIcon, 
  MapPinIcon,
  CalendarIcon,
  ArrowRightIcon,
  SparklesIcon,
  ShieldCheckIcon,
  CurrencyDollarIcon,
  HeartIcon
} from '@heroicons/react/24/outline';
import { StarIcon } from '@heroicons/react/24/solid';
import { tourAPI } from '../api/tour.api';
import TourCard from '../components/tours/TourCard';
import { TourCardSkeleton } from '../components/common/Skeleton';

const Home = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [featuredTours, setFeaturedTours] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [featuredRes, destRes] = await Promise.all([
          tourAPI.getFeaturedTours(),
          tourAPI.getDestinations()
        ]);
        setFeaturedTours(featuredRes.data || []);
        setDestinations(destRes.data || []);
      } catch (error) {
        console.error('Error fetching home data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/tours?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const features = [
    {
      icon: SparklesIcon,
      title: 'Curated Experiences',
      description: 'Hand-picked tours by travel experts for unforgettable memories'
    },
    {
      icon: ShieldCheckIcon,
      title: 'Secure Booking',
      description: 'Your payments are protected with industry-leading security'
    },
    {
      icon: CurrencyDollarIcon,
      title: 'Best Price Guarantee',
      description: 'Find a lower price? We\'ll match it and give you 10% off'
    },
    {
      icon: HeartIcon,
      title: '24/7 Support',
      description: 'Our travel experts are here to help you anytime, anywhere'
    }
  ];

  const categories = [
    { name: 'Adventure', image: 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=400', slug: 'adventure' },
    { name: 'Cultural', image: 'https://images.unsplash.com/photo-1533669955142-6a73332af4db?w=400', slug: 'cultural' },
    { name: 'Food & Wine', image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400', slug: 'food' },
    { name: 'Nature', image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400', slug: 'nature' },
    { name: 'City Tours', image: 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=400', slug: 'city' },
    { name: 'Beach', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400', slug: 'beach' },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1920"
            alt="Hero background"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900/80 via-slate-900/50 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />
        </div>

        {/* Content */}
        <div className="container-custom relative z-10 py-20">
          <div className="max-w-3xl">
            <span className="inline-flex items-center px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm text-white text-sm font-medium mb-6">
              <SparklesIcon className="w-4 h-4 mr-2" />
              Discover 10,000+ experiences worldwide
            </span>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold text-white mb-6 leading-tight">
              Unforgettable Travel
              <span className="block bg-gradient-to-r from-primary-400 to-accent-400 bg-clip-text text-transparent">
                Experiences Await
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-slate-200 mb-10 max-w-2xl">
              From hidden gems to iconic landmarks, discover extraordinary tours and activities that will make your journey truly memorable.
            </p>

            {/* Search Box */}
            <form onSubmit={handleSearch} className="glass rounded-2xl p-2 max-w-2xl">
              <div className="flex flex-col md:flex-row gap-2">
                <div className="flex-1 relative">
                  <MapPinIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Where do you want to go?"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-white rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-primary px-8 py-4"
                >
                  <MagnifyingGlassIcon className="w-5 h-5 md:mr-2" />
                  <span className="hidden md:inline">Search</span>
                </button>
              </div>
            </form>

            {/* Popular searches */}
            <div className="mt-6 flex flex-wrap gap-2">
              <span className="text-slate-300 text-sm">Popular:</span>
              {['Paris', 'Tokyo', 'Rome', 'Bali'].map((city) => (
                <Link
                  key={city}
                  to={`/tours?city=${city}`}
                  className="px-3 py-1 rounded-full bg-white/10 text-white text-sm hover:bg-white/20 transition-colors"
                >
                  {city}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-8 h-12 rounded-full border-2 border-white/30 flex items-start justify-center p-2">
            <div className="w-1 h-3 bg-white/50 rounded-full animate-pulse" />
          </div>
        </div>
      </section>

      {/* Features Section - White wave background */}
      <section className="py-16 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #f8f9fa 0%, #ffffff 50%, #f0f4f8 100%)' }}>
        {/* Decorative wave lines */}
        <div className="absolute inset-0 opacity-30">
          <svg className="absolute bottom-0 left-0 w-full h-32" viewBox="0 0 1440 120" preserveAspectRatio="none">
            <path d="M0,60 C360,120 720,0 1080,60 C1260,90 1380,30 1440,60 L1440,120 L0,120 Z" fill="rgba(200,210,220,0.3)"/>
          </svg>
          <svg className="absolute top-0 right-0 w-1/2 h-24" viewBox="0 0 720 80" preserveAspectRatio="none">
            <path d="M0,40 C180,80 360,0 540,40 C630,60 690,20 720,40" stroke="rgba(180,200,220,0.4)" strokeWidth="1" fill="none"/>
          </svg>
        </div>
        <div className="container-custom">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center">
                <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary-100 to-accent-100 flex items-center justify-center">
                  <feature.icon className="w-7 h-7 text-primary-600" />
                </div>
                <h3 className="font-display font-semibold text-slate-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-slate-500">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section - Purple glow background */}
      <section className="section-padding relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #0a0a0a 0%, #1a0a2e 30%, #2d1b4e 50%, #1a0a2e 70%, #0a0a0a 100%)' }}>
        <div className="container-custom">
          {/* Purple glow effect */}
          <div className="absolute top-0 right-0 w-3/4 h-full">
            <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-purple-600 rounded-full filter blur-[150px] opacity-40"></div>
            <div className="absolute bottom-1/4 right-1/3 w-64 h-64 bg-violet-500 rounded-full filter blur-[100px] opacity-30"></div>
          </div>
          
          <div className="text-center mb-12 relative z-10">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">
              Explore by Category
            </h2>
            <p className="text-slate-300 max-w-2xl mx-auto">
              Find your perfect adventure from our diverse collection of experiences
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 relative z-10">
            {categories.map((category) => (
              <Link
                key={category.slug}
                to={`/tours?category=${category.slug}`}
                className="group relative rounded-2xl overflow-hidden aspect-[4/5]"
              >
                <img
                  src={category.image}
                  alt={category.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <h3 className="text-white font-display font-semibold text-lg">
                    {category.name}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Tours Section - Blue wave background */}
      <section className="section-padding relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #003366 0%, #004080 30%, #0059b3 50%, #004080 70%, #003366 100%)' }}>
        {/* Decorative wave lines */}
        <div className="absolute inset-0 opacity-20">
          <svg className="absolute bottom-0 left-0 w-full h-40" viewBox="0 0 1440 160" preserveAspectRatio="none">
            <path d="M0,80 C240,160 480,0 720,80 C960,160 1200,0 1440,80" stroke="rgba(255,255,255,0.3)" strokeWidth="1" fill="none"/>
            <path d="M0,100 C300,40 600,140 900,80 C1100,40 1300,120 1440,100" stroke="rgba(255,255,255,0.2)" strokeWidth="1" fill="none"/>
          </svg>
          <svg className="absolute top-0 right-0 w-3/4 h-32" viewBox="0 0 1080 120" preserveAspectRatio="none">
            <path d="M0,60 C270,0 540,120 810,60 C945,30 1035,90 1080,60" stroke="rgba(255,255,255,0.25)" strokeWidth="1" fill="none"/>
          </svg>
        </div>
        <div className="container-custom">
          <div className="flex items-end justify-between mb-12 relative z-10">
            <div>
              <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">
                Featured Experiences
              </h2>
              <p className="text-slate-200 max-w-2xl">
                Our most loved tours, handpicked for extraordinary adventures
              </p>
            </div>
            <Link
              to="/tours?featured=true"
              className="hidden md:flex items-center text-white font-semibold hover:text-primary-200 transition-colors"
            >
              View all
              <ArrowRightIcon className="w-5 h-5 ml-2" />
            </Link>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
            {loading ? (
              [...Array(4)].map((_, i) => <TourCardSkeleton key={i} />)
            ) : (
              featuredTours.slice(0, 4).map((tour) => (
                <TourCard key={tour._id} tour={tour} />
              ))
            )}
          </div>

          <div className="mt-8 text-center md:hidden relative z-10">
            <Link to="/tours?featured=true" className="btn-secondary">
              View all experiences
            </Link>
          </div>
        </div>
      </section>

      {/* Popular Destinations - White wave background */}
      <section className="section-padding relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #f8f9fa 0%, #ffffff 50%, #f0f4f8 100%)' }}>
        {/* Decorative wave lines */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Top right wave */}
          <svg className="absolute top-0 right-0 w-1/2 h-40" viewBox="0 0 600 160" preserveAspectRatio="none">
            <path d="M0,80 C100,40 200,120 300,80 C400,40 500,100 600,60" stroke="rgba(180,200,220,0.4)" strokeWidth="1" fill="none"/>
            <path d="M0,100 C150,60 300,140 450,80 C550,40 580,100 600,80" stroke="rgba(160,180,200,0.3)" strokeWidth="1" fill="none"/>
            <path d="M0,60 C120,100 240,20 360,80 C480,140 540,60 600,100" stroke="rgba(170,190,210,0.25)" strokeWidth="1" fill="none"/>
          </svg>
          {/* Bottom left wave */}
          <svg className="absolute bottom-0 left-0 w-2/3 h-48" viewBox="0 0 800 180" preserveAspectRatio="none">
            <path d="M0,90 C200,150 400,30 600,90 C700,120 760,60 800,90" stroke="rgba(180,200,220,0.4)" strokeWidth="1" fill="none"/>
            <path d="M0,120 C150,60 350,150 550,90 C650,50 750,110 800,70" stroke="rgba(160,180,200,0.3)" strokeWidth="1" fill="none"/>
            <path d="M0,60 C100,120 300,40 500,100 C650,140 750,80 800,120" stroke="rgba(170,190,210,0.25)" strokeWidth="1" fill="none"/>
          </svg>
        </div>
        <div className="container-custom relative z-10">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-slate-900 mb-4">
              Popular Destinations
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto">
              Explore trending destinations loved by travelers worldwide
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {loading ? (
              [...Array(4)].map((_, i) => (
                <div key={i} className="skeleton h-64 rounded-2xl" />
              ))
            ) : (
              destinations.slice(0, 4).map((dest, index) => (
                <Link
                  key={index}
                  to={`/tours?city=${dest.city}`}
                  className="group relative rounded-2xl overflow-hidden h-64"
                >
                  <img
                    src={dest.image}
                    alt={dest.city}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6">
                    <h3 className="text-white font-display font-bold text-xl mb-1">
                      {dest.city}
                    </h3>
                    <p className="text-slate-300 text-sm">
                      {dest.country} • {dest.tourCount} tours
                    </p>
                    <p className="text-primary-400 font-semibold mt-2">
                      From ${dest.avgPrice}
                    </p>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section-padding bg-gradient-to-br from-primary-600 via-primary-700 to-accent-700">
        <div className="container-custom text-center">
          <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-6">
            Ready for Your Next Adventure?
          </h2>
          <p className="text-primary-100 text-lg mb-8 max-w-2xl mx-auto">
            Join millions of travelers who have discovered extraordinary experiences with Tripe
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/tours" className="btn-secondary">
              Explore Tours
            </Link>
            <Link to="/register" className="bg-white/10 backdrop-blur-sm text-white font-semibold px-6 py-3 rounded-xl hover:bg-white/20 transition-colors">
              Create Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
