import { useState, useEffect, useRef } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { format } from 'date-fns';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import {
  HomeIcon,
  TicketIcon,
  MapIcon,
  UsersIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  ChartBarIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  BellAlertIcon,
  BuildingStorefrontIcon,
  PhotoIcon,
  ArrowUpTrayIcon,
  DocumentArrowDownIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../hooks/useAuth';
import { tourAPI } from '../api/tour.api';
import { bookingAPI } from '../api/booking.api';
import { adminAPI } from '../api/admin.api';
import { uploadAPI } from '../api/upload.api';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';

// Currency formatter for Indian Rupees
const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

// Dashboard Overview Component
const DashboardOverview = () => {
  const [stats, setStats] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [bookingsRes] = await Promise.all([
          bookingAPI.getAllBookings({ limit: 5 })
        ]);
        setRecentBookings(bookingsRes.data || []);
        setStats(bookingsRes.stats || {});
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader size="lg" />
      </div>
    );
  }

  const statCards = [
    { 
      label: 'Total Revenue', 
      value: formatCurrency(stats?.totalRevenue || 0), 
      icon: ChartBarIcon,
      color: 'bg-green-500'
    },
    { 
      label: 'Total Bookings', 
      value: stats?.totalBookings || 0, 
      icon: TicketIcon,
      color: 'bg-blue-500'
    },
    { 
      label: 'Pending', 
      value: stats?.pendingBookings || 0, 
      icon: ClockIcon,
      color: 'bg-yellow-500'
    },
    { 
      label: 'Confirmed', 
      value: stats?.confirmedBookings || 0, 
      icon: CheckCircleIcon,
      color: 'bg-primary-500'
    }
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-600">Welcome to your admin dashboard</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, index) => (
          <div key={index} className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 rounded-xl ${stat.color} flex items-center justify-center`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
            <p className="text-sm text-slate-500">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Recent Bookings */}
      <div className="card">
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Recent Bookings</h2>
            <Link to="/admin/bookings" className="text-primary-600 text-sm font-medium hover:text-primary-700">
              View all
            </Link>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Customer</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Tour</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentBookings.map((booking) => (
                <tr key={booking._id} className="hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <p className="font-medium text-slate-900">{booking.user?.name}</p>
                    <p className="text-sm text-slate-500">{booking.user?.email}</p>
                  </td>
                  <td className="px-6 py-4 text-slate-600">{booking.tour?.title}</td>
                  <td className="px-6 py-4 text-slate-600">
                    {format(new Date(booking.date), 'MMM d, yyyy')}
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-900">{formatCurrency(booking.totalPrice)}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${
                      booking.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                      booking.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                      booking.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                      'bg-slate-100 text-slate-700'
                    }`}>
                      {booking.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Tours Management Component
const ToursManagement = () => {
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showBulkUpload, setShowBulkUpload] = useState(false);
  const [editingTour, setEditingTour] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [uploadedImages, setUploadedImages] = useState([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [bulkUploading, setBulkUploading] = useState(false);
  const [bulkUploadProgress, setBulkUploadProgress] = useState(0);
  
  const imageInputRef = useRef(null);
  const coverImageInputRef = useRef(null);
  const bulkFileInputRef = useRef(null);

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm();
  const coverImageValue = watch('coverImage');

  useEffect(() => {
    fetchTours();
  }, []);

  const fetchTours = async () => {
    setLoading(true);
    try {
      const response = await tourAPI.getTours({ limit: 50 });
      setTours(response.data || []);
    } catch (error) {
      console.error('Error fetching tours:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle image upload to SiteGround via backend proxy
  const handleImageUpload = async (files, isCover = false) => {
    if (!files || files.length === 0) return;
    
    setUploadingImages(true);
    setUploadProgress(0);
    
    try {
      const response = await uploadAPI.uploadImages(
        Array.from(files),
        (progress) => setUploadProgress(progress)
      );
      const newImages = response.data.map(img => img.url);
      
      if (isCover) {
        setValue('coverImage', newImages[0]);
      } else {
        setUploadedImages(prev => [...prev, ...newImages]);
      }
      
      // Show success with any partial failures
      if (response.errors && response.errors.length > 0) {
        toast.success(`${newImages.length} image(s) uploaded, ${response.errors.length} failed`);
      } else {
        toast.success(`${newImages.length} image(s) uploaded to SiteGround`);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Image upload failed');
    } finally {
      setUploadingImages(false);
      setUploadProgress(0);
    }
  };

  // Handle bulk file upload
  const handleBulkUpload = async (file) => {
    if (!file) return;
    
    setBulkUploading(true);
    setBulkUploadProgress(0);
    
    try {
      const response = await uploadAPI.uploadBulkTours(
        file,
        (progress) => setBulkUploadProgress(progress)
      );
      toast.success(response.message);
      setShowBulkUpload(false);
      fetchTours();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Bulk upload failed');
    } finally {
      setBulkUploading(false);
      setBulkUploadProgress(0);
    }
  };

  // Remove uploaded image
  const removeUploadedImage = (index) => {
    setUploadedImages(prev => prev.filter((_, i) => i !== index));
  };

  // Parse available options from text format
  const parseAvailableOptions = (text) => {
    if (!text) return [];
    return text.split('\n').filter(line => line.trim()).map(line => {
      const parts = line.split('|').map(p => p.trim());
      return {
        name: parts[0] || '',
        description: parts[1] || '',
        priceModifier: parseFloat(parts[2]) || 0,
        maxGroupSize: parseInt(parts[3]) || null
      };
    }).filter(opt => opt.name);
  };

  // Parse itinerary from text format
  const parseItinerary = (text) => {
    if (!text) return [];
    return text.split('\n').filter(line => line.trim()).map(line => {
      const parts = line.split('|').map(p => p.trim());
      return {
        time: parts[0] || '',
        title: parts[1] || '',
        activity: parts[2] || '',
        location: parts[3] || '',
        duration: parts[4] || ''
      };
    }).filter(item => item.time || item.title || item.activity);
  };

  // Parse tour options (Half-Day, Full-Day) with time slots
  const parseTourOptions = (text) => {
    if (!text) return [];
    // Format: Name|Description|Duration(hrs)|Price|OriginalPrice|TimeSlots(comma-sep)|Language|PickupIncluded
    // Example: Half-Day Tour|Explore the city|4|9000|10000|8:00 AM,9:00 AM,10:00 AM|English|true
    return text.split('\n').filter(line => line.trim()).map(line => {
      const parts = line.split('|').map(p => p.trim());
      const timeSlotStr = parts[5] || '';
      const timeSlots = timeSlotStr.split(',').filter(t => t.trim()).map(t => ({
        time: t.trim(),
        maxCapacity: 15
      }));
      return {
        name: parts[0] || '',
        description: parts[1] || '',
        duration: parseFloat(parts[2]) || 4,
        price: parseFloat(parts[3]) || 0,
        originalPrice: parseFloat(parts[4]) || null,
        timeSlots,
        guideLanguage: parts[6] || 'English',
        pickupIncluded: parts[7]?.toLowerCase() === 'true',
        includes: parts[8]?.split(',').map(i => i.trim()).filter(i => i) || []
      };
    }).filter(opt => opt.name && opt.price);
  };

  const onSubmit = async (data) => {
    try {
      const tourData = {
        ...data,
        price: parseFloat(data.price),
        duration: parseFloat(data.duration),
        maxGroupSize: parseInt(data.maxGroupSize),
        highlights: data.highlights?.split('\n').filter(h => h.trim()),
        included: data.included?.split('\n').filter(i => i.trim()),
        notIncluded: data.notIncluded?.split('\n').filter(n => n.trim()),
        images: uploadedImages.length > 0 ? uploadedImages : (data.images?.split('\n').filter(i => i.trim()) || []),
        languages: data.languages?.split(',').map(l => l.trim()).filter(l => l),
        availableOptions: parseAvailableOptions(data.availableOptions),
        itinerary: parseItinerary(data.itinerary),
        tourOptions: parseTourOptions(data.tourOptions),
        state: data.state || '',
        aboutActivity: data.aboutActivity || ''
      };

      if (editingTour) {
        await tourAPI.updateTour(editingTour._id, tourData);
        toast.success('Tour updated successfully');
      } else {
        await tourAPI.createTour(tourData);
        toast.success('Tour created successfully');
      }

      setShowForm(false);
      setEditingTour(null);
      setUploadedImages([]);
      reset();
      fetchTours();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  // Format available options for display in textarea
  const formatAvailableOptions = (options) => {
    if (!options || options.length === 0) return '';
    return options.map(opt => 
      `${opt.name}|${opt.description || ''}|${opt.priceModifier || 0}|${opt.maxGroupSize || ''}`
    ).join('\n');
  };

  // Format itinerary for display in textarea
  const formatItinerary = (itinerary) => {
    if (!itinerary || itinerary.length === 0) return '';
    return itinerary.map(item => 
      `${item.time || ''}|${item.title || ''}|${item.activity || ''}|${item.location || ''}|${item.duration || ''}`
    ).join('\n');
  };

  // Format tour options for display in textarea
  const formatTourOptions = (tourOptions) => {
    if (!tourOptions || tourOptions.length === 0) return '';
    return tourOptions.map(opt => {
      const timeSlots = opt.timeSlots?.map(s => s.time).join(',') || '';
      const includes = opt.includes?.join(',') || '';
      return `${opt.name || ''}|${opt.description || ''}|${opt.duration || 4}|${opt.price || 0}|${opt.originalPrice || ''}|${timeSlots}|${opt.guideLanguage || 'English'}|${opt.pickupIncluded ? 'true' : 'false'}|${includes}`;
    }).join('\n');
  };

  const handleEdit = (tour) => {
    setEditingTour(tour);
    setValue('title', tour.title);
    setValue('description', tour.description);
    setValue('city', tour.city);
    setValue('state', tour.state || '');
    setValue('country', tour.country);
    setValue('category', tour.category);
    setValue('price', tour.price);
    setValue('duration', tour.duration);
    setValue('maxGroupSize', tour.maxGroupSize);
    setValue('coverImage', tour.coverImage);
    setValue('highlights', tour.highlights?.join('\n'));
    setValue('included', tour.included?.join('\n'));
    setValue('notIncluded', tour.notIncluded?.join('\n'));
    setValue('languages', tour.languages?.join(', '));
    setValue('meetingPoint', tour.meetingPoint);
    setValue('featured', tour.featured);
    setValue('availability', tour.availability);
    setValue('availableOptions', formatAvailableOptions(tour.availableOptions));
    setValue('itinerary', formatItinerary(tour.itinerary));
    setValue('tourOptions', formatTourOptions(tour.tourOptions));
    setValue('aboutActivity', tour.aboutActivity || '');
    setUploadedImages(tour.images || []);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this tour?')) return;

    setDeletingId(id);
    try {
      await tourAPI.deleteTour(id);
      toast.success('Tour deleted successfully');
      fetchTours();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Delete failed');
    } finally {
      setDeletingId(null);
    }
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingTour(null);
    setUploadedImages([]);
    reset();
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900">Tours</h1>
          <p className="text-slate-600">Manage your tours and experiences</p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="secondary"
            icon={ArrowUpTrayIcon}
            onClick={() => setShowBulkUpload(true)}
          >
            Bulk Import
          </Button>
          <Button
            icon={PlusIcon}
            onClick={() => {
              setEditingTour(null);
              setUploadedImages([]);
              reset();
              setShowForm(true);
            }}
          >
            Add Tour
          </Button>
        </div>
      </div>

      {/* Bulk Upload Modal */}
      {showBulkUpload && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4">
            <div className="fixed inset-0 bg-black/50" onClick={() => setShowBulkUpload(false)} />
            <div className="relative bg-white rounded-2xl shadow-xl max-w-lg w-full p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-slate-900">Bulk Import Tours</h2>
                <button onClick={() => setShowBulkUpload(false)} className="p-2 hover:bg-slate-100 rounded-lg">
                  <XMarkIcon className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center">
                  <ArrowUpTrayIcon className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                  <p className="text-slate-600 mb-2">Upload CSV or Excel file</p>
                  <p className="text-sm text-slate-500 mb-4">Supported formats: .csv, .xlsx, .xls</p>
                  <input
                    ref={bulkFileInputRef}
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    onChange={(e) => handleBulkUpload(e.target.files[0])}
                    className="hidden"
                  />
                  <Button
                    onClick={() => bulkFileInputRef.current?.click()}
                    loading={bulkUploading}
                  >
                    {bulkUploading ? `Uploading... ${bulkUploadProgress}%` : 'Select File'}
                  </Button>
                  {bulkUploading && bulkUploadProgress > 0 && (
                    <div className="w-full max-w-xs mx-auto mt-4 bg-slate-200 rounded-full h-2">
                      <div 
                        className="bg-primary-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${bulkUploadProgress}%` }}
                      />
                    </div>
                  )}
                </div>

                <div className="bg-slate-50 rounded-xl p-4">
                  <p className="text-sm font-medium text-slate-700 mb-2">Need a template?</p>
                  <p className="text-xs text-slate-500 mb-3">
                    Download our Excel template with all required columns and sample data.
                  </p>
                  <a
                    href={uploadAPI.getTemplateUrl()}
                    download
                    className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 text-sm font-medium"
                  >
                    <DocumentArrowDownIcon className="w-4 h-4" />
                    Download Template
                  </a>
                </div>

                <div className="text-xs text-slate-500">
                  <p className="font-medium mb-1">Required columns:</p>
                  <p>title, description, city, country, price, duration</p>
                  <p className="mt-2 font-medium mb-1">Optional columns:</p>
                  <p>category, maxGroupSize, coverImage, images, highlights, included, notIncluded, languages, meetingPoint, featured, availability</p>
                  <p className="mt-2 text-amber-600">Use | (pipe) to separate multiple values in images, highlights, included, notIncluded</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tour Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4">
            <div className="fixed inset-0 bg-black/50" onClick={closeForm} />
            <div className="relative bg-white rounded-2xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6">
              <h2 className="text-xl font-semibold text-slate-900 mb-6">
                {editingTour ? 'Edit Tour' : 'Create New Tour'}
              </h2>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Title *</label>
                    <input
                      {...register('title', { required: 'Title is required' })}
                      className="input-field-light"
                      placeholder="Tour title"
                    />
                    {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Category *</label>
                    <select {...register('category', { required: true })} className="input-field-light">
                      <option value="adventure">Adventure</option>
                      <option value="cultural">Cultural</option>
                      <option value="food">Food & Wine</option>
                      <option value="nature">Nature</option>
                      <option value="city">City Tours</option>
                      <option value="beach">Beach</option>
                      <option value="historical">Historical</option>
                      <option value="wellness">Wellness</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Description *</label>
                  <textarea
                    {...register('description', { required: 'Description is required' })}
                    rows={4}
                    className="input-field-light"
                    placeholder="Tour description"
                  />
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">City *</label>
                    <input {...register('city', { required: true })} className="input-field-light" placeholder="City" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">State</label>
                    <input {...register('state')} className="input-field-light" placeholder="State" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Country *</label>
                    <input {...register('country', { required: true })} className="input-field-light" placeholder="Country" />
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Price (₹) *</label>
                    <input
                      type="number"
                      {...register('price', { required: true, min: 0 })}
                      className="input-field-light"
                      placeholder="2999"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Duration (hours) *</label>
                    <input
                      type="number"
                      {...register('duration', { required: true, min: 1 })}
                      className="input-field-light"
                      placeholder="4"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Max Group Size</label>
                    <input
                      type="number"
                      {...register('maxGroupSize')}
                      className="input-field-light"
                      placeholder="15"
                      defaultValue={15}
                    />
                  </div>
                </div>

                {/* Cover Image Upload */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Cover Image *</label>
                  <input
                    ref={coverImageInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e.target.files, true)}
                    className="hidden"
                  />
                  <input type="hidden" {...register('coverImage', { required: !editingTour })} />
                  
                  {coverImageValue ? (
                    <div className="relative inline-block">
                      <img src={coverImageValue} alt="Cover" className="w-40 h-28 object-cover rounded-lg" />
                      <button
                        type="button"
                        onClick={() => setValue('coverImage', '')}
                        className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                      >
                        <XMarkIcon className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <button
                        type="button"
                        onClick={() => coverImageInputRef.current?.click()}
                        disabled={uploadingImages}
                        className="flex items-center gap-2 px-4 py-3 border-2 border-dashed border-slate-300 rounded-xl hover:border-primary-400 hover:bg-primary-50 transition-colors"
                      >
                        <PhotoIcon className="w-6 h-6 text-slate-400" />
                        <span className="text-slate-600">
                          {uploadingImages ? `Uploading... ${uploadProgress}%` : 'Upload Cover Image'}
                        </span>
                      </button>
                      {uploadingImages && uploadProgress > 0 && (
                        <div className="w-full bg-slate-200 rounded-full h-2">
                          <div 
                            className="bg-primary-500 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Additional Images Upload */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Additional Images</label>
                  <input
                    ref={imageInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => handleImageUpload(e.target.files, false)}
                    className="hidden"
                  />
                  
                  <div className="space-y-3">
                    {/* Uploaded images preview */}
                    {uploadedImages.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {uploadedImages.map((img, index) => (
                          <div key={index} className="relative">
                            <img src={img} alt={`Image ${index + 1}`} className="w-20 h-20 object-cover rounded-lg" />
                            <button
                              type="button"
                              onClick={() => removeUploadedImage(index)}
                              className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                            >
                              <XMarkIcon className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    <div className="space-y-2">
                      <button
                        type="button"
                        onClick={() => imageInputRef.current?.click()}
                        disabled={uploadingImages}
                        className="flex items-center gap-2 px-4 py-2 border-2 border-dashed border-slate-300 rounded-xl hover:border-primary-400 hover:bg-primary-50 transition-colors text-sm"
                      >
                        <ArrowUpTrayIcon className="w-5 h-5 text-slate-400" />
                        <span className="text-slate-600">
                          {uploadingImages ? `Uploading... ${uploadProgress}%` : 'Add More Images'}
                        </span>
                      </button>
                      {uploadingImages && uploadProgress > 0 && (
                        <div className="w-full bg-slate-200 rounded-full h-2">
                          <div 
                            className="bg-primary-500 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Highlights (one per line)</label>
                  <textarea
                    {...register('highlights')}
                    rows={3}
                    className="input-field-light"
                    placeholder="Highlight 1&#10;Highlight 2"
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Included (one per line)</label>
                    <textarea {...register('included')} rows={3} className="input-field-light" placeholder="Guide&#10;Lunch" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Not Included (one per line)</label>
                    <textarea {...register('notIncluded')} rows={3} className="input-field-light" placeholder="Tips&#10;Drinks" />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Meeting Point</label>
                    <input {...register('meetingPoint')} className="input-field-light" placeholder="Meeting location" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Languages (comma separated)</label>
                    <input {...register('languages')} className="input-field-light" placeholder="English, Spanish" defaultValue="English" />
                  </div>
                </div>

                {/* Available Options Section */}
                <div className="border-t border-slate-200 pt-4 mt-4">
                  <h3 className="text-lg font-semibold text-slate-900 mb-3">Available Options</h3>
                  <p className="text-xs text-slate-500 mb-2">
                    Add tour package options (e.g., Private Tour, Group Tour). Format: Name|Description|Price Modifier|Max Group Size
                  </p>
                  <textarea
                    {...register('availableOptions')}
                    rows={4}
                    className="input-field-light font-mono text-sm"
                    placeholder="Private Tour|Exclusive experience with personal guide|500|4&#10;Group Tour|Join other travelers|0|15&#10;VIP Experience|Premium service with extras|1500|2"
                  />
                </div>

                {/* Itinerary Section */}
                <div className="border-t border-slate-200 pt-4">
                  <h3 className="text-lg font-semibold text-slate-900 mb-3">Itinerary</h3>
                  <p className="text-xs text-slate-500 mb-2">
                    Add timeline items. Format: Time|Title|Activity|Location|Duration
                  </p>
                  <textarea
                    {...register('itinerary')}
                    rows={5}
                    className="input-field-light font-mono text-sm"
                    placeholder="09:00|Pickup|Hotel pickup and welcome|Hotel Lobby|30 mins&#10;09:30|First Stop|Visit the historic monument|City Center|1 hour&#10;11:00|Lunch Break|Traditional local cuisine|Local Restaurant|1 hour&#10;12:30|Sightseeing|Explore the old town|Old Town|2 hours&#10;15:00|Return|Drop-off at hotel|Hotel|30 mins"
                  />
                </div>

                {/* Tour Options Section (Half-Day, Full-Day with Time Slots) */}
                <div className="border-t border-slate-200 pt-4">
                  <h3 className="text-lg font-semibold text-slate-900 mb-3">Tour Options (Packages)</h3>
                  <p className="text-xs text-slate-500 mb-2">
                    Add tour packages like Half-Day, Full-Day with their prices and time slots.<br/>
                    Format: Name|Description|Duration(hrs)|Price|OriginalPrice|TimeSlots(comma-sep)|Language|PickupIncluded|Includes(comma-sep)
                  </p>
                  <textarea
                    {...register('tourOptions')}
                    rows={5}
                    className="input-field-light font-mono text-sm"
                    placeholder="Half-Day Tour|Explore Charminar and Golconda Fort|4|9000|10000|8:00 AM,9:00 AM,10:00 AM,11:00 AM|English|true|Lunch,Guide,Transport&#10;Full-Day Tour|Complete city exploration|8|11250|12500|8:00 AM,9:00 AM|English|true|Lunch,Dinner,Guide,Transport,Entry Fees"
                  />
                </div>

                {/* About This Activity Section */}
                <div className="border-t border-slate-200 pt-4">
                  <h3 className="text-lg font-semibold text-slate-900 mb-3">About This Activity</h3>
                  <p className="text-xs text-slate-500 mb-2">
                    Detailed description about the activity, what to expect, and important information.
                  </p>
                  <textarea
                    {...register('aboutActivity')}
                    rows={6}
                    className="input-field-light"
                    placeholder="Provide a detailed description of the tour experience...&#10;&#10;What makes this tour special?&#10;What will participants learn or experience?&#10;Any special requirements or recommendations?"
                  />
                </div>

                <div className="flex gap-4">
                  <label className="flex items-center">
                    <input type="checkbox" {...register('featured')} className="w-4 h-4 text-primary-600 rounded" />
                    <span className="ml-2 text-sm text-slate-700">Featured</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" {...register('availability')} defaultChecked className="w-4 h-4 text-primary-600 rounded" />
                    <span className="ml-2 text-sm text-slate-700">Available</span>
                  </label>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button type="submit">
                    {editingTour ? 'Update Tour' : 'Create Tour'}
                  </Button>
                  <Button type="button" variant="secondary" onClick={closeForm}>
                    Cancel
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Tours Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Tour</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Location</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Price</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Rating</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Status</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tours.map((tour) => (
                <tr key={tour._id} className="hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={tour.coverImage}
                        alt={tour.title}
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                      <div>
                        <p className="font-medium text-slate-900 line-clamp-1">{tour.title}</p>
                        <p className="text-sm text-slate-500 capitalize">{tour.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-600">{tour.city}, {tour.country}</td>
                  <td className="px-6 py-4 font-semibold text-slate-900">{formatCurrency(tour.price)}</td>
                  <td className="px-6 py-4 text-slate-600">{tour.rating.toFixed(1)} ({tour.numReviews})</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      tour.availability ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {tour.availability ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        to={`/tours/${tour._id}`}
                        className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <EyeIcon className="w-5 h-5 text-slate-500" />
                      </Link>
                      <button
                        onClick={() => handleEdit(tour)}
                        className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <PencilIcon className="w-5 h-5 text-slate-500" />
                      </button>
                      <button
                        onClick={() => handleDelete(tour._id)}
                        disabled={deletingId === tour._id}
                        className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <TrashIcon className="w-5 h-5 text-red-500" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Bookings Management Component
const BookingsManagement = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [operators, setOperators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedOperatorId, setSelectedOperatorId] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    fetchBookings();
    if (user?.role === 'admin') {
      fetchOperators();
    }
  }, [user]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      let response;
      if (user?.role === 'operator') {
        response = await bookingAPI.getOperatorBookings({ limit: 50 });
      } else {
        response = await bookingAPI.getAllBookings({ limit: 50 });
      }
      setBookings(response.data || []);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchOperators = async () => {
    try {
      const response = await adminAPI.getApprovedOperators();
      setOperators(response.data || []);
    } catch (error) {
      console.error('Error fetching operators:', error);
    }
  };

  const handleAssignOperator = async () => {
    if (!selectedBooking || !selectedOperatorId) return;
    
    setUpdatingId(selectedBooking._id);
    try {
      await bookingAPI.assignBooking(selectedBooking._id, selectedOperatorId);
      toast.success('Booking assigned to operator');
      setAssignModalOpen(false);
      setSelectedBooking(null);
      setSelectedOperatorId('');
      fetchBookings();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Assignment failed');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmBooking = async (bookingId) => {
    setUpdatingId(bookingId);
    try {
      await bookingAPI.confirmBooking(bookingId);
      toast.success('Booking confirmed');
      fetchBookings();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Confirmation failed');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleAcceptBooking = async (bookingId) => {
    setUpdatingId(bookingId);
    try {
      await bookingAPI.acceptBooking(bookingId);
      toast.success('Booking accepted');
      fetchBookings();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Accept failed');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRejectBooking = async (bookingId) => {
    const reason = prompt('Please provide a reason for rejection:');
    if (reason === null) return;
    
    setUpdatingId(bookingId);
    try {
      await bookingAPI.rejectBooking(bookingId, reason);
      toast.success('Booking rejected');
      fetchBookings();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Rejection failed');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    
    setUpdatingId(bookingId);
    try {
      await bookingAPI.cancelBooking(bookingId);
      toast.success('Booking cancelled');
      fetchBookings();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Cancellation failed');
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-700',
      assigned: 'bg-blue-100 text-blue-700',
      accepted: 'bg-purple-100 text-purple-700',
      confirmed: 'bg-green-100 text-green-700',
      rejected: 'bg-red-100 text-red-700',
      cancelled: 'bg-slate-100 text-slate-700',
      completed: 'bg-emerald-100 text-emerald-700'
    };
    return styles[status] || 'bg-slate-100 text-slate-700';
  };

  const filteredBookings = activeTab === 'all' 
    ? bookings 
    : bookings.filter(b => b.status === activeTab);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-900">
          {user?.role === 'operator' ? 'My Assigned Bookings' : 'Bookings'}
        </h1>
        <p className="text-slate-600">
          {user?.role === 'operator' 
            ? 'View and manage bookings assigned to you' 
            : 'Manage all customer bookings and assign operators'}
        </p>
      </div>

      {/* Status Tabs */}
      <div className="flex gap-2 flex-wrap">
        {['all', 'pending', 'assigned', 'accepted', 'confirmed', 'rejected'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${
              activeTab === tab
                ? 'bg-primary-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {tab} ({tab === 'all' ? bookings.length : bookings.filter(b => b.status === tab).length})
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Customer</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Tour</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Guests</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Amount</th>
                {user?.role === 'admin' && (
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Operator</th>
                )}
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Status</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={user?.role === 'admin' ? 8 : 7} className="px-6 py-12 text-center text-slate-500">
                    No bookings found
                  </td>
                </tr>
              ) : (
                filteredBookings.map((booking) => (
                  <tr key={booking._id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <p className="font-medium text-slate-900">{booking.user?.name}</p>
                      <p className="text-sm text-slate-500">{booking.user?.email}</p>
                      {booking.user?.phone && (
                        <p className="text-sm text-slate-500">{booking.user?.phone}</p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-slate-900 max-w-xs truncate">{booking.tour?.title}</p>
                      <p className="text-sm text-slate-500">{booking.tour?.city}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {format(new Date(booking.date), 'MMM d, yyyy')}
                    </td>
                    <td className="px-6 py-4 text-slate-600">{booking.numberOfGuests}</td>
                    <td className="px-6 py-4 font-semibold text-slate-900">{formatCurrency(booking.totalPrice)}</td>
                    {user?.role === 'admin' && (
                      <td className="px-6 py-4">
                        {booking.assignedOperator ? (
                          <div>
                            <p className="font-medium text-slate-900">{booking.assignedOperator.name}</p>
                            <p className="text-sm text-slate-500">{booking.assignedOperator.businessName}</p>
                          </div>
                        ) : (
                          <span className="text-slate-400">Not assigned</span>
                        )}
                      </td>
                    )}
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${getStatusBadge(booking.status)}`}>
                        {booking.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {/* Admin Actions */}
                        {user?.role === 'admin' && (
                          <>
                            {booking.status === 'pending' && (
                              <button
                                onClick={() => {
                                  setSelectedBooking(booking);
                                  setAssignModalOpen(true);
                                }}
                                disabled={updatingId === booking._id}
                                className="px-3 py-1.5 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-200 transition-colors"
                              >
                                Assign
                              </button>
                            )}
                            {booking.status === 'accepted' && (
                              <button
                                onClick={() => handleConfirmBooking(booking._id)}
                                disabled={updatingId === booking._id}
                                className="px-3 py-1.5 bg-green-100 text-green-700 rounded-lg text-sm font-medium hover:bg-green-200 transition-colors"
                              >
                                Confirm
                              </button>
                            )}
                            {booking.status === 'rejected' && (
                              <button
                                onClick={() => {
                                  setSelectedBooking(booking);
                                  setAssignModalOpen(true);
                                }}
                                disabled={updatingId === booking._id}
                                className="px-3 py-1.5 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-200 transition-colors"
                              >
                                Reassign
                              </button>
                            )}
                            {['pending', 'assigned'].includes(booking.status) && (
                              <button
                                onClick={() => handleCancelBooking(booking._id)}
                                disabled={updatingId === booking._id}
                                className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                                title="Cancel"
                              >
                                <XCircleIcon className="w-5 h-5 text-red-500" />
                              </button>
                            )}
                          </>
                        )}
                        
                        {/* Operator Actions */}
                        {user?.role === 'operator' && booking.status === 'assigned' && (
                          <>
                            <button
                              onClick={() => handleAcceptBooking(booking._id)}
                              disabled={updatingId === booking._id}
                              className="px-3 py-1.5 bg-green-100 text-green-700 rounded-lg text-sm font-medium hover:bg-green-200 transition-colors"
                            >
                              Accept
                            </button>
                            <button
                              onClick={() => handleRejectBooking(booking._id)}
                              disabled={updatingId === booking._id}
                              className="px-3 py-1.5 bg-red-100 text-red-700 rounded-lg text-sm font-medium hover:bg-red-200 transition-colors"
                            >
                              Reject
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assign Operator Modal */}
      {assignModalOpen && selectedBooking && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4">
            <div className="fixed inset-0 bg-black/50" onClick={() => setAssignModalOpen(false)} />
            <div className="relative bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-slate-900">Assign Operator</h2>
                <button onClick={() => setAssignModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-lg">
                  <XMarkIcon className="w-5 h-5" />
                </button>
              </div>

              <div className="mb-6">
                <p className="text-sm text-slate-600 mb-2">Booking Details:</p>
                <div className="p-3 bg-slate-50 rounded-xl">
                  <p className="font-medium">{selectedBooking.tour?.title}</p>
                  <p className="text-sm text-slate-500">Customer: {selectedBooking.user?.name}</p>
                  <p className="text-sm text-slate-500">Date: {format(new Date(selectedBooking.date), 'MMM d, yyyy')}</p>
                  <p className="text-sm text-slate-500">City: {selectedBooking.tour?.city}</p>
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-700 mb-2">Select Operator</label>
                <select
                  value={selectedOperatorId}
                  onChange={(e) => setSelectedOperatorId(e.target.value)}
                  className="input-field-light"
                >
                  <option value="">Choose an operator...</option>
                  {operators.map((op) => (
                    <option key={op._id} value={op._id}>
                      {op.name} - {op.businessName || 'No business name'} ({op.address?.city || 'No city'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setAssignModalOpen(false)}
                  className="flex-1 py-2 border border-slate-300 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAssignOperator}
                  disabled={!selectedOperatorId || updatingId}
                  className="flex-1 py-2 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-colors disabled:opacity-50"
                >
                  Assign Operator
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Operators Management Component
const OperatorsManagement = () => {
  const [operators, setOperators] = useState([]);
  const [pendingOperators, setPendingOperators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [activeTab, setActiveTab] = useState('pending');
  const [selectedOperator, setSelectedOperator] = useState(null);

  useEffect(() => {
    fetchOperators();
  }, []);

  const fetchOperators = async () => {
    setLoading(true);
    try {
      const [pendingRes, allRes] = await Promise.all([
        adminAPI.getPendingOperators(),
        adminAPI.getAllOperators()
      ]);
      setPendingOperators(pendingRes.data || []);
      setOperators(allRes.data || []);
    } catch (error) {
      console.error('Error fetching operators:', error);
      toast.error('Failed to load operators');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id, operatorName) => {
    setProcessingId(id);
    try {
      await adminAPI.approveOperator(id);
      toast.success(`${operatorName} has been approved!`);
      fetchOperators();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to approve operator');
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (id, operatorName) => {
    if (!confirm(`Are you sure you want to reject ${operatorName}?`)) return;
    
    setProcessingId(id);
    try {
      await adminAPI.rejectOperator(id);
      toast.success(`${operatorName} has been rejected`);
      fetchOperators();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reject operator');
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader size="lg" />
      </div>
    );
  }

  const displayOperators = activeTab === 'pending' ? pendingOperators : operators;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900">Operators</h1>
          <p className="text-slate-600">Manage operator accounts and approvals</p>
        </div>
        {pendingOperators.length > 0 && (
          <div className="flex items-center gap-2 px-4 py-2 bg-amber-100 text-amber-800 rounded-xl">
            <BellAlertIcon className="w-5 h-5" />
            <span className="font-medium">{pendingOperators.length} pending approval{pendingOperators.length > 1 ? 's' : ''}</span>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('pending')}
          className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
            activeTab === 'pending'
              ? 'border-primary-500 text-primary-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          Pending ({pendingOperators.length})
        </button>
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
            activeTab === 'all'
              ? 'border-primary-500 text-primary-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          All Operators ({operators.length})
        </button>
      </div>

      {/* Pending Operators Alert */}
      {activeTab === 'pending' && pendingOperators.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <BellAlertIcon className="w-6 h-6 text-amber-600 flex-shrink-0" />
            <div>
              <h3 className="font-semibold text-amber-800">Operators Awaiting Approval</h3>
              <p className="text-sm text-amber-700 mt-1">
                These operators have registered and are waiting for your approval before they can login and create tours.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Operators Table */}
      <div className="card overflow-hidden">
        {displayOperators.length === 0 ? (
          <div className="p-12 text-center">
            <BuildingStorefrontIcon className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">
              {activeTab === 'pending' ? 'No pending operator approvals' : 'No operators found'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Operator</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Business</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Contact</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Location</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {displayOperators.map((operator) => (
                  <tr key={operator._id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-bold">
                          {operator.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{operator.name}</p>
                          <p className="text-sm text-slate-500">{operator.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{operator.businessName || '-'}</td>
                    <td className="px-6 py-4 text-slate-600">{operator.phone || '-'}</td>
                    <td className="px-6 py-4 text-slate-600">
                      {operator.address?.city && operator.address?.state 
                        ? `${operator.address.city}, ${operator.address.state}`
                        : operator.address?.city || operator.address?.state || '-'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${
                        operator.status === 'approved' ? 'bg-green-100 text-green-700' :
                        operator.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                        operator.status === 'rejected' ? 'bg-red-100 text-red-700' :
                        'bg-slate-100 text-slate-700'
                      }`}>
                        {operator.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setSelectedOperator(operator)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors text-sm font-medium"
                        >
                          <EyeIcon className="w-4 h-4" />
                          View
                        </button>
                        {operator.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleApprove(operator._id, operator.name)}
                              disabled={processingId === operator._id}
                              className="inline-flex items-center gap-1 px-3 py-1.5 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors text-sm font-medium disabled:opacity-50"
                            >
                              <CheckCircleIcon className="w-4 h-4" />
                              Approve
                            </button>
                            <button
                              onClick={() => handleReject(operator._id, operator.name)}
                              disabled={processingId === operator._id}
                              className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors text-sm font-medium disabled:opacity-50"
                            >
                              <XCircleIcon className="w-4 h-4" />
                              Reject
                            </button>
                          </>
                        )}
                        {operator.status === 'approved' && (
                          <span className="text-sm text-green-600 font-medium">✓ Active</span>
                        )}
                        {operator.status === 'rejected' && (
                          <button
                            onClick={() => handleApprove(operator._id, operator.name)}
                            disabled={processingId === operator._id}
                            className="text-sm text-primary-600 hover:text-primary-700 font-medium disabled:opacity-50"
                          >
                            Re-approve
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Operator Details Modal */}
      {selectedOperator && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4">
            <div className="fixed inset-0 bg-black/50" onClick={() => setSelectedOperator(null)} />
            <div className="relative bg-white rounded-2xl shadow-xl max-w-lg w-full p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-slate-900">Operator Details</h2>
                <button onClick={() => setSelectedOperator(null)} className="p-2 hover:bg-slate-100 rounded-lg">
                  <XMarkIcon className="w-5 h-5" />
                </button>
              </div>

              <div className="text-center mb-6">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white text-2xl font-bold mx-auto mb-3">
                  {selectedOperator.name?.charAt(0).toUpperCase()}
                </div>
                <h3 className="text-lg font-semibold text-slate-900">{selectedOperator.name}</h3>
                <span className={`inline-block mt-1 px-2 py-1 rounded-full text-xs font-medium capitalize ${
                  selectedOperator.status === 'approved' ? 'bg-green-100 text-green-700' :
                  selectedOperator.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {selectedOperator.status}
                </span>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-slate-50 rounded-xl">
                    <p className="text-xs text-slate-500">Email</p>
                    <p className="font-medium text-slate-900">{selectedOperator.email}</p>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl">
                    <p className="text-xs text-slate-500">Phone</p>
                    <p className="font-medium text-slate-900">{selectedOperator.phone || 'Not provided'}</p>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl">
                  <p className="text-xs text-slate-500">Business Name</p>
                  <p className="font-medium text-slate-900">{selectedOperator.businessName || 'Not provided'}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-slate-50 rounded-xl">
                    <p className="text-xs text-slate-500">City</p>
                    <p className="font-medium text-slate-900">{selectedOperator.address?.city || 'Not provided'}</p>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl">
                    <p className="text-xs text-slate-500">State</p>
                    <p className="font-medium text-slate-900">{selectedOperator.address?.state || 'Not provided'}</p>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl">
                  <p className="text-xs text-slate-500">Registered On</p>
                  <p className="font-medium text-slate-900">{format(new Date(selectedOperator.createdAt), 'MMMM d, yyyy h:mm a')}</p>
                </div>
              </div>

              {selectedOperator.status === 'pending' && (
                <div className="flex gap-3 mt-6 pt-4 border-t border-slate-200">
                  <button
                    onClick={() => { handleApprove(selectedOperator._id, selectedOperator.name); setSelectedOperator(null); }}
                    className="flex-1 py-2 bg-green-600 text-white rounded-xl font-medium hover:bg-green-700 transition-colors"
                  >
                    Approve Operator
                  </button>
                  <button
                    onClick={() => { handleReject(selectedOperator._id, selectedOperator.name); setSelectedOperator(null); }}
                    className="flex-1 py-2 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-colors"
                  >
                    Reject Operator
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Main Admin Dashboard Component
const AdminDashboard = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [pendingCount, setPendingCount] = useState(0);

  // Fetch pending operator count for notification badge
  useEffect(() => {
    const fetchPendingCount = async () => {
      if (user?.role === 'admin') {
        try {
          const response = await adminAPI.getOperatorStats();
          setPendingCount(response.data?.pending || 0);
        } catch (error) {
          console.error('Error fetching pending count:', error);
        }
      }
    };
    fetchPendingCount();
    // Refresh every 30 seconds
    const interval = setInterval(fetchPendingCount, 30000);
    return () => clearInterval(interval);
  }, [user]);

  // Build nav items based on user role
  // Admin: Overview, Tours, Bookings, Operators
  // Operator: Overview, Bookings (assigned to them)
  const navItems = user?.role === 'admin' 
    ? [
        { path: '/admin', label: 'Overview', icon: HomeIcon, exact: true },
        { path: '/admin/tours', label: 'Tours', icon: MapIcon },
        { path: '/admin/bookings', label: 'Bookings', icon: TicketIcon },
        { path: '/admin/operators', label: 'Operators', icon: BuildingStorefrontIcon, badge: pendingCount }
      ]
    : [
        { path: '/admin', label: 'Overview', icon: HomeIcon, exact: true },
        { path: '/admin/bookings', label: 'My Bookings', icon: TicketIcon }
      ];

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="flex">
        {/* Sidebar */}
        <aside className="hidden lg:block w-64 bg-slate-900 min-h-screen fixed left-0 top-0 pt-20">
          <div className="p-6">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-bold">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-white font-medium">{user?.name}</p>
                <p className="text-slate-400 text-sm capitalize">{user?.role}</p>
              </div>
            </div>

            <nav className="space-y-1">
              {navItems.map((item) => {
                const isActive = item.exact 
                  ? location.pathname === item.path
                  : location.pathname.startsWith(item.path) && item.path !== '/admin';

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                      isActive
                        ? 'bg-primary-600 text-white'
                        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <item.icon className="w-5 h-5" />
                    <span className="flex-1">{item.label}</span>
                    {item.badge > 0 && (
                      <span className="px-2 py-0.5 text-xs font-bold bg-red-500 text-white rounded-full">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Mobile nav */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-50">
          <nav className="flex justify-around py-2">
            {navItems.map((item) => {
              const isActive = item.exact 
                ? location.pathname === item.path
                : location.pathname.startsWith(item.path) && item.path !== '/admin';

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex flex-col items-center py-2 px-4 relative ${
                    isActive ? 'text-primary-600' : 'text-slate-500'
                  }`}
                >
                  <div className="relative">
                    <item.icon className="w-6 h-6" />
                    {item.badge > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 text-[10px] font-bold bg-red-500 text-white rounded-full flex items-center justify-center">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <span className="text-xs mt-1">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Main content */}
        <main className="flex-1 lg:ml-64 p-6 lg:p-8 pb-24 lg:pb-8">
          <Routes>
            <Route index element={<DashboardOverview />} />
            <Route path="tours" element={<ToursManagement />} />
            <Route path="bookings" element={<BookingsManagement />} />
            <Route path="operators" element={<OperatorsManagement />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
