import axios from "axios";

const TOKEN_KEY = "opspilot_token";
const rawApiBase = import.meta.env.VITE_API_URL ?? "http://localhost:8080";
const normalizedApiBase = rawApiBase.replace(/\/+$/, "").replace(/\/api$/, "");

export const api = axios.create({
  baseURL: `${normalizedApiBase}/api`,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function extractApiError(error: unknown, fallback = "Request failed"): string {
  if (axios.isAxiosError(error)) {
    return (
      (error.response?.data as { message?: string } | undefined)?.message ??
      error.message ??
      fallback
    );
  }
  return fallback;
}

export { TOKEN_KEY };
