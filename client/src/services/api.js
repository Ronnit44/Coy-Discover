import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3001",
  timeout: 10000,
  headers: { "Content-Type": "application/json" }
});

export async function fetchFeed() {
  const { data } = await api.get("/feed");
  return data;
}

export async function submitSwipe(profileId, action) {
  const { data } = await api.post("/swipe", { profileId, action });
  return data;
}

export async function fetchMatches() {
  const { data } = await api.get("/matches");
  return data;
}

export function getApiError(error) {
  return error.response?.data?.error || "Could not connect to Coy right now. Please try again.";
}
