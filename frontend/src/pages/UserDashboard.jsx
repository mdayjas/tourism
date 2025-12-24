import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import {
  TicketIcon,
  UserCircleIcon,
  CalendarIcon,
  MapPinIcon,
  ClockIcon,
  XMarkIcon,
  CheckCircleIcon,
  ExclamationCircleIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../hooks/useAuth';
import { bookingAPI } from '../api/booking.api';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';

const UserDashboard = () => {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('bookings');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || ''
  });

  useEffect(() => {
    if (activeTab === 'bookings') {
      fetchBookings();
    }
  }, [activeTab]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const response = await bookingAPI.getUserBookings();
      setBookings(response.data || []);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;

    setCancellingId(bookingId);
    try {
      await bookingAPI.cancelBooking(bookingId);
      toast.success('Booking cancelled successfully');
      fetchBookings();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel booking');
    } finally {
      setCancellingId(null);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    await updateUser(profileForm);
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-700',
      confirmed: 'bg-green-100 text-green-700',
      cancelled: 'bg-red-100 text-red-700',
      completed: 'bg-blue-100 text-blue-700'
    };

    const icons = {
      pending: ExclamationCircleIcon,
      confirmed: CheckCircleIcon,
      cancelled: XMarkIcon,
      completed: CheckCircleIcon
    };

    const Icon = icons[status] || ExclamationCircleIcon;

    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold capitalize ${styles[status] || 'bg-slate-100 text-slate-700'}`}>
        <Icon className="w-4 h-4 mr-1" />
        {status}
      </span>
    );
  };

  const tabs = [
    { id: 'bookings', label: 'My Bookings', icon: TicketIcon },
    { id: 'profile', label: 'Profile', icon: UserCircleIcon }
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-600 to-accent-600 text-white">
        <div className="container-custom py-12">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-2xl font-bold">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-display font-bold">
                Welcome back, {user?.name?.split(' ')[0]}!
              </h1>
              <p className="text-white/80">{user?.email}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-slate-200 sticky top-16 z-10">
        <div className="container-custom">
          <nav className="flex gap-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 py-4 border-b-2 font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="container-custom py-8">
        {activeTab === 'bookings' && (
          <div>
            <h2 className="text-xl font-display font-semibold text-slate-900 mb-6">
              Your Bookings
            </h2>

            {loading ? (
              <div className="flex justify-center py-12">
                <Loader size="lg" />
              </div>
            ) : bookings.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl">
                <TicketIcon className="w-16 h-16 mx-auto text-slate-300 mb-4" />
                <h3 className="text-xl font-display font-semibold text-slate-900 mb-2">
                  No bookings yet
                </h3>
                <p className="text-slate-600 mb-6">
                  Start exploring and book your first adventure!
                </p>
                <Link to="/tours">
                  <Button>Explore Tours</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {bookings.map((booking) => (
                  <div key={booking._id} className="card p-6">
                    <div className="flex flex-col md:flex-row gap-6">
                      {/* Tour Image */}
                      <Link to={`/tours/${booking.tour?._id}`} className="flex-shrink-0">
                        <img
                          src={booking.tour?.coverImage}
                          alt={booking.tour?.title}
                          className="w-full md:w-48 h-32 object-cover rounded-xl"
                        />
                      </Link>

                      {/* Booking Details */}
                      <div className="flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-4 mb-3">
                          <div>
                            <Link 
                              to={`/tours/${booking.tour?._id}`}
                              className="text-lg font-display font-semibold text-slate-900 hover:text-primary-600 transition-colors"
                            >
                              {booking.tour?.title}
                            </Link>
                            <div className="flex items-center text-sm text-slate-500 mt-1">
                              <MapPinIcon className="w-4 h-4 mr-1" />
                              {booking.tour?.city}
                            </div>
                          </div>
                          {getStatusBadge(booking.status)}
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <span className="text-slate-500">Date</span>
                            <p className="font-medium text-slate-900 flex items-center mt-1">
                              <CalendarIcon className="w-4 h-4 mr-1 text-slate-400" />
                              {format(new Date(booking.date), 'MMM d, yyyy')}
                            </p>
                          </div>
                          <div>
                            <span className="text-slate-500">Guests</span>
                            <p className="font-medium text-slate-900 mt-1">
                              {booking.numberOfGuests} {booking.numberOfGuests === 1 ? 'guest' : 'guests'}
                            </p>
                          </div>
                          <div>
                            <span className="text-slate-500">Duration</span>
                            <p className="font-medium text-slate-900 flex items-center mt-1">
                              <ClockIcon className="w-4 h-4 mr-1 text-slate-400" />
                              {booking.tour?.duration} hours
                            </p>
                          </div>
                          <div>
                            <span className="text-slate-500">Total</span>
                            <p className="font-semibold text-slate-900 text-lg mt-1">
                              ₹{booking.totalPrice?.toLocaleString('en-IN')}
                            </p>
                          </div>
                        </div>

                        {/* Actions */}
                        {booking.status === 'pending' && (
                          <div className="mt-4 pt-4 border-t border-slate-100 flex gap-3">
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => handleCancelBooking(booking._id)}
                              loading={cancellingId === booking._id}
                            >
                              Cancel Booking
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="max-w-2xl">
            <h2 className="text-xl font-display font-semibold text-slate-900 mb-6">
              Profile Settings
            </h2>

            <div className="card p-6">
              <form onSubmit={handleProfileUpdate} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm(prev => ({ ...prev, name: e.target.value }))}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm(prev => ({ ...prev, email: e.target.value }))}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm(prev => ({ ...prev, phone: e.target.value }))}
                    className="input-field"
                    placeholder="+1 (555) 000-0000"
                  />
                </div>

                <div className="pt-4">
                  <Button type="submit">
                    Save Changes
                  </Button>
                </div>
              </form>
            </div>

            {/* Account Info */}
            <div className="card p-6 mt-6">
              <h3 className="font-semibold text-slate-900 mb-4">Account Information</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Account Type</span>
                  <span className="font-medium text-slate-900 capitalize">{user?.role}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Member Since</span>
                  <span className="font-medium text-slate-900">
                    {user?.createdAt ? format(new Date(user.createdAt), 'MMMM yyyy') : 'N/A'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
