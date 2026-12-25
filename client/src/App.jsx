import { useState } from "react";
import { Routes, Route, Link, useNavigate } from "react-router-dom";
import Login from "./Login";
import Shows from "./Shows";
import SeatMap from "./SeatMap";
import MyBookings from "./MyBookings";
import Admin from "./Admin";

export default function App() {
  const [role, setRole] = useState(localStorage.getItem("role"));
  const navigate = useNavigate();
  function onAuth(data) {
    if (data) {
      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.role);
    } else localStorage.clear();
    setRole(data?.role ?? null);
    navigate(data ? "/" : "/login");
  }
  return (
    <div className="mx-auto max-w-3xl p-4">
      <nav className="mb-6 flex gap-4 border-b pb-3">
        <Link to="/">Shows</Link>
        {role && <Link to="/bookings">My bookings</Link>}
        {role === "ADMIN" && <Link to="/admin">Admin</Link>}
        {role ? (
          <button onClick={() => onAuth(null)}>Log out</button>
        ) : (
          <Link to="/login">Log in</Link>
        )}
      </nav>
      <Routes>
        <Route path="/" element={<Shows />} />
        <Route path="/login" element={<Login onAuth={onAuth} />} />
        <Route path="/shows/:id" element={<SeatMap />} />
        <Route path="/bookings" element={<MyBookings />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </div>
  );
}
