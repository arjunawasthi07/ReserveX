import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "./api";

export default function Shows() {
  const [shows, setShows] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api("/shows")
      .then(setShows)
      .catch((e) => setError(e.message));
  }, []);
  if (!shows) return <p>{error || "Loading..."}</p>;
  if (!shows.length) return <p>No upcoming shows.</p>;
  return shows.map((s) => (
    <Link
      key={s.id}
      to={`/shows/${s.id}`}
      className="mb-2 block rounded border p-3"
    >
      {s.title}, {new Date(s.startsAt).toLocaleString()}, ₹
      {s.priceInPaise / 100}
    </Link>
  ));
}
