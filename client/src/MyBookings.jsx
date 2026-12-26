import { useEffect, useState } from "react";
import { api } from "./api";

const labels = {
  PENDING: "Waiting for payment",
  CONFIRMED: "Confirmed",
  CANCELLED: "Cancelled",
  EXPIRED: "Expired",
};

export default function MyBookings() {
  const [list, setList] = useState(null);
  const [now, setNow] = useState(Date.now());
  const [error, setError] = useState("");
  const load = () =>
    api("/bookings/mine")
      .then(setList)
      .catch((e) => setError(e.message));

  useEffect(() => {
    load();
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const act = (id, action) =>
    api(`/bookings/${id}/${action}`, {})
      .catch((e) => setError(e.message))
      .finally(load);

  if (!list) return <p>{error || "Loading your bookings..."}</p>;

  return (
    <div className="space-y-4">
      <h1>My bookings</h1>
      {error && <p className="text-red-700">{error}</p>}
      {!list.length && (
        <p className="panel">No bookings yet. Pick a show to get started.</p>
      )}
      {list.map((b) => {
        const left = Math.max(
          0,
          Math.floor((new Date(b.expiresAt) - now) / 1000),
        );
        const status = b.status === "PENDING" && !left ? "EXPIRED" : b.status;
        return (
          <div key={b.id} className="ticket">
            <div className="stub">
              <span className="display text-xl">₹{b.amountInPaise / 100}</span>
            </div>
            <div className="flex-1 p-4">
              <h2 className="text-lg font-semibold">{b.show.title}</h2>
              <p>
                Seats{" "}
                {b.seats.map((s) => s.seat.row + s.seat.number).join(", ")}
              </p>
              <p className="mb-2 text-sm text-gray-600">{labels[status]}</p>
              {status === "PENDING" && (
                <button className="btn mr-3" onClick={() => act(b.id, "pay")}>
                  Pay now ({Math.floor(left / 60)}:
                  {String(left % 60).padStart(2, "0")})
                </button>
              )}
              {["PENDING", "CONFIRMED"].includes(status) && (
                <button
                  className="btn-line"
                  onClick={() => act(b.id, "cancel")}
                >
                  Cancel booking
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
