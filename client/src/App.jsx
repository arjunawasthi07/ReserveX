import { useState } from "react";
import {
  Routes,
  Route,
  Link,
  NavLink,
  Navigate,
  useNavigate,
} from "react-router-dom";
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

  const link = ({ isActive }) =>
    isActive ? "border-b-2 border-[var(--gold)] pb-1" : "pb-1 opacity-80";

  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-[var(--plum)] text-white">
        <nav className="mx-auto flex max-w-4xl flex-wrap items-center gap-5 px-4 py-4">
          <Link to="/" className="display mr-auto text-2xl font-extrabold">
            ReserveX
          </Link>
          <NavLink to="/" end className={link}>
            Shows
          </NavLink>
          {role && (
            <NavLink to="/bookings" className={link}>
              My bookings
            </NavLink>
          )}
          {role === "ADMIN" && (
            <NavLink to="/admin" className={link}>
              Admin
            </NavLink>
          )}
          {role ? (
            <button onClick={() => onAuth(null)}>Log out</button>
          ) : (
            <NavLink to="/login" className={link}>
              Log in
            </NavLink>
          )}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
        <Routes>
          <Route path="/" element={<Shows />} />
          <Route path="/login" element={<Login onAuth={onAuth} />} />
          <Route path="/shows/:id" element={<SeatMap />} />
          <Route
            path="/bookings"
            element={role ? <MyBookings /> : <Navigate to="/login" />}
          />
          <Route
            path="/admin"
            element={role === "ADMIN" ? <Admin /> : <Navigate to="/" />}
          />
        </Routes>
      </main>

      <footer className="border-t border-[var(--line)] py-4 text-center text-sm text-gray-500">
        Built by Arjun. Payments are simulated.
      </footer>
    </div>
  );
}
