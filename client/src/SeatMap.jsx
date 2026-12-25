import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import { api, API } from "./api";

const color = {
  AVAILABLE: "bg-green-200",
  HELD: "bg-yellow-300",
  BOOKED: "bg-gray-400",
};
const legend = [
  ["bg-green-200", "Free"],
  ["bg-blue-600", "Selected"],
  ["bg-yellow-300", "Held"],
  ["bg-gray-400", "Booked"],
];

export default function SeatMap() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [show, setShow] = useState(null);
  const [seats, setSeats] = useState([]);
  const [picked, setPicked] = useState([]);
  const [error, setError] = useState("");
  const load = () =>
    api(`/shows/${id}/seats`)
      .then((d) => {
        setShow(d.show);
        setSeats(d.seats);
      })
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

  if (!show) return <p>{error || "Loading seats..."}</p>;

  return (
    <div className="text-center">
      <h1 className="text-2xl font-bold">{show.title}</h1>
      <div className="mx-auto mt-4 h-2 w-3/4 rounded-full bg-blue-600" />
      <p className="mb-6 text-xs text-gray-500">STAGE / SCREEN</p>

      <div className="overflow-x-auto pb-2">
        <div className="mx-auto w-max">
          {[...new Set(seats.map((s) => s.row))].map((row) => (
            <div key={row} className="mb-2 flex items-center gap-2">
              <b className="w-5">{row}</b>
              {seats
                .filter((s) => s.row === row)
                .map((s) => (
                  <button
                    key={s.id}
                    disabled={s.status !== "AVAILABLE"}
                    onClick={() => toggle(s.id)}
                    className={`h-9 w-9 shrink-0 rounded-t-lg text-xs ${picked.includes(s.id) ? "bg-blue-600 text-white" : color[s.status]}`}
                  >
                    {s.number}
                  </button>
                ))}
            </div>
          ))}
        </div>
      </div>

      <div className="my-4 flex flex-wrap justify-center gap-4 text-sm">
        {legend.map(([c, label]) => (
          <span key={label} className="flex items-center gap-1">
            <span className={`h-4 w-4 rounded ${c}`} />
            {label}
          </span>
        ))}
      </div>

      <button
        disabled={!picked.length}
        onClick={hold}
        className="rounded-lg bg-blue-600 px-6 py-3 text-white disabled:opacity-40"
      >
        Hold {picked.length} seat(s) · ₹
        {(picked.length * show.priceInPaise) / 100}
      </button>
      <p className="mt-2 text-red-600">{error}</p>
    </div>
  );
}
