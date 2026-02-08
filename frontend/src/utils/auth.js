export const authUtils = {
  setToken: (token) => {
    localStorage.setItem('adminToken', token);
  },
  
  getToken: () => {
    return localStorage.getItem('adminToken');
  },
  
  setAdmin: (admin) => {
    localStorage.setItem('admin', JSON.stringify(admin));
  },
  
  getAdmin: () => {
    const admin = localStorage.getItem('admin');
    return admin ? JSON.parse(admin) : null;
  },
  
  logout: () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('admin');
  },
  
  isAuthenticated: () => {
    return !!localStorage.getItem('adminToken');
  }
};

