import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AUTH_STORAGE_KEYS } from "./authStorage";

const api = axios.create({
  baseURL: "https://etiqueta-back-production.up.railway.app",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem(AUTH_STORAGE_KEYS.token);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;
