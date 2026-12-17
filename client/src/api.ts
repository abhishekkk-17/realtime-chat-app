import type { Message, Room, User } from "./types";

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

async function request<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const res = await fetch(API_URL + path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Something went wrong");
  return data as T;
}

interface AuthResponse { token: string; user: User }

export const api = {
  register: (username: string, password: string) =>
    request<AuthResponse>("/api/auth/register", { method: "POST", body: JSON.stringify({ username, password }) }),
  login: (username: string, password: string) =>
    request<AuthResponse>("/api/auth/login", { method: "POST", body: JSON.stringify({ username, password }) }),
  me: (token: string) => request<{ user: User }>("/api/auth/me", {}, token),
  rooms: (token: string) => request<Room[]>("/api/rooms", {}, token),
  createRoom: (token: string, name: string) =>
    request<Room>("/api/rooms", { method: "POST", body: JSON.stringify({ name }) }, token),
  messages: (token: string, room: string) => request<Message[]>(`/api/rooms/${room}/messages`, {}, token),
};
