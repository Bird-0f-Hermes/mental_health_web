import axios from 'axios';

export const BACKEND_URL = import.meta.env.VITE_REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

// Axios instance with credentials baked in
const api = axios.create({
  baseURL: API,
  withCredentials: true,
});

export default api;