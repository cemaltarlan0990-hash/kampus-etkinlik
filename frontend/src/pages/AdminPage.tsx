import { useState } from "react";
import { Link } from "react-router-dom";
import { ErrorMessage, Loading } from "../components/common/StatusMessage";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useEvents } from "../context/EventsContext";
import type { CampusEvent } from "../types/campus-event";
import { formatDate, toDateTime } from "../utils/format-date";

// Yalnızca giriş yapan kullanıcı açabilir (App.tsx'te ProtectedRoute).
function AdminPage() {
  const { events, loading, error, deleteEvent } = useEvents();
  const { user } = useAuth();
  const [actionError, setActionError] = useState("");
  const [deletingId, setDeletingId] = useState("");

  // Düğmeler sahibine: etkinliğin owner'ı, giriş yapan kullanıcının _id'sine eşit mi?
  const isMine = (event: CampusEvent) => user !== null && event.owner === user._id;

  async function handleDelete(event: CampusEvent) {
    if (!window.confirm(`"${event.title}" silinsin mi?`)) return;
    setActionError("");
    setDeletingId(event._id);
    try {
      // Önce API, sonra state (context içinde): istek başarısızsa satır yerinde kalır.
      await deleteEvent(event._id);
    } catch (err) {
      setActionError(getErrorMessage(err)); // 403 → "Bu etkinlik size ait değil."
    } finally {
      setDeletingId("");
    }
  }

  return (
    <>
      <h2 className="bolum-baslik">Yönetim</h2>
      <p>
        <Link className="dugme" to="/admin/new">
          + Yeni etkinlik
        </Link>
      </p>

      {actionError && <ErrorMessage message={actionError} />}

      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : events.length === 0 ? (
        <p className="sonuc">Henüz etkinlik yok.</p>
      ) : (
        <table className="tablo">
          <thead>
            <tr>
              <th scope="col">Etkinlik</th>
              <th scope="col">Tarih</th>
              <th scope="col">Kategori</th>
              <th scope="col">İşlemler</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) => (
              <tr key={event._id}>
                <td data-baslik="Etkinlik">
                  <Link to={`/events/${event._id}`}>{event.title}</Link>
                </td>
                <td data-baslik="Tarih">
                  <time dateTime={toDateTime(event)}>{formatDate(event)}</time>
                </td>
                <td data-baslik="Kategori">{event.category}</td>
                <td>
                  {/* td'ye flex verilirse tablo hücresi bozulur; düğmeler içteki div'de dizilir */}
                  {isMine(event) && (
                    <div className="islemler">
                      <Link className="dugme" to={`/admin/${event._id}/edit`}>
                        Düzenle
                      </Link>
                      <button
                        type="button"
                        className="buton-sil"
                        disabled={deletingId === event._id}
                        onClick={() => handleDelete(event)}
                      >
                        {deletingId === event._id ? "Siliniyor..." : "Sil"}
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}

export default AdminPage;
