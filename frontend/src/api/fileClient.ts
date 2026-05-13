import axios from "axios";

export const fileClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL, // 👈 ENV
});
