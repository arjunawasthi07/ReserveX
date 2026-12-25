import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import { api, API } from "./api";

const color = {
  AVAILABLE: "bg-green-200",
  HELD: "bg-yellow-300",
  BOOKED: "bg-gray-400",
};

export default function SeatMap() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [seats, setSeats] = useState([]);
  const [picked, setPicked] = useState([]);
  const [error, setError] = useState("");
  const load = () =>
    api(`/shows/${id}/seats`)
      .then((d) => setSeats(d.seats))
      .catch((e) => setError(e.message));

  useEffect(() => {
    load();
    const socket = io(API);
    socket.on("connect", () => {
      socket.emit("show:join", id);
      load();
    });
    socket.on("seats:update", ({ seatIds, status }) => {
      setSeats((old) =>
        old.map((s) => (seatIds.includes(s.id) ? { ...s, status } : s)),
      );
      if (status !== "AVAILABLE")
        setPicked((p) => p.filter((x) => !seatIds.includes(x)));
    });
    return () => socket.disconnect();
  }, [id]);

  const toggle = (seatId) =>
    setPicked((p) =>
      p.includes(seatId)
        ? p.filter((x) => x !== seatId)
        : [...p, seatId].slice(0, 6),
    );

  async function hold() {
    try {
      await api("/bookings", { showId: Number(id), seatIds: picked });
      navigate("/bookings");
    } catch (e) {
      setError(e.message);
      load();
    }
  }

  return (
    <div>
      {[...new Set(seats.map((s) => s.row))].map((row) => (
        <div key={row} className="mb-1 flex gap-1 overflow-x-auto">
          <b className="w-5">{row}</b>
          {seats
            .filter((s) => s.row === row)
            .map((s) => (
              <button
                key={s.id}
                disabled={s.status !== "AVAILABLE"}
                onClick={() => toggle(s.id)}
                className={`h-8 w-8 shrink-0 rounded text-xs ${picked.includes(s.id) ? "bg-blue-600 text-white" : color[s.status]}`}
              >
                {s.number}
              </button>
            ))}
        </div>
      ))}
      <p className="my-2 text-sm">Green: free. Yellow: held. Grey: booked.</p>
      <button
        disabled={!picked.length}
        onClick={hold}
        className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-40"
      >
        Hold {picked.length} seat(s)
      </button>
      <p className="text-red-600">{error}</p>
    </div>
  );
}
