import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import EventDetail from "../components/events/EventDetail";
import { ErrorMessage, Loading } from "../components/common/StatusMessage";
import { getEventById } from "../api/event-service";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import type { CampusEvent } from "../types/campus-event";

// Detay listeden bulunmaz; id ile API'den istenir. Kullanıcı adresi doğrudan
// açabilir ya da sayfayı yenileyebilir: o anda liste henüz yüklenmemiş olabilir.
function EventDetailPage() {
  const { id } = useParams(); // /events/6650... → id = "6650..."
  const { user } = useAuth();

  const [event, setEvent] = useState<CampusEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // id değişirse (başka detaya geçilirse) yeniden iste.
  useEffect(() => {
    let ignore = false;
    getEventById(id ?? "")
      .then((data) => {
        if (!ignore) setEvent(data);
      })
      .catch((err) => {
        // 404 → yardımcı bunu "Kayıt bulunamadı." cümlesine çevirir.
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
        <h2 className="bolum-baslik">Etkinlik Detayı</h2>
        <ErrorMessage message={error || "Kayıt bulunamadı."} />
      </>
    );
  }

  // "Bu etkinliği güncelle" bağlantısı yalnızca sahibine görünür.
  const isOwner = user !== null && user._id === event.owner;

  return (
    <>
      <h2 className="bolum-baslik">{event.title}</h2>
      <EventDetail event={event} canEdit={isOwner} />
    </>
  );
}

export default EventDetailPage;
