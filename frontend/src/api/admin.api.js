import axiosInstance from './axiosInstance';

export const adminAPI = {
  // Get pending operators
  getPendingOperators: async () => {
    const response = await axiosInstance.get('/admin/operators/pending');
    return response.data;
  },

  // Get all operators with optional status filter
  getAllOperators: async (status = null) => {
    const url = status ? `/admin/operators?status=${status}` : '/admin/operators';
    const response = await axiosInstance.get(url);
    return response.data;
  },

  // Get operator by ID
  getOperator: async (id) => {
    const response = await axiosInstance.get(`/admin/operators/${id}`);
    return response.data;
  },

  // Approve operator
  approveOperator: async (id) => {
    const response = await axiosInstance.put(`/admin/operators/${id}/approve`);
    return response.data;
  },

  // Reject operator
  rejectOperator: async (id) => {
    const response = await axiosInstance.put(`/admin/operators/${id}/reject`);
    return response.data;
  },

  // Get operator statistics
  getOperatorStats: async () => {
    const response = await axiosInstance.get('/admin/operators/stats');
    return response.data;
  },

  // Get approved operators (for assignment dropdown)
  getApprovedOperators: async () => {
    const response = await axiosInstance.get('/admin/operators?status=approved');
    return response.data;
  },
};

// Public API for users to see operators
export const publicAPI = {
  getAvailableOperators: async () => {
    const response = await axiosInstance.get('/public/operators');
    return response.data;
  },
  
  // Get operators by city for tour booking
  getOperatorsByCity: async (city, state = null) => {
    const url = state 
      ? `/public/operators/city/${encodeURIComponent(city)}?state=${encodeURIComponent(state)}`
      : `/public/operators/city/${encodeURIComponent(city)}`;
    const response = await axiosInstance.get(url);
    return response.data;
  },
  
  // Get booked time slots for a tour on a specific date
  getBookedSlots: async (tourId, date) => {
    const response = await axiosInstance.get(`/public/tours/${tourId}/booked-slots?date=${date}`);
    return response.data;
  },
};

export default adminAPI;
