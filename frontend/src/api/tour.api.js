import axiosInstance from './axiosInstance';

export const tourAPI = {
  getTours: async (params = {}) => {
    const response = await axiosInstance.get('/tours', { params });
    return response.data;
  },

  getTour: async (id) => {
    const response = await axiosInstance.get(`/tours/${id}`);
    return response.data;
  },

  getFeaturedTours: async () => {
    const response = await axiosInstance.get('/tours/featured');
    return response.data;
  },

  getDestinations: async () => {
    const response = await axiosInstance.get('/tours/destinations');
    return response.data;
  },

  getToursByCity: async (city) => {
    const response = await axiosInstance.get(`/tours/city/${city}`);
    return response.data;
  },

  createTour: async (tourData) => {
    const response = await axiosInstance.post('/tours', tourData);
    return response.data;
  },

  updateTour: async (id, tourData) => {
    const response = await axiosInstance.put(`/tours/${id}`, tourData);
    return response.data;
  },

  deleteTour: async (id) => {
    const response = await axiosInstance.delete(`/tours/${id}`);
    return response.data;
  },

  addReview: async (id, reviewData) => {
    const response = await axiosInstance.post(`/tours/${id}/reviews`, reviewData);
    return response.data;
  },
};

export default tourAPI;
