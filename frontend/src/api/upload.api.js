import axiosInstance from './axiosInstance';

export const uploadAPI = {
  /**
   * Upload images to SiteGround via backend proxy
   * Images are uploaded to: https://jas.justasolutionaway.com/uploads/tourism/images/
   * @param {File[]} files - Array of image files to upload
   * @param {Function} onProgress - Optional progress callback (0-100)
   * @returns {Promise<{success: boolean, data: Array<{url: string, filename: string}>}>}
   */
  uploadImages: async (files, onProgress = null) => {
    const formData = new FormData();
    files.forEach(file => {
      formData.append('images', file);
    });
    
    const response = await axiosInstance.post('/upload/images', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(percentCompleted);
        }
      }
    });
    return response.data;
  },

  /**
   * Delete an image from SiteGround
   * @param {string} filename - The filename to delete (not the full URL)
   */
  deleteImage: async (filename) => {
    const response = await axiosInstance.delete(`/upload/images/${filename}`);
    return response.data;
  },

  /**
   * Extract filename from SiteGround image URL
   * @param {string} url - Full image URL
   * @returns {string} - Filename only
   */
  getFilenameFromUrl: (url) => {
    if (!url) return null;
    const parts = url.split('/');
    return parts[parts.length - 1];
  },

  /**
   * Upload bulk tours from CSV/Excel
   * @param {File} file - CSV or Excel file
   * @param {Function} onProgress - Optional progress callback
   */
  uploadBulkTours: async (file, onProgress = null) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await axiosInstance.post('/upload/bulk-tours', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(percentCompleted);
        }
      }
    });
    return response.data;
  },

  /**
   * Get template download URL
   */
  getTemplateUrl: () => {
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    return `${baseUrl}/upload/template`;
  }
};

export default uploadAPI;
