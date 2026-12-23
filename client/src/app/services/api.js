import axios from "axios";

// Create one Axios instance for the backend API
const api = axios.create({
       baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
});


// Add JWT token to protected requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});


// Handle authentication errors from the backend
api.interceptors.response.use(
    (response) => response,

    (error) => {
        if (
            error.response?.status === 401 &&
            window.location.pathname !== "/login"
        ) {
            // Remove expired or invalid login information
            localStorage.removeItem("token");
            localStorage.removeItem("user");

            // Send the user back to login
            window.location.href = "/login";
        }

        return Promise.reject(error);
    }
);

export default api;