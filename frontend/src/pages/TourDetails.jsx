import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import {
  MapPinIcon,
  ClockIcon,
  UserGroupIcon,
  LanguageIcon,
  CalendarIcon,
  CheckCircleIcon,
  XCircleIcon,
  StarIcon as StarOutlineIcon,
  ShareIcon,
  HeartIcon,
  PhoneIcon,
  EnvelopeIcon,
  BuildingOfficeIcon,
  XMarkIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  ArrowRightIcon,
  TicketIcon
} from '@heroicons/react/24/outline';
import { StarIcon, CheckBadgeIcon } from '@heroicons/react/24/solid';
import { tourAPI } from '../api/tour.api';
import { bookingAPI } from '../api/booking.api';
import { publicAPI } from '../api/admin.api';
import { useAuth } from '../hooks/useAuth';
import TourGallery from '../components/tours/TourGallery';
import { TourDetailsSkeleton } from '../components/common/Skeleton';
import Button from '../components/common/Button';

const TourDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  
  const [tour, setTour] = useState(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [showOperatorModal, setShowOperatorModal] = useState(false);
  
  // States for tour options and booking
  const [cityOperators, setCityOperators] = useState([]);
  const [loadingOperators, setLoadingOperators] = useState(false);
  const [selectedOperator, setSelectedOperator] = useState(null);
  const [selectedOption, setSelectedOption] = useState(null);
  const [expandedOption, setExpandedOption] = useState(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(null);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    defaultValues: {
      date: '',
      numberOfGuests: 1,
      specialRequests: ''
    }
  });

  const { register: registerReview, handleSubmit: handleSubmitReview, reset: resetReview } = useForm({
    defaultValues: {
      rating: 5,
      comment: ''
    }
  });

  const numberOfGuests = watch('numberOfGuests');
  const selectedDate = watch('date');

  useEffect(() => {
    const fetchTour = async () => {
      try {
        const response = await tourAPI.getTour(id);
        setTour(response.data);
      } catch (error) {
        console.error('Error fetching tour:', error);
        toast.error('Tour not found');
        navigate('/tours');
      } finally {
        setLoading(false);
      }
    };

    fetchTour();
  }, [id, navigate]);

  // Fetch operators matching tour city when tour is loaded
  useEffect(() => {
    const fetchCityOperators = async () => {
      if (!tour?.city) return;
      
      setLoadingOperators(true);
      try {
        const response = await publicAPI.getOperatorsByCity(tour.city, tour.state);
        setCityOperators(response.data || []);
      } catch (error) {
        console.error('Error fetching operators:', error);
        setCityOperators([]);
      } finally {
        setLoadingOperators(false);
      }
    };

    fetchCityOperators();
  }, [tour?.city, tour?.state]);

  // Fetch booked slots when date changes
  useEffect(() => {
    const fetchBookedSlots = async () => {
      if (!selectedDate || !id) return;
      
      setLoadingSlots(true);
      try {
        const response = await publicAPI.getBookedSlots(id, selectedDate);
        setBookedSlots(response.bookedSlots || []);
      } catch (error) {
        console.error('Error fetching booked slots:', error);
        setBookedSlots([]);
      } finally {
        setLoadingSlots(false);
      }
    };

    fetchBookedSlots();
    // Reset time slot selection when date changes
    setSelectedTimeSlot(null);
  }, [selectedDate, id]);

  // Check if a time slot is booked
  const isSlotBooked = (time, optionName) => {
    return bookedSlots.some(slot => 
      slot.time === time && slot.optionName === optionName
    );
  };

  const onBookingSubmit = async (data) => {
    if (!isAuthenticated) {
      toast.error('Please login to book this tour');
      navigate('/login', { state: { from: `/tours/${id}` } });
      return;
    }

    if (!selectedOption) {
      toast.error('Please select a tour option');
      return;
    }

    if (!selectedTimeSlot) {
      toast.error('Please select a time slot');
      return;
    }

    // Require operator selection if operators are available
    if (cityOperators.length > 0 && !selectedOperator) {
      toast.error('Please select a tour guide to proceed with booking');
      return;
    }

    setBooking(true);
    try {
      await bookingAPI.createBooking({
        tourId: id,
        date: data.date,
        numberOfGuests: parseInt(data.numberOfGuests),
        specialRequests: data.specialRequests,
        selectedOption: {
          name: selectedOption.name,
          duration: selectedOption.duration,
          price: selectedOption.price
        },
        timeSlot: {
          time: selectedTimeSlot,
          optionName: selectedOption.name
        },
        selectedOperatorId: selectedOperator?._id || null
      });
      toast.success('Booking created! Confirmation request sent to operator.');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Booking failed');
    } finally {
      setBooking(false);
    }
  };

  const onReviewSubmit = async (data) => {
    if (!isAuthenticated) {
      toast.error('Please login to leave a review');
      return;
    }

    setSubmittingReview(true);
    try {
      const response = await tourAPI.addReview(id, data);
      setTour(response.data);
      toast.success('Review submitted successfully!');
      setShowReviewForm(false);
      resetReview();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  // Helper function to calculate dynamic itinerary times based on selected time slot
  const calculateItineraryTime = (baseTime, offsetMinutes) => {
    if (!selectedTimeSlot || !baseTime) return baseTime;
    
    // Parse the selected time slot (e.g., "8:00 AM")
    const timeMatch = selectedTimeSlot.match(/(\d+):(\d+)\s*(AM|PM)/i);
    if (!timeMatch) return baseTime;
    
    let hours = parseInt(timeMatch[1]);
    const minutes = parseInt(timeMatch[2]);
    const period = timeMatch[3].toUpperCase();
    
    // Convert to 24-hour format
    if (period === 'PM' && hours !== 12) hours += 12;
    if (period === 'AM' && hours === 12) hours = 0;
    
    // Add offset
    const totalMinutes = hours * 60 + minutes + offsetMinutes;
    let newHours = Math.floor(totalMinutes / 60) % 24;
    const newMinutes = totalMinutes % 60;
    
    // Convert back to 12-hour format
    const newPeriod = newHours >= 12 ? 'PM' : 'AM';
    if (newHours > 12) newHours -= 12;
    if (newHours === 0) newHours = 12;
    
    return `${newHours}:${newMinutes.toString().padStart(2, '0')} ${newPeriod}`;
  };

  // Parse duration string to minutes (e.g., "30 mins" -> 30, "1 hour" -> 60)
  const parseDurationToMinutes = (duration) => {
    if (!duration) return 30;
    const hourMatch = duration.match(/(\d+)\s*hour/i);
    const minMatch = duration.match(/(\d+)\s*min/i);
    let total = 0;
    if (hourMatch) total += parseInt(hourMatch[1]) * 60;
    if (minMatch) total += parseInt(minMatch[1]);
    return total || 30;
  };

  // Calculate cumulative offset for each itinerary item
  const getItineraryWithDynamicTimes = () => {
    if (!tour.itinerary || !selectedTimeSlot) return tour.itinerary;
    
    let cumulativeOffset = 0;
    return tour.itinerary.map((item, index) => {
      const dynamicTime = calculateItineraryTime(item.time, cumulativeOffset);
      const duration = parseDurationToMinutes(item.duration);
      cumulativeOffset += duration;
      return { ...item, dynamicTime };
    });
  };

  if (loading) {
    return <TourDetailsSkeleton />;
  }

  if (!tour) {
    return null;
  }

  const totalPrice = tour.price * (numberOfGuests || 1);
  const hasUserReviewed = tour.reviews?.some(r => r.user?._id === user?._id);
  const dynamicItinerary = getItineraryWithDynamicTimes();

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Gallery */}
      <div className="container-custom py-6">
        <TourGallery images={tour.images} title={tour.title} />
      </div>

      {/* Content */}
      <div className="container-custom pb-16">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Header */}
            <div>
              <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
                <MapPinIcon className="w-4 h-4" />
                <span>{tour.city}, {tour.country}</span>
                <span className="px-2 py-0.5 rounded-full bg-primary-100 text-primary-700 text-xs font-medium capitalize">
                  {tour.category}
                </span>
              </div>
              
              <h1 className="text-3xl md:text-4xl font-display font-bold text-slate-900 mb-4">
                {tour.title}
              </h1>

              <div className="flex flex-wrap items-center gap-6 text-sm">
                <div className="flex items-center">
                  <StarIcon className="w-5 h-5 text-amber-400 mr-1" />
                  <span className="font-semibold text-slate-900">{tour.rating.toFixed(1)}</span>
                  <span className="text-slate-500 ml-1">({tour.numReviews} reviews)</span>
                </div>
                <div className="flex items-center text-slate-600">
                  <ClockIcon className="w-5 h-5 mr-1" />
                  <span>{tour.duration} hours</span>
                </div>
                <div className="flex items-center text-slate-600">
                  <UserGroupIcon className="w-5 h-5 mr-1" />
                  <span>Max {tour.maxGroupSize} people</span>
                </div>
                <div className="flex items-center text-slate-600">
                  <LanguageIcon className="w-5 h-5 mr-1" />
                  <span>{tour.languages?.join(', ')}</span>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex gap-3 mt-6">
                <button className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors">
                  <ShareIcon className="w-5 h-5 text-slate-600" />
                  <span className="text-sm font-medium text-slate-700">Share</span>
                </button>
                <button className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors">
                  <HeartIcon className="w-5 h-5 text-slate-600" />
                  <span className="text-sm font-medium text-slate-700">Save</span>
                </button>
              </div>
            </div>

            {/* Description */}
            <div className="card p-6">
              <h2 className="text-xl font-display font-semibold text-slate-900 mb-4">
                About this experience
              </h2>
              <p className="text-slate-600 leading-relaxed whitespace-pre-line">
                {tour.description}
              </p>
            </div>

            {/* Highlights */}
            {tour.highlights?.length > 0 && (
              <div className="card p-6">
                <h2 className="text-xl font-display font-semibold text-slate-900 mb-4">
                  Highlights
                </h2>
                <ul className="space-y-3">
                  {tour.highlights.map((highlight, index) => (
                    <li key={index} className="flex items-start">
                      <CheckCircleIcon className="w-5 h-5 text-green-500 mr-3 flex-shrink-0 mt-0.5" />
                      <span className="text-slate-600">{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Itinerary - Dynamic Times Based on Selected Time Slot */}
            {tour.itinerary?.length > 0 && (
              <div className="card p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-display font-semibold text-slate-900">
                    Itinerary
                  </h2>
                  {selectedTimeSlot && selectedOption && (
                    <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-primary-100 text-primary-700 text-sm font-medium">
                      <ClockIcon className="w-4 h-4 mr-1" />
                      Starting at {selectedTimeSlot}
                    </span>
                  )}
                </div>

                {/* Prompt to select time slot */}
                {!selectedTimeSlot && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
                    <p className="text-amber-800 text-sm flex items-center">
                      <CalendarIcon className="w-5 h-5 mr-2" />
                      Select a date and time slot below to see your personalized itinerary schedule
                    </p>
                  </div>
                )}

                <div className="relative">
                  {(dynamicItinerary || tour.itinerary).map((item, index) => (
                    <div key={index} className="relative flex items-start group">
                      {/* Timeline connector */}
                      <div className="flex flex-col items-center mr-4">
                        {/* Circle indicator */}
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center z-10 shadow-md transition-all duration-300 ${
                          index === 0 
                            ? 'bg-gradient-to-br from-primary-500 to-primary-600 text-white' 
                            : 'bg-white border-2 border-primary-400 text-primary-600 group-hover:bg-primary-50'
                        }`}>
                          <span className="text-sm font-bold">{index + 1}</span>
                        </div>
                        {/* Vertical line with arrow */}
                        {index < tour.itinerary.length - 1 && (
                          <div className="relative w-0.5 h-full min-h-[80px] bg-gradient-to-b from-primary-400 to-primary-200">
                            {/* Arrow indicator */}
                            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1">
                              <ArrowRightIcon className="w-4 h-4 text-primary-400 rotate-90" />
                            </div>
                          </div>
                        )}
                      </div>
                      
                      {/* Content card */}
                      <div className={`flex-1 pb-6 ${index < tour.itinerary.length - 1 ? 'mb-2' : ''}`}>
                        <div className="bg-gradient-to-r from-slate-50 to-white rounded-xl p-4 border border-slate-100 shadow-sm hover:shadow-md transition-shadow duration-300">
                          {/* Time badge - Shows dynamic time if selected */}
                          <div className="flex items-center gap-3 mb-2">
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${
                              selectedTimeSlot 
                                ? 'bg-green-100 text-green-700' 
                                : 'bg-primary-100 text-primary-700'
                            }`}>
                              <ClockIcon className="w-4 h-4 mr-1" />
                              {item.dynamicTime || item.time}
                            </span>
                            {item.duration && (
                              <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded-full">
                                {item.duration}
                              </span>
                            )}
                          </div>
                          
                          {/* Title */}
                          {item.title && (
                            <h4 className="font-semibold text-slate-900 mb-1">{item.title}</h4>
                          )}
                          
                          {/* Activity description */}
                          <p className="text-slate-600">{item.activity}</p>
                          
                          {/* Location */}
                          {item.location && (
                            <div className="flex items-center mt-2 text-sm text-slate-500">
                              <MapPinIcon className="w-4 h-4 mr-1 text-primary-500" />
                              {item.location}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Tour end time indicator */}
                {selectedTimeSlot && selectedOption && (
                  <div className="mt-4 flex items-center justify-center">
                    <div className="bg-gradient-to-r from-primary-500 to-accent-500 text-white px-4 py-2 rounded-full text-sm font-medium shadow-md">
                      Tour ends at approximately {calculateItineraryTime(selectedTimeSlot, (selectedOption.duration || tour.duration) * 60)}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* What's Included */}
            <div className="card p-6">
              <h2 className="text-xl font-display font-semibold text-slate-900 mb-4">
                What's Included
              </h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-medium text-slate-900 mb-3">Included</h3>
                  <ul className="space-y-2">
                    {tour.included?.map((item, index) => (
                      <li key={index} className="flex items-center text-slate-600">
                        <CheckCircleIcon className="w-5 h-5 text-green-500 mr-2" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="font-medium text-slate-900 mb-3">Not Included</h3>
                  <ul className="space-y-2">
                    {tour.notIncluded?.map((item, index) => (
                      <li key={index} className="flex items-center text-slate-600">
                        <XCircleIcon className="w-5 h-5 text-red-400 mr-2" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Meeting Point */}
            {tour.meetingPoint && (
              <div className="card p-6">
                <h2 className="text-xl font-display font-semibold text-slate-900 mb-4">
                  Meeting Point
                </h2>
                <div className="flex items-start">
                  <MapPinIcon className="w-5 h-5 text-primary-600 mr-3 flex-shrink-0 mt-0.5" />
                  <p className="text-slate-600">{tour.meetingPoint}</p>
                </div>
              </div>
            )}

            {/* Tour Options - GetYourGuide Style */}
            <div id="tour-options" className="card p-6">
              <h2 className="text-xl font-display font-semibold text-slate-900 mb-6">
                Select Your Experience
              </h2>
              
              {!selectedDate && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4">
                  <p className="text-amber-800 text-sm">
                    <CalendarIcon className="w-4 h-4 inline mr-1" />
                    Please select a date above to see available time slots
                  </p>
                </div>
              )}

              <form onSubmit={handleSubmit(onBookingSubmit)}>
                <div className="space-y-4">
                  {tour.tourOptions?.length > 0 ? (
                    tour.tourOptions.map((option, index) => (
                      <div 
                        key={index}
                        className={`border-2 rounded-2xl overflow-hidden transition-all ${
                          expandedOption === index 
                            ? 'border-primary-500 shadow-lg' 
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {/* Option Header - Clickable */}
                        <div 
                          className="p-4 cursor-pointer"
                          onClick={() => {
                            setExpandedOption(expandedOption === index ? null : index);
                            if (expandedOption !== index) {
                              setSelectedOption(option);
                              setSelectedTimeSlot(null);
                            }
                          }}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h3 className="font-semibold text-slate-900 text-lg">{option.name}</h3>
                              <p className="text-sm text-slate-500 mt-1">{option.description}</p>
                              
                              <div className="flex items-center gap-4 mt-3 text-sm text-slate-600">
                                <span className="flex items-center gap-1">
                                  <ClockIcon className="w-4 h-4" />
                                  {option.duration} hours
                                </span>
                                <span className="flex items-center gap-1">
                                  <LanguageIcon className="w-4 h-4" />
                                  Guide: {option.guideLanguage || 'English'}
                                </span>
                                {option.pickupIncluded && (
                                  <span className="flex items-center gap-1 text-green-600">
                                    <CheckCircleIcon className="w-4 h-4" />
                                    Pickup included
                                  </span>
                                )}
                              </div>
                            </div>
                            
                            <div className="text-right ml-4">
                              {option.originalPrice && option.originalPrice > option.price && (
                                <p className="text-sm text-slate-400 line-through">
                                  ₹{option.originalPrice?.toLocaleString('en-IN')}
                                </p>
                              )}
                              <p className="text-xl font-bold text-slate-900">
                                ₹{option.price?.toLocaleString('en-IN')}
                              </p>
                              {option.originalPrice && option.originalPrice > option.price && (
                                <span className="text-xs text-green-600 font-medium">
                                  {Math.round((1 - option.price / option.originalPrice) * 100)}% off
                                </span>
                              )}
                            </div>
                            
                            {expandedOption === index ? (
                              <ChevronUpIcon className="w-6 h-6 text-slate-400 ml-2" />
                            ) : (
                              <ChevronDownIcon className="w-6 h-6 text-slate-400 ml-2" />
                            )}
                          </div>
                        </div>
                        
                        {/* Expanded Content - Time Slots */}
                        {expandedOption === index && selectedDate && (
                          <div className="border-t border-slate-200 p-4 bg-slate-50">
                            <p className="text-sm font-medium text-slate-900 mb-2">
                              Select a starting time
                            </p>
                            <p className="text-xs text-slate-500 mb-4">
                              {format(new Date(selectedDate), 'EEEE, MMMM d, yyyy')}
                            </p>
                            
                            {loadingSlots ? (
                              <div className="flex items-center justify-center py-4">
                                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
                                <span className="ml-2 text-sm text-slate-500">Checking availability...</span>
                              </div>
                            ) : (
                              /* Tab-style time slot buttons like GetYourGuide */
                              <div className="flex flex-wrap gap-2 mb-4">
                                {option.timeSlots?.map((slot, slotIndex) => {
                                  const booked = isSlotBooked(slot.time, option.name);
                                  return (
                                    <button
                                      key={slotIndex}
                                      type="button"
                                      disabled={booked}
                                      onClick={() => setSelectedTimeSlot(slot.time)}
                                      className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 ${
                                        booked
                                          ? 'bg-slate-100 text-slate-400 cursor-not-allowed opacity-50'
                                          : selectedTimeSlot === slot.time
                                            ? 'bg-slate-900 text-white shadow-lg scale-105'
                                            : 'bg-white border-2 border-slate-200 text-slate-700 hover:border-slate-900 hover:bg-slate-50'
                                      }`}
                                    >
                                      {slot.time}
                                    </button>
                                  );
                                })}
                              </div>
                            )}

                            {/* Cancellation & Reserve info */}
                            <div className="space-y-2 mb-4">
                              <div className="flex items-center gap-2 text-sm text-slate-600">
                                <CheckCircleIcon className="w-5 h-5 text-green-500" />
                                <span>Cancel before {selectedTimeSlot || '8:00 AM'} on {format(new Date(selectedDate), 'MMMM d')} for a full refund</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-slate-600">
                                <TicketIcon className="w-5 h-5 text-primary-500" />
                                <span>You can reserve now & pay later</span>
                              </div>
                            </div>
                            
                            {/* What's included in this option */}
                            {option.includes?.length > 0 && (
                              <div className="mb-4">
                                <p className="text-xs text-slate-500 mb-2">Includes:</p>
                                <div className="flex flex-wrap gap-2">
                                  {option.includes.map((item, i) => (
                                    <span key={i} className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                                      ✓ {item}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                            
                            {/* Price Summary & Book Button */}
                            <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
                              <div className="flex items-center justify-between mb-3">
                                <div>
                                  {option.originalPrice && option.originalPrice > option.price && (
                                    <div className="flex items-center gap-2 mb-1">
                                      <span className="text-slate-400 line-through text-sm">₹{option.originalPrice?.toLocaleString('en-IN')}</span>
                                      <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                                        -{Math.round((1 - option.price / option.originalPrice) * 100)}%
                                      </span>
                                    </div>
                                  )}
                                  <p className="text-2xl font-bold text-slate-900">
                                    ₹{option.price?.toLocaleString('en-IN')}
                                  </p>
                                  <p className="text-sm text-slate-500">
                                    {numberOfGuests || 1} Adult × ₹{option.price?.toLocaleString('en-IN')}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <p className="text-sm text-slate-500">Total</p>
                                  <p className="text-xl font-bold text-primary-600">
                                    ₹{(option.price * (numberOfGuests || 1))?.toLocaleString('en-IN')}
                                  </p>
                                  <p className="text-xs text-slate-400">All taxes included</p>
                                </div>
                              </div>

                              {/* Operator requirement warning */}
                              {cityOperators.length > 0 && !selectedOperator && (
                                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-3">
                                  <p className="text-amber-800 text-sm flex items-center">
                                    <UserGroupIcon className="w-4 h-4 mr-2" />
                                    Please select a tour guide from the sidebar to book
                                  </p>
                                </div>
                              )}

                              <div className="flex gap-2">
                                <Button
                                  type="submit"
                                  className="flex-1"
                                  disabled={!selectedTimeSlot || booking || (cityOperators.length > 0 && !selectedOperator)}
                                  loading={booking}
                                >
                                  Book now
                                </Button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    /* Fallback for tours without options */
                    <div className="border-2 border-slate-200 rounded-2xl p-4">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="font-semibold text-slate-900">Standard Tour</h3>
                          <p className="text-sm text-slate-500">{tour.duration} hours</p>
                        </div>
                        <p className="text-xl font-bold text-slate-900">
                          ₹{tour.price?.toLocaleString('en-IN')}
                        </p>
                      </div>
                      
                      <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                        <p className="text-lg font-bold text-slate-900">
                          Total: ₹{(tour.price * (numberOfGuests || 1))?.toLocaleString('en-IN')}
                        </p>
                        <Button
                          type="submit"
                          disabled={!selectedDate || booking}
                          loading={booking}
                          onClick={() => {
                            setSelectedOption({ name: 'Standard Tour', duration: tour.duration, price: tour.price });
                            setSelectedTimeSlot('default');
                          }}
                        >
                          Book now
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
                
                {/* Hidden inputs for form */}
                <input type="hidden" {...register('specialRequests')} />
              </form>
            </div>

            {/* Reviews */}
            <div className="card p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-display font-semibold text-slate-900">
                  Reviews ({tour.numReviews})
                </h2>
                {isAuthenticated && !hasUserReviewed && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setShowReviewForm(!showReviewForm)}
                  >
                    Write a Review
                  </Button>
                )}
              </div>

              {/* Review Form */}
              {showReviewForm && (
                <form onSubmit={handleSubmitReview(onReviewSubmit)} className="mb-6 p-4 bg-slate-50 rounded-xl">
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Your Rating
                    </label>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setValue('rating', star)}
                          className="p-1"
                        >
                          <StarIcon
                            className={`w-8 h-8 ${
                              star <= watch('rating') ? 'text-amber-400' : 'text-slate-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    <input type="hidden" {...registerReview('rating')} />
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Your Review
                    </label>
                    <textarea
                      {...registerReview('comment', { required: true })}
                      rows={4}
                      className="input-field"
                      placeholder="Share your experience..."
                    />
                  </div>
                  <div className="flex gap-3">
                    <Button type="submit" loading={submittingReview}>
                      Submit Review
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => setShowReviewForm(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              )}

              {/* Reviews List */}
              {tour.reviews?.length > 0 ? (
                <div className="space-y-6">
                  {tour.reviews.map((review, index) => (
                    <div key={index} className="border-b border-slate-100 pb-6 last:border-0">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-semibold">
                          {review.user?.name?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <h4 className="font-medium text-slate-900">
                              {review.user?.name || 'Anonymous'}
                            </h4>
                            <span className="text-sm text-slate-500">
                              {format(new Date(review.createdAt), 'MMM d, yyyy')}
                            </span>
                          </div>
                          <div className="flex items-center mb-2">
                            {[...Array(5)].map((_, i) => (
                              <StarIcon
                                key={i}
                                className={`w-4 h-4 ${
                                  i < review.rating ? 'text-amber-400' : 'text-slate-300'
                                }`}
                              />
                            ))}
                          </div>
                          <p className="text-slate-600">{review.comment}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 text-center py-8">
                  No reviews yet. Be the first to review this tour!
                </p>
              )}
            </div>
          </div>

          {/* Booking Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              {/* Price Header */}
              <div className="card p-6 mb-4">
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-sm text-slate-500">From</span>
                  {tour.tourOptions?.length > 0 && tour.tourOptions[0].originalPrice && (
                    <span className="text-slate-400 line-through text-sm">
                      ₹{tour.tourOptions[0].originalPrice?.toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-primary-600">
                    ₹{(tour.tourOptions?.length > 0 ? tour.tourOptions[0].price : tour.price)?.toLocaleString('en-IN')}
                  </span>
                  <span className="text-slate-500">per person</span>
                </div>

                {/* Quick Booking Controls */}
                <div className="mt-4 space-y-3">
                  <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                    <UserGroupIcon className="w-5 h-5 text-slate-500" />
                    <select
                      {...register('numberOfGuests')}
                      className="flex-1 bg-transparent border-0 focus:ring-0 text-slate-900 font-medium"
                    >
                      {[...Array(tour.maxGroupSize || 10)].map((_, i) => (
                        <option key={i + 1} value={i + 1}>
                          Adult x {i + 1}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                    <CalendarIcon className="w-5 h-5 text-slate-500" />
                    <input
                      type="date"
                      {...register('date', { required: 'Please select a date' })}
                      min={format(new Date(), 'yyyy-MM-dd')}
                      className="flex-1 bg-transparent border-0 focus:ring-0 text-slate-900 font-medium"
                    />
                  </div>
                  {errors.date && (
                    <p className="text-red-500 text-sm">{errors.date.message}</p>
                  )}
                </div>

                <Button
                  type="button"
                  className="w-full mt-4"
                  onClick={() => {
                    if (!selectedDate) {
                      toast.error('Please select a date first');
                      return;
                    }
                    document.getElementById('tour-options')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  Check availability
                </Button>

                {/* Benefits */}
                <div className="mt-4 space-y-2">
                  <div className="flex items-start gap-2 text-sm">
                    <CheckCircleIcon className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <div>
                      <p className="font-medium text-slate-900">Free cancellation</p>
                      <p className="text-slate-500 text-xs">Cancel up to 24 hours in advance for a full refund</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 text-sm">
                    <CheckCircleIcon className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <div>
                      <p className="font-medium text-slate-900">Reserve now & pay later</p>
                      <p className="text-slate-500 text-xs">Keep your travel plans flexible</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Operator Selection - Required */}
              {cityOperators.length > 0 && (
                <div className={`card p-4 mb-4 ${!selectedOperator ? 'border-2 border-amber-300 bg-amber-50' : 'border-2 border-green-300 bg-green-50'}`}>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    <UserGroupIcon className="w-4 h-4 inline mr-1" />
                    Select Tour Guide
                    <span className="text-red-500 ml-1">*</span>
                    <span className="text-xs text-slate-500 ml-2">(Required)</span>
                  </label>
                  <div className="relative">
                    <select
                      value={selectedOperator?._id || ''}
                      onChange={(e) => {
                        const operator = cityOperators.find(op => op._id === e.target.value);
                        setSelectedOperator(operator || null);
                      }}
                      className={`input-field pr-10 appearance-none ${!selectedOperator ? 'border-amber-400' : 'border-green-400'}`}
                    >
                      <option value="">Choose a local guide...</option>
                      {cityOperators.map((operator) => (
                        <option key={operator._id} value={operator._id}>
                          {operator.businessName || operator.name} - {operator.address?.city}
                        </option>
                      ))}
                    </select>
                    <ChevronDownIcon className="w-5 h-5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                  {!selectedOperator ? (
                    <p className="text-xs text-amber-600 mt-1 font-medium">
                      ⚠️ You must select a tour guide to book this tour
                    </p>
                  ) : (
                    <p className="text-xs text-green-600 mt-1 font-medium">
                      ✓ Tour guide selected
                    </p>
                  )}
                  <p className="text-xs text-slate-500 mt-1">
                    {cityOperators.length} verified guide(s) available in {tour.city}
                  </p>
                </div>
              )}

              {/* Host Info - Shows selected operator or prompt to select */}
              {selectedOperator ? (
                <div 
                  className="card p-6 mt-4 cursor-pointer hover:shadow-lg transition-shadow border-2 border-primary-200"
                  onClick={() => setShowOperatorModal(true)}
                >
                  <h3 className="font-semibold text-slate-900 mb-3">Your Tour Guide</h3>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-semibold">
                      {selectedOperator.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-slate-900">{selectedOperator.businessName || selectedOperator.name}</p>
                        <CheckBadgeIcon className="w-5 h-5 text-primary-500" />
                      </div>
                      <p className="text-sm text-slate-500">
                        {selectedOperator.address?.city} • Click for details
                      </p>
                    </div>
                  </div>
                </div>
              ) : cityOperators.length > 0 ? (
                <div className="card p-6 mt-4 bg-slate-50 border-2 border-dashed border-slate-300">
                  <h3 className="font-semibold text-slate-700 mb-2">Select a Tour Guide</h3>
                  <p className="text-sm text-slate-500">
                    Choose from {cityOperators.length} verified local guide(s) in {tour.city} above
                  </p>
                </div>
              ) : loadingOperators ? (
                <div className="card p-6 mt-4">
                  <div className="animate-pulse flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-slate-200"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-slate-200 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-slate-200 rounded w-1/2"></div>
                    </div>
                  </div>
                </div>
              ) : null}

              {/* Selected Operator Info Modal */}
              {showOperatorModal && selectedOperator && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                  <div className="flex items-center justify-center min-h-screen px-4">
                    <div className="fixed inset-0 bg-black/50" onClick={() => setShowOperatorModal(false)} />
                    <div className="relative bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
                      <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-semibold text-slate-900">Tour Guide Information</h2>
                        <button 
                          onClick={() => setShowOperatorModal(false)} 
                          className="p-2 hover:bg-slate-100 rounded-lg"
                        >
                          <XMarkIcon className="w-5 h-5" />
                        </button>
                      </div>

                      <div className="text-center mb-6">
                        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white text-2xl font-bold mx-auto mb-3">
                          {selectedOperator.name?.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex items-center justify-center gap-2">
                          <h3 className="text-lg font-semibold text-slate-900">
                            {selectedOperator.businessName || selectedOperator.name}
                          </h3>
                          <CheckBadgeIcon className="w-5 h-5 text-primary-500" />
                        </div>
                        <p className="text-sm text-slate-500">{selectedOperator.name}</p>
                      </div>

                      <div className="space-y-4">
                        {selectedOperator.phone && (
                          <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                            <PhoneIcon className="w-5 h-5 text-primary-500" />
                            <div>
                              <p className="text-xs text-slate-500">Phone</p>
                              <p className="font-medium text-slate-900">{selectedOperator.phone}</p>
                            </div>
                          </div>
                        )}

                        {selectedOperator.email && (
                          <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                            <EnvelopeIcon className="w-5 h-5 text-primary-500" />
                            <div>
                              <p className="text-xs text-slate-500">Email</p>
                              <p className="font-medium text-slate-900">{selectedOperator.email}</p>
                            </div>
                          </div>
                        )}

                        {(selectedOperator.address?.city || selectedOperator.address?.state) && (
                          <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                            <MapPinIcon className="w-5 h-5 text-primary-500" />
                            <div>
                              <p className="text-xs text-slate-500">Location</p>
                              <p className="font-medium text-slate-900">
                                {[selectedOperator.address?.city, selectedOperator.address?.state]
                                  .filter(Boolean)
                                  .join(', ')}
                              </p>
                            </div>
                          </div>
                        )}

                        {selectedOperator.businessName && (
                          <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                            <BuildingOfficeIcon className="w-5 h-5 text-primary-500" />
                            <div>
                              <p className="text-xs text-slate-500">Business</p>
                              <p className="font-medium text-slate-900">{selectedOperator.businessName}</p>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="mt-6 pt-4 border-t border-slate-200">
                        <div className="flex items-center gap-2 text-green-600">
                          <CheckBadgeIcon className="w-5 h-5" />
                          <span className="text-sm font-medium">Verified Local Guide</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          This guide is verified and based in {selectedOperator.address?.city || tour.city}.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TourDetails;
