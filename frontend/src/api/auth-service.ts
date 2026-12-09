import client from "./client";
import type { User } from "../types/user";

// Oturum istekleri: kayıt, giriş ve "ben kimim?".

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

// POST /auth/register — 201 ile yeni kullanıcı; e-posta kayıtlıysa 409.
export async function register(data: RegisterData): Promise<User> {
  const res = await client.post<User>("/auth/register", data);
  return res.data;
}

// POST /auth/login — { token, user }; bilgiler yanlışsa 401.
export async function login(email: string, password: string): Promise<LoginResponse> {
  const res = await client.post<LoginResponse>("/auth/login", { email, password });
  return res.data;
}

// GET /auth/me — token'ın sahibi olan kullanıcı; token geçersizse 401.
export async function getCurrentUser(): Promise<User> {
  const res = await client.get<User>("/auth/me");
  return res.data;
}
