
import axios from "axios";
import store from "../store/store.js";
import { clearCredentials } from "../store/slices/authSlice.js";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json"
    }
});

// Shared refresh request prevents multiple simultaneous refreshes
let refreshPromise = null;

api.interceptors.response.use(
    (response) => response,

    async (error) => {
        const originalRequest = error.config;

        if (
            error.response?.status !== 401 ||
            !originalRequest ||
            originalRequest._retry
        ) {
            return Promise.reject(error);
        }

        const excludedUrls = [
            "/auth/login",
            "/auth/register",
            "/auth/verify-email",
            "/auth/resend-verification",
            "/auth/forgot-password",
            "/auth/reset-password",
            "/auth/refresh"
        ];

        if (excludedUrls.some((url) => originalRequest.url?.includes(url))) {
            return Promise.reject(error);
        }

        originalRequest._retry = true;

        try {
            if (!refreshPromise) {
                const baseURL = api.defaults.baseURL.replace(/\/$/, "");

                refreshPromise = axios.post(
                    `${baseURL}/auth/refresh`,
                    {},
                    {
                        withCredentials: true
                    }
                );
            }

            await refreshPromise;

            return api(originalRequest);

        } catch (refreshError) {
            store.dispatch(clearCredentials());
            return Promise.reject(refreshError);

        } finally {
            refreshPromise = null;
        }
    }
);

export default api;
