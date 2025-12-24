import axiosInstance from './axiosInstance';

export const bookingAPI = {
  createBooking: async (bookingData) => {
    const response = await axiosInstance.post('/bookings', bookingData);
    return response.data;
  },

  getUserBookings: async (params = {}) => {
    const response = await axiosInstance.get('/bookings/user', { params });
    return response.data;
  },

  getBooking: async (id) => {
    const response = await axiosInstance.get(`/bookings/${id}`);
    return response.data;
  },

  updateBooking: async (id, data) => {
    const response = await axiosInstance.put(`/bookings/${id}`, data);
    return response.data;
  },

  cancelBooking: async (id) => {
    const response = await axiosInstance.put(`/bookings/${id}/cancel`);
    return response.data;
  },

  // Admin endpoints
  getAllBookings: async (params = {}) => {
    const response = await axiosInstance.get('/bookings', { params });
    return response.data;
  },

  getBookingStats: async () => {
    const response = await axiosInstance.get('/bookings/stats');
    return response.data;
  },

  // Admin - Assign booking to operator
  assignBooking: async (bookingId, operatorId) => {
    const response = await axiosInstance.put(`/bookings/${bookingId}/assign`, { operatorId });
    return response.data;
  },

  // Admin - Confirm booking after operator accepts
  confirmBooking: async (bookingId) => {
    const response = await axiosInstance.put(`/bookings/${bookingId}/confirm`);
    return response.data;
  },

  // Operator endpoints
  getOperatorBookings: async (params = {}) => {
    const response = await axiosInstance.get('/bookings/operator', { params });
    return response.data;
  },

  acceptBooking: async (bookingId) => {
    const response = await axiosInstance.put(`/bookings/${bookingId}/accept`);
    return response.data;
  },

  rejectBooking: async (bookingId, reason) => {
    const response = await axiosInstance.put(`/bookings/${bookingId}/reject`, { reason });
    return response.data;
  },
};

export default bookingAPI;
