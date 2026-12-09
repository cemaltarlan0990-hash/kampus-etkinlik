import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import EventList from "../components/events/EventList";
import { ErrorMessage, Loading } from "../components/common/StatusMessage";
import { getUpcomingEvents } from "../api/event-service";
import { getErrorMessage } from "../api/client";
import type { CampusEvent } from "../types/campus-event";

function HomePage() {
  const [upcoming, setUpcoming] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Yaklaşanları backend hesaplar (bugün ve sonrası, en yakın önce): /events/upcoming
  useEffect(() => {
    getUpcomingEvents()
      .then((list) => setUpcoming(list.slice(0, 2)))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <h2 className="bolum-baslik">Yaklaşan 2 Etkinlik</h2>
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : (
        <EventList events={upcoming} emptyText="Henüz etkinlik yok." />
      )}
      <p>
        <Link className="dugme" to="/events">
          Tüm etkinlikleri gör
        </Link>
      </p>
    </>
  );
}

export default HomePage;
