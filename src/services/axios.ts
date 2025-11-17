import config from "@/config";
import base from "@/lib/base-axios";
import { clearStorage, getLocalStorage, setLocalStorage } from "@/utils/common";
import type { AxiosRequestConfig, AxiosResponse, AxiosProgressEvent } from "axios";
import axios from "axios";
import { message } from "antd"; // ✅ If you're using Ant Design notifications

interface FetchAPIParams {
  method?: AxiosRequestConfig["method"];
  url: string;
  queryParams?: Record<string, any>;
  bodyData?: Record<string, any> | FormData;
  headers?: Record<string, string>;
  responseType?: AxiosRequestConfig["responseType"];
  onUploadProgress?: (event: AxiosProgressEvent) => void;
}

async function APIrequest<T = any>({
  method = "GET",
  url,
  queryParams,
  bodyData,
  headers = {},
  responseType = "json",
  onUploadProgress,
}: FetchAPIParams): Promise<T | null> {
  try {
    // 🚨 Skip token check for auth endpoints
    const isAuthEndpoint = url.includes("login") || url.includes("refresh-token");

    if (!isAuthEndpoint) {
      const accessToken = getLocalStorage("accessToken");
      const refreshToken = getLocalStorage("refreshToken");

      if (!accessToken || !refreshToken) {
        console.warn("Missing tokens — redirecting to login");
        clearStorage();
        window.location.href = "/login";
        return null;
      }

      headers = {
        ...headers,
        Authorization: `Bearer ${accessToken}`,
      };
    }

    const configObj: AxiosRequestConfig = {
      method,
      url,
      responseType,
      headers,
      onUploadProgress, // ✅ progress support
    };

    // ✅ Add query params
    if (queryParams) {
      const params: Record<string, any> = {};
      Object.entries(queryParams).forEach(([key, value]) => {
        if (value !== null && value !== undefined && value !== "") {
          params[key] = value;
        }
      });
      configObj.params = params;
    }

    // ✅ Add body data
    if (bodyData) {
      if (bodyData instanceof FormData) {
        configObj.headers = {
          ...configObj.headers,
          "Content-Type": "multipart/form-data",
        };
        configObj.data = bodyData;
      } else {
        const payload: Record<string, any> = {};
        Object.entries(bodyData).forEach(([key, value]) => {
          if (typeof value === "string") value = value.trim();
          if (value !== null && value !== undefined && value !== "") {
            payload[key] = value;
          }
        });
        configObj.data = payload;
      }
    }

    // ✅ Send request
    const response: AxiosResponse<T> = await base.request<T>(configObj);
    return response.data;

  } catch (error: any) {
    const status = error?.response?.status;
    console.error("API Error:", status || error);

    // 🔐 Handle unauthorized access
    if (status === 401) {
      console.warn("Unauthorized (401): redirecting to login...");
      clearStorage();
      window.location.href = "/login";
      return null;
    }

    // ❗ Handle internal server errors (500)
    if (status === 500) {
      message.error("Internal Server Error. Please try again later."); // ✅ show friendly message
      return null;
    }

    // 🔄 Try refreshing token if possible (for other errors)
    try {
      const refreshToken = getLocalStorage("refreshToken");
      const accessToken = getLocalStorage("accessToken");

      if (!refreshToken) {
        console.warn("No refresh token found: redirecting to login...");
        clearStorage();
        window.location.href = "/login";
        return null;
      }

      console.log("Attempting token refresh...");

      const refreshResponse = await axios.post(
        `${config.API_BASE_URL}/api/Auth/refresh-token`,
        { refreshToken, accessToken },
        { headers: { "Content-Type": "application/json" } }
      );

      const newAccessToken = (refreshResponse.data as any)?.access;
      const newRefreshToken = (refreshResponse.data as any)?.refresh;

      if (newAccessToken) setLocalStorage("accessToken", newAccessToken);
      if (newRefreshToken) setLocalStorage("refreshToken", newRefreshToken);

      if (!newAccessToken) {
        console.warn("No new access token returned: redirecting to login...");
        clearStorage();
        window.location.href = "/login";
        return null;
      }

      console.log("Token refreshed successfully.");
      // ❗ Optional: retry original request here

    } catch (err) {
      console.error("Token refresh failed:", err);
      clearStorage();
      window.location.href = "/login";
    }

    return null;
  }
}

export default APIrequest;
