import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import { api, API } from "./api";

const color = {
  AVAILABLE: "bg-white border border-[var(--plum)]",
  HELD: "bg-[var(--gold)]",
  BOOKED: "bg-gray-300 text-gray-500",
};
const legend = [
  [color.AVAILABLE, "Free"],
  ["bg-[var(--plum)]", "Yours"],
  [color.HELD, "Held"],
  [color.BOOKED, "Booked"],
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
    if (!localStorage.getItem("token")) return navigate("/login");
    try {
      await api("/bookings", { showId: Number(id), seatIds: picked });
      navigate("/bookings");
    } catch (e) {
      setError(e.message);
      load();
    }
  }

  if (!show) return <p>{error || "Loading seats..."}</p>;
  const names = seats
    .filter((s) => picked.includes(s.id))
    .map((s) => s.row + s.number)
    .join(", ");

  return (
    <div>
      <h1>{show.title}</h1>
      <div className="panel overflow-x-auto">
        <div className="mx-auto w-max">
          <div className="mx-6 h-6 rounded-t-[50%] border-t-4 border-[var(--plum)]" />
          <p className="mb-6 text-center text-sm text-gray-500">
            Screen this way
          </p>
          {[...new Set(seats.map((s) => s.row))].map((row) => {
            const inRow = seats.filter((s) => s.row === row);
            return (
              <div key={row} className="mb-2 flex items-center gap-1.5">
                <b className="w-5">{row}</b>
                {inRow.map((s, i) => (
                  <button
                    key={s.id}
                    aria-label={`Seat ${row}${s.number}, ${s.status.toLowerCase()}`}
                    disabled={s.status !== "AVAILABLE"}
                    onClick={() => toggle(s.id)}
                    className={`h-8 w-8 rounded-t-lg rounded-b-sm text-xs ${i === Math.floor(inRow.length / 2) ? "ml-6" : ""} ${picked.includes(s.id) ? "bg-[var(--plum)] text-white" : color[s.status]}`}
                  >
                    {s.number}
                  </button>
                ))}
              </div>
            );
          })}
        </div>
      </div>
      <div className="my-4 flex flex-wrap gap-4 text-sm">
        {legend.map(([c, label]) => (
          <span key={label} className="flex items-center gap-1.5">
            <span className={`h-4 w-4 rounded ${c}`} />
            {label}
          </span>
        ))}
      </div>
      <div className="panel sticky bottom-3 flex flex-wrap items-center justify-between gap-3">
        <p>{names ? `Seats ${names}` : "Pick up to 6 seats"}</p>
        <button disabled={!picked.length} onClick={hold} className="btn">
          Hold for ₹{(picked.length * show.priceInPaise) / 100}
        </button>
        {error && <p className="w-full text-red-700">{error}</p>}
      </div>
    </div>
  );
}
