import axiosInstance from './axiosInstance';

export const authAPI = {
  // Register regular user
  register: async (userData) => {
    const response = await axiosInstance.post('/auth/register', userData);
    return response.data;
  },

  // Register operator (requires admin approval)
  registerOperator: async (operatorData) => {
    const response = await axiosInstance.post('/auth/register-operator', operatorData);
    return response.data;
  },

  login: async (credentials) => {
    const response = await axiosInstance.post('/auth/login', credentials);
    return response.data;
  },

  getMe: async () => {
    const response = await axiosInstance.get('/auth/me');
    return response.data;
  },

  updateProfile: async (profileData) => {
    const response = await axiosInstance.put('/auth/profile', profileData);
    return response.data;
  },

  updatePassword: async (passwordData) => {
    const response = await axiosInstance.put('/auth/password', passwordData);
    return response.data;
  },

  // Forgot password
  forgotPassword: async (email) => {
    const response = await axiosInstance.post('/auth/forgot-password', { email });
    return response.data;
  },

  // Verify reset token
  verifyResetToken: async (token) => {
    const response = await axiosInstance.get(`/auth/reset-password/${token}`);
    return response.data;
  },

  // Reset password
  resetPassword: async (token, password) => {
    const response = await axiosInstance.put(`/auth/reset-password/${token}`, { password });
    return response.data;
  },
};

export default authAPI;
