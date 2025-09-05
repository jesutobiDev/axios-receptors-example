/**
 * Comprehensive Axios Client with Authentication Handling
 * * This module provides a pre-configured axios instance that automatically:
 * - Attaches access tokens to requests (except auth endpoints)
 * - Handles token refresh on 401 errors
 * - Redirects to login when refresh fails
 * - Provides consistent error handling
 * */
import { shouldExcludeAccessToken } from '../utils/excludeAccessToken';
import { getAccessToken, getRefreshToken, setRefreshToken, setAccessToken, removeAccessToken, removeRefreshToken } from '../utils/tokenHandler';
import axios from 'axios';

// ============================================
// CONFIGURATION CONSTANTS
// ============================================

/**
 * Base configuration for the API client
 */
const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL,
  TIMEOUT: 10000, // 10 seconds
  RETRY_ATTEMPTS: 3,
};

// ============================================
// AXIOS INSTANCE CREATION
// ============================================

/**
 * Create the main axios instance with base configuration
 */
const axiosClient = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ============================================
// TOKEN REFRESH & REQUEST QUEUING
// ============================================
let isRefreshing = false;
let failedQueue: Array<{ resolve: (value?: unknown) => void; reject: (reason?: unknown) => void; }> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// ============================================
// REQUEST INTERCEPTOR
// ============================================

/**
 * Request interceptor to attach access tokens to outgoing requests
 * * This interceptor:
 * 1. Checks if the request is to an auth endpoint
 * 2. If not, attaches the access token to the Authorization header
 * 3. Logs the request for debugging (in development)
 */
axiosClient.interceptors.request.use(
  (config) => {
    // Get the access token
    const accessToken = getAccessToken();

    // Only attach token if:
    // 1. We have a token
    // 2. This is not an auth endpoint (except logout)
    // 3. We haven't already set an Authorization header
    
    if (accessToken && !shouldExcludeAccessToken(config.url ?? "") && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    
    // Log request in development
    if (import.meta.env.NODE_ENV === 'development') {
      console.log('🚀 API Request:', {
        method: config.method?.toUpperCase(),
        url: config.url,
        hasToken: !!config.headers.Authorization,
        data: config.data
      });
    }
    
    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// ============================================
// RESPONSE INTERCEPTOR
// ============================================

/**
 * Response interceptor to handle 401 errors and token refresh
 * * This interceptor:
 * 1. Checks for 401 Unauthorized responses
 * 2. Attempts to refresh the token
 * 3. Retries the original request with the new token
 * 4. Handles logout if refresh fails
 */
axiosClient.interceptors.response.use(
  (response) => {
    // Log successful response in development
    if (import.meta.env.NODE_ENV === 'development') {
      console.log('✅ API Response:', {
        status: response.status,
        url: response.config.url,
        method: response.config.method?.toUpperCase()
      });
    }
    
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    // Do not handle the error if it doesn't have a response or it's not a 401
    if (!error.response || error.response.status !== 401 || originalRequest.url?.includes('refresh-token')) {
      // Log error in development
      if (import.meta.env.NODE_ENV === 'development') {
        console.error('❌ API Error:', {
          status: error.response?.status,
          url: error.config?.url,
          method: error.config?.method?.toUpperCase(),
          message: error.response?.data?.message || error.message
        });
      }
      return Promise.reject(error);
    }
    
    // If we are already refreshing the token, add the original request to a queue
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then(token => {
        originalRequest.headers.Authorization = `Bearer ${token}`;
        return axiosClient(originalRequest);
      }).catch(err => {
        return Promise.reject(err);
      });
    }

    // Set flag and attempt to refresh the token
    isRefreshing = true;
    try {
      const refreshToken = getRefreshToken();
      if (!refreshToken) {
        throw new Error('No refresh token found');
      }
      console.log("Attempting to refresh token with:", refreshToken);
      const response = await axios.post(`${API_CONFIG.BASE_URL}auth/refresh-token`, { refreshToken });
      console.log("Refresh token response:", response);
      
      const newAccessToken = response.data.access_token;
      const newRefreshToken = response.data.refresh_token;
      setAccessToken(newAccessToken);
      setRefreshToken(newRefreshToken);

      // Update the original request with the new token
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
      
      // Process the queue with the new token
      processQueue(null, newAccessToken);
      
      // Retry the original request
      return axiosClient(originalRequest);
      
    } catch (refreshError) {
      console.error('Token refresh failed:', refreshError);
      // Refresh failed, clear tokens and redirect to login
      processQueue(refreshError);
      removeAccessToken();
      removeRefreshToken();
      window.location.href = '/login'; // Or use a router method
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export { axiosClient };
