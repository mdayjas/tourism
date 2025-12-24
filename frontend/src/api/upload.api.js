import axiosInstance from './axiosInstance';

export const uploadAPI = {
  // Upload images
  uploadImages: async (files) => {
    const formData = new FormData();
    files.forEach(file => {
      formData.append('images', file);
    });
    
    const response = await axiosInstance.post('/upload/images', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  // Delete an image
  deleteImage: async (filename) => {
    const response = await axiosInstance.delete(`/upload/images/${filename}`);
    return response.data;
  },

  // Upload bulk tours from CSV/Excel
  uploadBulkTours: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await axiosInstance.post('/upload/bulk-tours', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  // Get template download URL
  getTemplateUrl: () => {
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    return `${baseUrl}/upload/template`;
  }
};

export default uploadAPI;
