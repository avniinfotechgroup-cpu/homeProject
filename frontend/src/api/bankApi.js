import api from './axios.js';

export const bankApi = {
  // Public APIs
  getBanks: () => api.get('/banks'),
  
  // New search endpoints
  searchByBankName: (params) => api.get('/search/by-bank-name', { params }),
  searchByIFSC: (params) => api.get('/search/by-ifsc', { params }),
  searchByAddress: (params) => api.get('/search/by-address', { params }),
  
  // Legacy search (for backward compatibility)
  searchBranches: (params) => api.get('/branches/search', { params }),
  
  getBranchByIFSC: (code) => api.get(`/branches/ifsc/${code}`),
  
  getStates: () => api.get('/states'),
  
  getDistricts: (stateOrParams) => {
    const params = typeof stateOrParams === 'object' ? stateOrParams : { state: stateOrParams };
    return api.get('/districts', { params });
  },
  // Get districts from bank_master (matches actual branch data - use for bank search)
  getDistrictsFromBanks: (stateOrParams) => {
    const params = typeof stateOrParams === 'object' ? stateOrParams : { state: stateOrParams };
    return api.get('/districts-from-banks', { params });
  },
  
  // Bank details
  getBankDetails: (bankId) => api.get(`/banks/${bankId}`),
  getBankBranches: (bankId, params) => api.get(`/banks/${bankId}/branches`, { params }),
  
  // Admin APIs
  login: (credentials) => api.post('/admin/login', credentials),
  
  getDashboard: () => api.get('/admin/dashboard'),
  
  getBranches: (params) => api.get('/admin/branches', { params }),
  
  createBranch: (data) => api.post('/admin/branch', data),
  
  updateBranch: (id, data) => api.put(`/admin/branch/${id}`, data),
  
  deleteBranch: (id) => api.delete(`/admin/branch/${id}`),
  
  uploadCSV: (file) => {
    const formData = new FormData();
    formData.append('csv', file);
    return api.post('/admin/upload-csv', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  }
};
