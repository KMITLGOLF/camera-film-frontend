// API client for Camera Film backend authentication
const API_BASE_URL = 'https://camera-film-backend-production.up.railway.app/api';

// Store token in localStorage
const getToken = () => localStorage.getItem('access_token');
const setToken = (token) => localStorage.setItem('access_token', token);
const removeToken = () => localStorage.removeItem('access_token');

// Helper for API calls
const apiCall = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw {
        status: response.status,
        message: data.message || 'An error occurred',
        data,
      };
    }

    return data;
  } catch (error) {
    if (error.status) {
      throw error;
    }
    throw {
      status: 500,
      message: error.message || 'Network error',
      data: error,
    };
  }
};

export const authClient = {
  // Register new user
  register: async (email, password) => {
    const response = await apiCall('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    return response;
  },

  // Verify OTP
  verifyOtp: async (email, otpCode) => {
    const response = await apiCall('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otpCode }),
    });
    if (response.access_token) {
      setToken(response.access_token);
    }
    return response;
  },

  // Login with email and password
  loginViaEmailPassword: async (email, password) => {
    const response = await apiCall('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (response.access_token) {
      setToken(response.access_token);
    }
    return response;
  },

  // Get current user
  me: async () => {
    const response = await apiCall('/auth/me', {
      method: 'GET',
    });
    return response.user;
  },

  // Request password reset
  resetPasswordRequest: async (email) => {
    const response = await apiCall('/auth/reset-password-request', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
    return response;
  },

  // Reset password
  resetPassword: async (resetToken, newPassword) => {
    const response = await apiCall('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ resetToken, newPassword }),
    });
    return response;
  },

  // Logout
  logout: async () => {
    try {
      await apiCall('/auth/logout', {
        method: 'POST',
      });
    } catch (error) {
      console.error('Logout error:', error);
    }
    removeToken();
  },

  // Utility: set token
  setToken,

  // Utility: get token
  getToken,

  // Utility: remove token
  removeToken,
};

export default authClient;
