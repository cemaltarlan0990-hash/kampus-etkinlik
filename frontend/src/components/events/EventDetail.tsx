import { Link } from "react-router-dom";
import type { CampusEvent } from "../../types/campus-event";
import { formatDate, toDateTime } from "../../utils/format-date";

// Etkinliği getirmek EventDetailPage'in işi; bileşen hazır etkinliği alır, id'yi değil.
// canEdit: giriş yapan kullanıcı etkinliğin sahibi mi? (karar sayfada verilir)
interface EventDetailProps {
  event: CampusEvent;
  canEdit: boolean;
}

function EventDetail({ event, canEdit }: EventDetailProps) {
  return (
    <article className="detay">
      <div className="detay-govde tek">
        <section className="kunye">
          <h2>Etkinlik Künyesi</h2>
          <dl>
            <dt>Tarih</dt>
            <dd>
              <time dateTime={toDateTime(event)}>{formatDate(event)}</time>
            </dd>
            <dt>Yer</dt>
            <dd>{event.location}</dd>
            <dt>Kategori</dt>
            <dd>{event.category}</dd>
            <dt>Kontenjan</dt>
            <dd>{event.capacity} kişi</dd>
          </dl>
        </section>
      </div>

      <h2>Açıklama</h2>
      <p>{event.description}</p>

      <p className="dugmeler">
        <Link className="dugme" to="/events">
          &larr; Listeye dön
        </Link>
        {canEdit && (
          <Link className="dugme" to={`/admin/${event._id}/edit`}>
            Bu etkinliği güncelle
          </Link>
        )}
      </p>
    </article>
  );
}

export default EventDetail;
