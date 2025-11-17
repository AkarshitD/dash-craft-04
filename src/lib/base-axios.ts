import axios, { AxiosError, AxiosRequestConfig } from "axios";
import config from "../config";
import {
  getLocalStorageToken,
  getLocalStorage,
  clearStorage,
  setLocalStorage,
} from "../utils/common";



const base = axios.create({
  baseURL: config.API_BASE_URL,
  timeout: 60000,
  headers: {
    "Content-Type": "application/json",
  },
});

base.interceptors.request.use(
  (request) => {
    const token = getLocalStorageToken();
    if (token) {
      request.headers?.set("Authorization", `Bearer ${token}`);
    }
    return request;
  },
  (error) => Promise.reject(error)
);



base.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };
    const refreshToken = getLocalStorage("refresh");

    if (error.response?.status === 401 && refreshToken && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        // 👉 call refresh token endpoint
        console.log("Attempting token refresh...");
        const refreshResponse = await axios.post(`${config.API_BASE_URL}/auth/refresh/`, {
          refresh: refreshToken,
        });

        const newAccessToken = (refreshResponse.data as any)?.access;
        if (newAccessToken) {
          setLocalStorage("access", newAccessToken);

          // ✅ Fix for Axios v1 headers typing
          originalRequest.headers = {
            ...(originalRequest.headers || {}),
            Authorization: `Bearer ${newAccessToken}`,
          };

          // retry original request with new token
          return base(originalRequest);
        }
      } catch (err) {
        clearStorage();
        window.location.href = "http://localhost:5173/"; 
        return Promise.reject(err);
      }
    }

    return Promise.reject(error);
  }
);

export default base;
