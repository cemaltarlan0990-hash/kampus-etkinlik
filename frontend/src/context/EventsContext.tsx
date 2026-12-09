import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import * as eventService from "../api/event-service";
import { getErrorMessage } from "../api/client";
import type { CampusEvent, Category, EventFormData, EventPayload } from "../types/campus-event";
import { inputDateToApi } from "../utils/format-date";

// Birçok sayfanın ortak kullandığı liste, yükleme durumu ve onu değiştiren üç fonksiyon.
interface EventsContextValue {
  events: CampusEvent[];
  loading: boolean;
  error: string;
  addEvent: (data: EventFormData) => Promise<CampusEvent>;
  updateEvent: (id: string, data: EventFormData) => Promise<CampusEvent>;
  deleteEvent: (id: string) => Promise<void>;
}

const EventsContext = createContext<EventsContextValue | null>(null);

// Form verisini API'nin beklediği gövdeye çevirir: metinler kırpılır,
// kontenjan sayıya, tarih GG-AA-YYYY'ye döner. owner gönderilmez (backend token'dan bulur).
function toPayload(data: EventFormData): EventPayload {
  return {
    title: data.title.trim(),
    category: data.category as Category,
    capacity: Number(data.capacity),
    date: inputDateToApi(data.date),
    time: data.time,
    location: data.location.trim(),
    description: data.description.trim(),
  };
}

// children: Provider'ın açılış ve kapanış etiketi arasındaki her şey (burada App).
export function EventsProvider({ children }: { children: ReactNode }) {
  // Başlangıç değeri sahte liste değil, boş dizi: veri API'den gelecek.
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Bileşen ilk açıldığında bir kez: bağımlılık dizisi [] (unutulursa sonsuz döngü).
  useEffect(() => {
    eventService
      .getEvents()
      .then((list) => setEvents(list))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  // Sıra önemli: önce API, sonra state. İstek başarısız olursa hata fırlar,
  // state'e dokunulmaz; sayfa hatayı yakalayıp gösterir.
  // Listeye form verisi değil backend'in yanıtı eklenir (_id ve owner yalnız yanıtta var).
  async function addEvent(data: EventFormData) {
    const created = await eventService.createEvent(toPayload(data));
    setEvents((prev) => [...prev, created]);
    return created;
  }

  async function updateEvent(id: string, data: EventFormData) {
    const updated = await eventService.updateEvent(id, toPayload(data));
    setEvents((prev) => prev.map((e) => (e._id === id ? updated : e)));
    return updated;
  }

  async function deleteEvent(id: string) {
    await eventService.deleteEvent(id);
    setEvents((prev) => prev.filter((e) => e._id !== id));
  }

  return (
    <EventsContext.Provider value={{ events, loading, error, addEvent, updateEvent, deleteEvent }}>
      {children}
    </EventsContext.Provider>
  );
}

// Kendi hook'umuz: useContext'i kısaltır, Provider unutulursa hemen hata verir.
export function useEvents() {
  const value = useContext(EventsContext);
  if (value === null) throw new Error("EventsProvider yok");
  return value;
}
