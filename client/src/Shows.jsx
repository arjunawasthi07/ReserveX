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
      <p>
        {error || "Loading shows. The server may take a minute to wake up."}
      </p>
    );
  if (!shows.length)
    return <p className="panel">No upcoming shows. Please check back soon.</p>;

  return (
    <div>
      <h1>What’s on</h1>
      <div className="grid gap-4 md:grid-cols-2">
        {shows.map((s) => {
          const d = new Date(s.startsAt);
          return (
            <Link
              key={s.id}
              to={`/shows/${s.id}`}
              className="ticket hover:border-[var(--plum)]"
            >
              <div className="stub">
                <span className="display text-3xl font-extrabold">
                  {d.getDate()}
                </span>
                <span>{d.toLocaleString("en-IN", { month: "short" })}</span>
              </div>
              <div className="p-4">
                <h2 className="text-xl font-semibold">{s.title}</h2>
                <p className="text-sm text-gray-600">
                  {d.toLocaleString("en-IN", {
                    weekday: "long",
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </p>
                <p className="mt-2 font-semibold">
                  ₹{s.priceInPaise / 100} a seat
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
