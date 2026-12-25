import { useEffect, useState } from "react";
import { api } from "./api";

export default function MyBookings() {
  const [list, setList] = useState([]);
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

  return (
    <div>
      <p className="text-red-600">{error}</p>
      {list.map((b) => {
        const left = Math.max(
          0,
          Math.floor((new Date(b.expiresAt) - now) / 1000),
        );
        const status = b.status === "PENDING" && !left ? "EXPIRED" : b.status;
        return (
          <div key={b.id} className="mb-3 rounded border p-3">
            <p>
              {b.show.title}:{" "}
              {b.seats.map((s) => s.seat.row + s.seat.number).join(", ")}
            </p>
            <p>
              ₹{b.amountInPaise / 100}, {status}
            </p>
            {status === "PENDING" && (
              <button
                className="mr-3 rounded bg-green-600 px-3 py-1 text-white"
                onClick={() => act(b.id, "pay")}
              >
                Pay (test) {Math.floor(left / 60)}:
                {String(left % 60).padStart(2, "0")}
              </button>
            )}
            {["PENDING", "CONFIRMED"].includes(status) && (
              <button
                className="text-red-600"
                onClick={() => act(b.id, "cancel")}
              >
                Cancel
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
