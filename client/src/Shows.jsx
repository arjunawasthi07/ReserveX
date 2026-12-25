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
  if (!shows)
    return (
      <p>{error || "Loading... the server may take a minute to wake up."}</p>
    );
  if (!shows.length) return <p>No upcoming shows.</p>;
  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Now booking</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        {shows.map((s) => (
          <Link
            key={s.id}
            to={`/shows/${s.id}`}
            className="rounded-xl border p-5 shadow-sm hover:border-blue-600 hover:shadow-md"
          >
            <h2 className="text-lg font-semibold">{s.title}</h2>
            <p className="text-sm text-gray-600">
              {new Date(s.startsAt).toLocaleString([], {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </p>
            <p className="mt-3 font-bold text-blue-600">
              ₹{s.priceInPaise / 100} per seat
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
