import client from "./client";
import type { CampusEvent, Category, EventPayload } from "../types/campus-event";

// Etkinlik istekleri. Hepsi ortak istemciyi kullanır ve yanıtın data kısmını döndürür.
// Component'ler Axios'u doğrudan çağırmaz; bu fonksiyonları çağırır.

export interface EventQuery {
  search?: string;
  category?: Category | "";
}

// GET /events?search=...&category=... — süzmeyi backend yapar.
// Boş değerler parametre olarak gönderilmez.
export async function getEvents(query: EventQuery = {}): Promise<CampusEvent[]> {
  const params: Record<string, string> = {};
  const search = query.search?.trim();
  if (search) params.search = search;
  if (query.category) params.category = query.category;
  const res = await client.get<CampusEvent[]>("/events", { params });
  return res.data;
}

// GET /events/upcoming — bugün ve sonrası, en yakın önce
export async function getUpcomingEvents(): Promise<CampusEvent[]> {
  const res = await client.get<CampusEvent[]>("/events/upcoming");
  return res.data;
}

// GET /events/:id — yoksa backend 404 döner
export async function getEventById(id: string): Promise<CampusEvent> {
  const res = await client.get<CampusEvent>(`/events/${id}`);
  return res.data;
}

// POST /events (token gerekir). Yanıt: _id ve owner'ı olan yeni etkinlik.
export async function createEvent(payload: EventPayload): Promise<CampusEvent> {
  const res = await client.post<CampusEvent>("/events", payload);
  return res.data;
}

// PATCH /events/:id (token + sahiplik gerekir). Yanıt: güncellenmiş etkinlik.
export async function updateEvent(id: string, payload: EventPayload): Promise<CampusEvent> {
  const res = await client.patch<CampusEvent>(`/events/${id}`, payload);
  return res.data;
}

// DELETE /events/:id (token + sahiplik gerekir). Yanıt: 204, gövde yok.
export async function deleteEvent(id: string): Promise<void> {
  await client.delete(`/events/${id}`);
}
