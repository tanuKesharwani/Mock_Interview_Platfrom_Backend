import axios from 'axios';

// Ensure you have NEXT_PUBLIC_API_URL set in your .env.local
// Example: NEXT_PUBLIC_API_URL=http://localhost:8080
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'https://cupbearer-saved-babble.ngrok-free.dev',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    // Bypass ngrok browser warning for GET requests
    config.headers.set('ngrok-skip-browser-warning', 'true');
    
    // We are running this on the client mostly, check localStorage for token
    if (typeof window !== 'undefined') {
      const authStore = localStorage.getItem('auth-storage');
      if (authStore) {
        try {
          const parsed = JSON.parse(authStore);
          const token = parsed?.state?.token;
          if (token && config.headers) {
            config.headers.set('Authorization', `Bearer ${token}`);
          }
        } catch (e) {
          console.error("Failed to parse auth token", e);
        }
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
