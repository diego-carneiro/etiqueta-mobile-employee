import axios, { isAxiosError } from "axios";
import { API_TIMEOUT_MS, API_URL } from "./config";
import { authStorage } from "./authStorage";
import { endSession } from "./session";

const api = axios.create({
  baseURL: API_URL,
  timeout: API_TIMEOUT_MS,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

api.interceptors.request.use(async (config) => {
  const token = await authStorage.getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Token vencido ou revogado: encerra a sessão uma vez e volta ao login. As
// rotas de login respondem 401/404 para senha errada e ficam de fora.
api.interceptors.response.use(undefined, async (error) => {
  const url = isAxiosError(error) ? (error.config?.url ?? "") : "";
  if (
    isAxiosError(error) &&
    error.response?.status === 401 &&
    !url.endsWith("/login")
  ) {
    await endSession();
  }
  return Promise.reject(error);
});

export default api;
