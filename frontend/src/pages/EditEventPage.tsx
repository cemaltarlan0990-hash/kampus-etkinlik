import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import EventForm from "../components/forms/EventForm";
import { ErrorMessage, Loading } from "../components/common/StatusMessage";
import { getEventById } from "../api/event-service";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useEvents } from "../context/EventsContext";
import type { CampusEvent } from "../types/campus-event";
import { apiDateToInput } from "../utils/format-date";

// Aynı form, iki sayfa: burada başlangıç değeri adresteki etkinlik.
// Adres elle yazılarak da açılabilir: etkinlik API'den istenir, sahiplik burada da kontrol edilir.
function EditEventPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { updateEvent } = useEvents();
  const navigate = useNavigate();

  const [event, setEvent] = useState<CampusEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    getEventById(id ?? "")
      .then((data) => {
        if (!ignore) setEvent(data);
      })
      .catch((err) => {
        if (!ignore) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [id]);

  if (loading) return <Loading />;

  if (error || !event) {
    return (
      <>
        <h2 className="bolum-baslik">Etkinlik Güncelle</h2>
        <ErrorMessage message={error || "Kayıt bulunamadı."} />
      </>
    );
  }

  // Sahibi değilse form yerine mesaj. (Düğme gizli olsa da backend son sözü söyler: 403.)
  if (user?._id !== event.owner) {
    return (
      <>
        <h2 className="bolum-baslik">Etkinlik Güncelle</h2>
        <ErrorMessage message="Bu etkinlik size ait değil." />
        <p className="dugmeler">
          <Link className="dugme" to="/admin">
            &larr; Yönetime dön
          </Link>
        </p>
      </>
    );
  }

  return (
    <>
      <h2 className="bolum-baslik">Etkinlik Güncelle</h2>
      {/* String(...): etkinlikte kontenjan sayı, formda metin.
          Tarih: API "GG-AA-YYYY" verir, tarih kutusu "YYYY-AA-GG" ister. */}
      <EventForm
        initialData={{
          title: event.title,
          category: event.category,
          capacity: String(event.capacity),
          date: apiDateToInput(event.date),
          time: event.time,
          location: event.location,
          description: event.description,
        }}
        submitText="Güncelle"
        onSubmit={async (data) => {
          await updateEvent(event._id, data);
          navigate("/admin");
        }}
      />
    </>
  );
}

export default EditEventPage;
