import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api",
});

// Ce petit bout de code ajoutera le token automatiquement s'il existe
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
