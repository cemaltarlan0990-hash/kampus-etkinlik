import { useEffect, useState } from "react";
import EventFilter from "../components/events/EventFilter";
import EventList from "../components/events/EventList";
import { ErrorMessage, Loading } from "../components/common/StatusMessage";
import { getEvents } from "../api/event-service";
import { getErrorMessage } from "../api/client";
import { categories, type CampusEvent, type Category } from "../types/campus-event";

// Yazarken her tuşta istek atmamak için kısa bekleme (ms).
const SEARCH_DELAY = 300;

function EventsPage() {
  // Arama metnini sadece bu sayfa kullanıyor; state context'te değil burada.
  const [searchText, setSearchText] = useState("");
  const [category, setCategory] = useState<Category | "">("");

  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Arama ya da kategori değişince liste API'den yeniden istenir; değerler
  // parametre olur: /events?search=atölye&category=Seminer. Süzmeyi backend yapar.
  useEffect(() => {
    let ignore = false; // eski isteğin geç gelen yanıtı yeni sonucu ezmesin

    const timer = setTimeout(() => {
      setLoading(true);
      setError("");
      getEvents({ search: searchText, category })
        .then((list) => {
          if (!ignore) setEvents(list);
        })
        .catch((err) => {
          if (!ignore) setError(getErrorMessage(err));
        })
        .finally(() => {
          if (!ignore) setLoading(false);
        });
    }, searchText ? SEARCH_DELAY : 0);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [searchText, category]);

  const filtering = searchText.trim() !== "" || category !== "";

  return (
    <>
      <h2 className="bolum-baslik">Tüm Etkinlikler</h2>

      <EventFilter
        searchText={searchText}
        category={category}
        categories={[...categories]}
        onSearchChange={setSearchText}
        onCategoryChange={setCategory}
      />

      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : (
        <>
          {events.length > 0 && (
            <p className="sonuc" aria-live="polite">
              {events.length} etkinlik listeleniyor.
            </p>
          )}
          <EventList
            events={events}
            emptyText={filtering ? "Aramanıza uygun etkinlik bulunamadı." : "Henüz etkinlik yok."}
            columns={3}
          />
        </>
      )}
    </>
  );
}

export default EventsPage;
