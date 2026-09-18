import axios from "axios";

// Create one Axios instance for the backend API
const api = axios.create({
    baseURL: "http://localhost:5000/api"
});

// Add the JWT token to protected requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

export default api;