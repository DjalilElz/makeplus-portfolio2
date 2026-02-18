/**
 * API Service Layer for MakePlus Portfolio
 * Based on FRONTEND-INTEGRATION-GUIDE.md patterns
 * Adapted for vanilla JavaScript
 */

// API Configuration
const API_CONFIG = {
  BASE_URL: window.location.hostname === 'localhost' 
    ? 'http://localhost:3000/api' 
    : 'https://wemakeplus.com/api',
  TIMEOUT: 10000, // 10 seconds
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000 // 1 second
};

/**
 * Custom API Error class for structured error handling
 */
class ApiError extends Error {
  constructor(message, statusCode, response) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.response = response;
  }
}

/**
 * API Service Class
 * Handles all API communications with error handling and retries
 */
class ApiService {
  constructor() {
    this.baseURL = API_CONFIG.BASE_URL;
  }

  /**
   * Make HTTP request with timeout and error handling
   * @private
   */
  async _request(endpoint, options = {}, retryCount = 0) {
    const url = `${this.baseURL}${endpoint}`;
    
    // Set default headers
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };

    // Create abort controller for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.TIMEOUT);

    try {
      const response = await fetch(url, {
        ...options,
        headers,
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      // Handle non-OK responses
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new ApiError(
          errorData.message || `HTTP Error: ${response.status}`,
          response.status,
          errorData
        );
      }

      // Parse response
      const data = await response.json();
      return data;

    } catch (error) {
      clearTimeout(timeoutId);

      // Handle timeout
      if (error.name === 'AbortError') {
        throw new ApiError('Request timeout', 408, null);
      }

      // Handle network errors
      if (error.name === 'TypeError' && !navigator.onLine) {
        throw new ApiError('No internet connection', 0, null);
      }

      // Retry logic for 5xx errors
      if (error.statusCode >= 500 && retryCount < API_CONFIG.RETRY_ATTEMPTS) {
        await this._delay(API_CONFIG.RETRY_DELAY * (retryCount + 1));
        return this._request(endpoint, options, retryCount + 1);
      }

      throw error;
    }
  }

  /**
   * Delay helper for retry logic
   * @private
   */
  _delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * GET request
   */
  async get(endpoint) {
    return this._request(endpoint, { method: 'GET' });
  }

  /**
   * POST request
   */
  async post(endpoint, data) {
    return this._request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  /**
   * PUT request
   */
  async put(endpoint, data) {
    return this._request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }

  /**
   * DELETE request
   */
  async delete(endpoint) {
    return this._request(endpoint, { method: 'DELETE' });
  }

  // ==================== PUBLIC API ENDPOINTS ====================

  /**
   * Check API health
   */
  async checkHealth() {
    return this.get('/health');
  }

  /**
   * Get all active videos
   */
  async getVideos() {
    return this.get('/content/videos');
  }

  /**
   * Get all active partners
   */
  async getPartners() {
    return this.get('/content/partners');
  }

  /**
   * Get portfolio statistics
   */
  async getStats() {
    return this.get('/content/stats');
  }

  /**
   * Submit contact form
   * @param {Object} formData - Contact form data
   * @param {string} formData.name - Contact name (2-100 chars)
   * @param {string} formData.email - Contact email
   * @param {string} formData.phone - Contact phone (optional, 10-20 chars)
   * @param {string} formData.subject - Message subject (optional, 2-200 chars)
   * @param {string} formData.message - Message content (10-2000 chars)
   */
  async submitContact(formData) {
    // Client-side validation
    const errors = this._validateContactForm(formData);
    if (errors.length > 0) {
      throw new ApiError(errors.join(', '), 400, { errors });
    }

    return this.post('/contact', formData);
  }

  /**
   * Validate contact form data
   * @private
   */
  _validateContactForm(data) {
    const errors = [];

    // Name validation
    if (!data.name || data.name.trim().length < 2) {
      errors.push('Name must be at least 2 characters');
    }
    if (data.name && data.name.length > 100) {
      errors.push('Name must be less than 100 characters');
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!data.email || !emailRegex.test(data.email)) {
      errors.push('Invalid email address');
    }

    // Phone validation (optional)
    if (data.phone) {
      if (data.phone.length < 10 || data.phone.length > 20) {
        errors.push('Phone number must be between 10 and 20 characters');
      }
    }

    // Subject validation (optional)
    if (data.subject) {
      if (data.subject.length < 2 || data.subject.length > 200) {
        errors.push('Subject must be between 2 and 200 characters');
      }
    }

    // Message validation
    if (!data.message || data.message.trim().length < 10) {
      errors.push('Message must be at least 10 characters');
    }
    if (data.message && data.message.length > 2000) {
      errors.push('Message must be less than 2000 characters');
    }

    return errors;
  }
}

// Export singleton instance
const apiService = new ApiService();

// Make it globally available
window.ApiService = apiService;
window.ApiError = ApiError;

console.log('✅ API Service initialized with base URL:', API_CONFIG.BASE_URL);
