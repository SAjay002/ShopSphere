import axios from "axios";

const api = axios.create({
  baseURL: "/ShopSphere",
  withCredentials: true,
});

// Variables to manage the queue
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve();
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    // DO NOT trigger "Session Expired" or Refresh logic if the URL is /login
    if (originalRequest.url.includes('/Auth/login')) {
      return Promise.reject(error);
    }
    if (error.response?.status === 401 && !originalRequest._retry) {
      // If a refresh is already in progress, add this request to the queue
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(() => {
            return api(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Only ONE call is made to the backend here
        await axios.post(
          "/ShopSphere/Auth/refresh-token",
          {},
          { withCredentials: true },
        );

        isRefreshing = false;
        processQueue(null); // Resolve all waiting requests
        return api(originalRequest);
      } catch (refreshError) {
        isRefreshing = false;
        processQueue(refreshError, null); // Reject all waiting requests
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  },
);

export default api;
